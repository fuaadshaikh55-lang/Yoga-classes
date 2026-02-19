const express = require('express');
const router = express.Router();
const Class = require('../models/Class');
const User = require('../models/User');
const Payment = require('../models/Payment');
const Contact = require('../models/Contact');

router.get('/classes', async (req, res) => {
  try {
    const classes = await Class.find({ is_active: true }).populate('instructor_id', 'full_name email');
    res.json(classes.map(c => {
      const json = c.toJSON();
      json.instructor_name = c.instructor_id?.full_name || 'Unassigned';
      json.instructor_email = c.instructor_id?.email || '';
      return json;
    }));
  } catch (err) {
    console.error('Error fetching classes:', err);
    res.status(500).json({ detail: 'Server error fetching classes' });
  }
});

router.get('/instructors', async (req, res) => {
  try {
    const instructors = await User.find({ role: 'instructor' }).select('-password_hash');
    res.json(instructors.map(i => i.toJSON()));
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

router.get('/pricing', async (req, res) => {
  // Static pricing plans for demo purposes
  const plans = [
    { id: 'trial', name: 'Trial', duration: '7 days', price: 0, is_trial: true, features: ['One trial class'] },
    { id: 'monthly', name: 'Monthly', duration: '1 month', price: 29.99, is_trial: false, features: ['Unlimited classes', 'Community access'] },
    { id: 'yearly', name: 'Yearly', duration: '12 months', price: 299.99, is_trial: false, features: ['All features', 'Priority support'] }
  ];
  res.json(plans);
});

router.post('/contact', async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;
    const c = new Contact({ name, email, phone, message });
    await c.save();
    res.json({ detail: 'Message received' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ detail: 'Server error' });
  }
});

module.exports = router;
