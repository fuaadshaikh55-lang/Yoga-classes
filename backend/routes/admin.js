const express = require('express');
const router = express.Router();
const { auth, requireRole } = require('../middleware/auth');
const User = require('../models/User');
const Class = require('../models/Class');
const Payment = require('../models/Payment');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ensure thumbnails upload dir exists (reuse thumbnails folder)
const thumbnailsUploadDir = path.join(__dirname, '../uploads/thumbnails');
if (!fs.existsSync(thumbnailsUploadDir)) {
  fs.mkdirSync(thumbnailsUploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, thumbnailsUploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname) || '';
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1e9) + ext);
  }
});

const upload = multer({ storage });

router.get('/dashboard', auth, requireRole(['admin']), async (req, res) => {
  try {
    const total_students = await User.countDocuments({ role: 'student' });
    const total_instructors = await User.countDocuments({ role: 'instructor' });
    const total_classes = await Class.countDocuments();
    const total_revenue = await Payment.aggregate([{ $match: { payment_status: 'paid' } }, { $group: { _id: null, sum: { $sum: '$amount' } } }]);
    res.json({ total_students, total_instructors, total_classes, total_revenue: (total_revenue[0]?.sum || 0) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

router.get('/users', auth, requireRole(['admin']), async (req, res) => {
  try {
    const users = await User.find();
    res.json(users.map(u => u.toJSON()));
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

router.get('/payments', auth, requireRole(['admin']), async (req, res) => {
  try {
    // populate student to get email/identity for admin view
    const payments = await Payment.find().populate('student_id', 'email full_name');
    res.json(payments.map(p => {
      const json = p.toJSON();
      json.email = p.student_id?.email || null;
      json.student_name = p.student_id?.full_name || null;
      return json;
    }));
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

router.post('/users/:id/toggle', auth, requireRole(['admin']), async (req, res) => {
  try {
    const u = await User.findById(req.params.id);
    if (!u) return res.status(404).json({ detail: 'User not found' });
    u.is_active = !u.is_active;
    await u.save();
    res.json({ detail: 'Updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

// ==================== CLASS MANAGEMENT ====================

// Get all classes with instructor info
router.get('/classes', auth, requireRole(['admin']), async (req, res) => {
  try {
    const classes = await Class.find().populate('instructor_id', 'full_name email');
    res.json(classes.map(c => {
      const json = c.toJSON();
      json.instructor_name = c.instructor_id?.full_name || 'Unassigned';
      return json;
    }));
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error fetching classes' });
  }
});

// Get single class
router.get('/classes/:id', auth, requireRole(['admin']), async (req, res) => {
  try {
    const yoga_class = await Class.findById(req.params.id).populate('instructor_id', 'full_name email phone');
    if (!yoga_class) return res.status(404).json({ detail: 'Class not found' });
    res.json(yoga_class.toJSON());
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Create new class
router.post('/classes', auth, requireRole(['admin']), upload.single('thumbnail'), async (req, res) => {
  try {
    // Accept form-data fields or JSON body
    const body = req.body || {};
    const { name, type, level, duration, mode, instructor_id, capacity, schedule, description } = body;
    let { image_url } = body;

    // If thumbnail file uploaded, use its path
    if (req.file) {
      image_url = `/uploads/thumbnails/${req.file.filename}`;
    }

    // Validate required fields
    if (!name || !duration || !instructor_id || !capacity) {
      return res.status(400).json({ detail: 'Missing required fields: name, duration, instructor_id, capacity' });
    }

    // Validate instructor exists
    const instructor = await User.findById(instructor_id);
    if (!instructor) return res.status(404).json({ detail: 'Instructor not found' });

    const yoga_class = new Class({
      name,
      type: type || 'Hatha',
      level: level || 'Beginner',
      duration,
      mode: mode || 'Offline',
      instructor_id,
      capacity,
      schedule,
      description,
      image_url
    });

    await yoga_class.save();
    await yoga_class.populate('instructor_id', 'full_name email');
    res.status(201).json(yoga_class.toJSON());
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: err.message || 'Server error creating class' });
  }
});

// Update class
router.put('/classes/:id', auth, requireRole(['admin']), upload.single('thumbnail'), async (req, res) => {
  try {
    const body = req.body || {};
    const { name, type, level, duration, mode, instructor_id, capacity, schedule, description, is_active } = body;
    let { image_url } = body;

    // If thumbnail file uploaded, use its path
    if (req.file) {
      image_url = `/uploads/thumbnails/${req.file.filename}`;
    }

    let yoga_class = await Class.findById(req.params.id);
    if (!yoga_class) return res.status(404).json({ detail: 'Class not found' });

    // Validate instructor if provided
    if (instructor_id) {
      const instructor = await User.findById(instructor_id);
      if (!instructor) return res.status(404).json({ detail: 'Instructor not found' });
      yoga_class.instructor_id = instructor_id;
    }

    if (name) yoga_class.name = name;
    if (type) yoga_class.type = type;
    if (level) yoga_class.level = level;
    if (duration) yoga_class.duration = duration;
    if (mode) yoga_class.mode = mode;
    if (capacity) yoga_class.capacity = capacity;
    if (schedule) yoga_class.schedule = schedule;
    if (description !== undefined) yoga_class.description = description;
    if (image_url !== undefined) yoga_class.image_url = image_url;
    if (is_active !== undefined) yoga_class.is_active = is_active;

    await yoga_class.save();
    await yoga_class.populate('instructor_id', 'full_name email');
    res.json(yoga_class.toJSON());
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: err.message || 'Server error updating class' });
  }
});

// Delete class
router.delete('/classes/:id', auth, requireRole(['admin']), async (req, res) => {
  try {
    const yoga_class = await Class.findByIdAndDelete(req.params.id);
    if (!yoga_class) return res.status(404).json({ detail: 'Class not found' });
    res.json({ detail: 'Class deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error deleting class' });
  }
});

module.exports = router;
