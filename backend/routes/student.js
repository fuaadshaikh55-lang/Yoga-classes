const express = require('express');
const router = express.Router();
const { auth, requireRole } = require('../middleware/auth');
const { requirePremium } = require('../middleware/subscription');
const Enrollment = require('../models/Enrollment');
const Payment = require('../models/Payment');
const Class = require('../models/Class');
const Attendance = require('../models/Attendance');
const Feedback = require('../models/Feedback');
const UserDietProfile = require('../models/UserDietProfile');
const DietPlan = require('../models/DietPlan');
const fs = require('fs');
const path = require('path');
const { generateDietPlanPDF } = require('../utils/pdfGenerator');

router.get('/dashboard', auth, requireRole(['student']), async (req, res) => {
  try {
    const enrollCount = await Enrollment.countDocuments({ student_id: req.user._id });
    const dashboard = { total_enrollments: enrollCount };
    res.json(dashboard);
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

router.get('/enrollments', auth, requireRole(['student']), async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student_id: req.user._id }).populate('class_id');
    const formatted = enrollments.map(e => ({ id: e._id, class_name: e.class_id.name, enrollment_date: e.enrollment_date }));
    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

router.get('/attendance', auth, requireRole(['student']), async (req, res) => {
  try {
    const records = await Attendance.find({ student_id: req.user._id })
      .populate('class_id', 'name instructor_id')
      .populate('class_id.instructor_id', 'full_name')
      .sort({ date: -1 });
    res.json(records.map(r => r.toJSON()));
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

router.post('/enroll', auth, requireRole(['student']), async (req, res) => {
  try {
    const { class_id } = req.body;
    // require active subscription
    const activeSub = await Payment.findOne({
      student_id: req.user._id,
      payment_status: 'paid',
      is_active: true,
      valid_until: { $gt: new Date() }
    });

    if (!activeSub) {
      return res.status(403).json({ detail: 'Active subscription required to enroll' });
    }
    const existing = await Enrollment.findOne({ student_id: req.user._id, class_id });
    if (existing) return res.status(400).json({ detail: 'Already enrolled' });
    const e = new Enrollment({ student_id: req.user._id, class_id });
    await e.save();
    res.json({ detail: 'Enrolled' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

router.post('/feedback', auth, requireRole(['student']), async (req, res) => {
  try {
    const { class_id, instructor_id, rating, comment } = req.body;
    const f = new Feedback({ student_id: req.user._id, class_id, instructor_id, rating, comment });
    await f.save();
    res.json({ detail: 'Feedback saved' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Diet Profile Routes
router.get('/diet-profile', auth, requireRole(['student']), requirePremium, async (req, res) => {
  try {
    const profile = await UserDietProfile.findOne({ user_id: req.user._id });
    res.json(profile || null);
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

router.post('/diet-profile', auth, requireRole(['student']), requirePremium, async (req, res) => {
  try {
    const { age, weight, height, goal, allergies, veg_non_veg, dietary_restrictions } = req.body;
    let profile = await UserDietProfile.findOne({ user_id: req.user._id });
    
    if (profile) {
      profile.age = age;
      profile.weight = weight;
      profile.height = height;
      profile.goal = goal;
      profile.allergies = allergies;
      profile.veg_non_veg = veg_non_veg;
      profile.dietary_restrictions = dietary_restrictions;
      profile.updated_at = Date.now();
    } else {
      profile = new UserDietProfile({
        user_id: req.user._id,
        age,
        weight,
        height,
        goal,
        allergies,
        veg_non_veg,
        dietary_restrictions
      });
    }
    
    await profile.save();
    res.json(profile.toJSON());
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Get diet plan
router.get('/diet-plan', auth, requireRole(['student']), requirePremium, async (req, res) => {
  try {
    const plan = await DietPlan.findOne({ student_id: req.user._id, is_active: true }).populate('instructor_id', 'full_name email');
    res.json(plan || null);
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Download current active diet plan as PDF (for student)
router.get('/diet-plan/pdf', auth, requireRole(['student']), requirePremium, async (req, res) => {
  try {
    const plan = await DietPlan.findOne({ student_id: req.user._id, is_active: true });
    if (!plan) return res.status(404).json({ detail: 'Diet plan not found' });

    const student = req.user; // already loaded by auth middleware
    const instructor = await require('../models/User').findById(plan.instructor_id);
    const dietProfile = await UserDietProfile.findOne({ user_id: req.user._id });

    const studentObj = student && typeof student.toJSON === 'function' ? student.toJSON() : student;
    const instructorObj = instructor && typeof instructor.toJSON === 'function' ? instructor.toJSON() : (instructor || {});
    const dietProfileObj = dietProfile && typeof dietProfile.toJSON === 'function' ? dietProfile.toJSON() : dietProfile;

    const fileName = await generateDietPlanPDF(plan.toJSON(), dietProfileObj || null, studentObj || {}, instructorObj || {});
    const filePath = path.join(__dirname, '..', 'uploads', fileName);

    res.download(filePath, `diet_plan_${(student.full_name || 'student').replace(/\s+/g, '_')}.pdf`, (err) => {
      if (err) console.error('Download error:', err);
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
