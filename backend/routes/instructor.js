const express = require('express');
const router = express.Router();
const { auth, requireRole } = require('../middleware/auth');
const Class = require('../models/Class');
const Enrollment = require('../models/Enrollment');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const UserDietProfile = require('../models/UserDietProfile');
const DietPlan = require('../models/DietPlan');
const { generateDietPlanPDF } = require('../utils/pdfGenerator');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// configure multer storage for profile images
const profilesDir = path.join(__dirname, '..', 'uploads', 'profiles');
if (!fs.existsSync(profilesDir)) fs.mkdirSync(profilesDir, { recursive: true });
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, profilesDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, `${req.user._id}_${Date.now()}${ext}`);
  }
});
const upload = multer({ storage });

router.get('/dashboard', auth, requireRole(['instructor']), async (req, res) => {
  try {
    const classes = await Class.find({ instructor_id: req.user._id });
    const total_students = await Enrollment.countDocuments({ class_id: { $in: classes.map(c => c._id) } });
    res.json({ total_classes: classes.length, total_students, classes: classes.map(c => c.toJSON()) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

router.get('/students/:classId', auth, requireRole(['instructor']), async (req, res) => {
  try {
    const { classId } = req.params;
    const enrolls = await Enrollment.find({ class_id: classId }).populate('student_id');
    const students = enrolls.map(e => ({ id: e.student_id._id, full_name: e.student_id.full_name, email: e.student_id.email }));
    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Remove a student from a class (instructor only)
router.delete('/students/:classId/:studentId', auth, requireRole(['instructor']), async (req, res) => {
  try {
    const { classId, studentId } = req.params;
    const cls = await Class.findById(classId);
    if (!cls) return res.status(404).json({ detail: 'Class not found' });
    // Only the instructor who owns the class (or admin) can remove students
    if (cls.instructor_id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ detail: 'Not authorized to remove students from this class' });
    }

    const enrollment = await Enrollment.findOne({ class_id: classId, student_id: studentId });
    if (!enrollment) return res.status(404).json({ detail: 'Enrollment not found' });

    await Enrollment.deleteOne({ _id: enrollment._id });
    res.json({ detail: 'Student removed from class' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Enroll a student into a class (instructor only) - accepts student_id or email in body
router.post('/students/:classId', auth, requireRole(['instructor']), async (req, res) => {
  try {
    const { classId } = req.params;
    const { student_id, email } = req.body;

    const cls = await Class.findById(classId);
    if (!cls) return res.status(404).json({ detail: 'Class not found' });
    if (cls.instructor_id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ detail: 'Not authorized to enroll students in this class' });
    }

    let student = null;
    if (student_id) student = await User.findById(student_id);
    else if (email) student = await User.findOne({ email: email.toLowerCase() });

    if (!student) return res.status(404).json({ detail: 'Student not found' });

    // Prevent duplicate enrollments
    const existing = await Enrollment.findOne({ student_id: student._id, class_id: classId });
    if (existing) return res.status(400).json({ detail: 'Student is already enrolled in this class' });

    const enroll = new Enrollment({ student_id: student._id, class_id: classId });
    await enroll.save();

    res.status(201).json({ id: student._id, full_name: student.full_name, email: student.email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

router.post('/attendance', auth, requireRole(['instructor']), async (req, res) => {
  try {
    const { student_id, class_id, date, status, instructor_remarks } = req.body;
    
    if (!student_id || !class_id || !date || !status) {
      return res.status(400).json({ detail: 'Missing required fields' });
    }
    
    const a = new Attendance({ student_id, class_id, date, status, instructor_remarks });
    await a.save();
    const populated = await a.populate('student_id', 'full_name email');
    res.json({ detail: 'Attendance recorded', attendance: populated.toJSON() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: err.message || 'Server error' });
  }
});

module.exports = router;

// Instructor profile update
router.put('/profile', auth, requireRole(['instructor']), async (req, res) => {
  try {
    const { full_name, phone } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ detail: 'User not found' });
    if (full_name) user.full_name = full_name;
    if (phone !== undefined) user.phone = phone;
    await user.save();
    res.json(user.toJSON());
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Upload/update profile image
router.post('/profile/photo', auth, requireRole(['instructor']), upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ detail: 'No file uploaded' });
    const imagePath = `/uploads/profiles/${req.file.filename}`;
    const user = await User.findById(req.user._id);
    user.image_url = imagePath;
    await user.save();
    res.json({ image_url: imagePath });
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Diet Management Routes
// Get all students for diet management
router.get('/diet/students', auth, requireRole(['instructor']), async (req, res) => {
  try {
    const enrollments = await Enrollment.find().populate('student_id');
    const students = [];
    const uniqueStudents = new Set();
    
    for (const enrollment of enrollments) {
      if (!uniqueStudents.has(enrollment.student_id._id.toString())) {
        uniqueStudents.add(enrollment.student_id._id.toString());
        const dietProfile = await UserDietProfile.findOne({ user_id: enrollment.student_id._id });
        students.push({
          id: enrollment.student_id._id,
          full_name: enrollment.student_id.full_name,
          email: enrollment.student_id.email,
          phone: enrollment.student_id.phone,
          has_diet_profile: !!dietProfile
        });
      }
    }
    
    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Get student diet profile and plan
router.get('/diet/student/:studentId', auth, requireRole(['instructor']), async (req, res) => {
  try {
    const { studentId } = req.params;
    const student = await User.findById(studentId);
    const dietProfile = await UserDietProfile.findOne({ user_id: studentId });
    const dietPlan = await DietPlan.findOne({ student_id: studentId, instructor_id: req.user._id });
    
    if (!student) return res.status(404).json({ detail: 'Student not found' });
    
    res.json({
      student: { id: student._id, full_name: student.full_name, email: student.email, phone: student.phone },
      diet_profile: dietProfile,
      current_plan: dietPlan
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Create or update diet plan
router.post('/diet/plan', auth, requireRole(['instructor']), async (req, res) => {
  try {
    const { student_id, title, description, daily_calories, macronutrients, meal_plan, notes } = req.body;
    
    let plan = await DietPlan.findOne({ student_id, instructor_id: req.user._id });
    
    if (plan) {
      plan.title = title;
      plan.description = description;
      plan.daily_calories = daily_calories;
      plan.macronutrients = macronutrients;
      plan.meal_plan = meal_plan;
      plan.notes = notes;
      plan.updated_at = Date.now();
    } else {
      plan = new DietPlan({
        student_id,
        instructor_id: req.user._id,
        title,
        description,
        daily_calories,
        macronutrients,
        meal_plan,
        notes
      });
    }
    
    await plan.save();
    res.json(plan.toJSON());
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Delete diet plan
router.delete('/diet/plan/:planId', auth, requireRole(['instructor']), async (req, res) => {
  try {
    const { planId } = req.params;
    const plan = await DietPlan.findById(planId);
    
    if (!plan) return res.status(404).json({ detail: 'Plan not found' });
    if (plan.instructor_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ detail: 'Not authorized' });
    }
    
    await DietPlan.deleteOne({ _id: planId });
    res.json({ detail: 'Diet plan deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Download diet plan as PDF
router.get('/diet/plan/:planId/pdf', auth, requireRole(['instructor']), async (req, res) => {
  try {
    const { planId } = req.params;
    const plan = await DietPlan.findById(planId);
    
    if (!plan) return res.status(404).json({ detail: 'Plan not found' });
    if (plan.instructor_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ detail: 'Not authorized' });
    }
    
    const student = await User.findById(plan.student_id);
    const instructor = await User.findById(plan.instructor_id);
    const dietProfile = await UserDietProfile.findOne({ user_id: plan.student_id });
    
    const fileName = await generateDietPlanPDF(plan.toJSON(), dietProfile ? dietProfile.toJSON() : null, student.toJSON(), instructor.toJSON());
    
    const filePath = path.join(__dirname, '..', 'uploads', fileName);
    res.download(filePath, `diet_plan_${student.full_name.replace(/\s+/g, '_')}.pdf`, (err) => {
      if (err) console.error('Download error:', err);
      // Delete file after download
      fs.unlink(filePath, (unlinkErr) => {
        if (unlinkErr) console.error('Error deleting file:', unlinkErr);
      });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

module.exports = router;
