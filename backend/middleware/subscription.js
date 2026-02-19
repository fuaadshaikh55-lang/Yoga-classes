const Payment = require('../models/Payment');

const requirePremium = async (req, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ detail: 'Authentication required' });
    const active = await Payment.findOne({
      student_id: req.user._id,
      payment_status: 'paid',
      is_active: true,
      valid_until: { $gt: new Date() },
      plan_type: 'premium'
    });

    if (!active) return res.status(403).json({ detail: 'Premium subscription required' });
    next();
  } catch (err) {
    console.error('Subscription check error', err);
    res.status(500).json({ detail: 'Server error' });
  }
};

module.exports = { requirePremium };
