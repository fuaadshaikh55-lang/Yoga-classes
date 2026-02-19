const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const { auth, requireRole } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

// Plan pricing
const PLANS = {
  regular_monthly: { type: 'regular', name: 'Regular Monthly', amount: 9.99, duration_months: 1 },
  regular_annual: { type: 'regular', name: 'Regular Annual', amount: 99.99, duration_months: 12 },
  premium_monthly: { type: 'premium', name: 'Premium Monthly', amount: 19.99, duration_months: 1 },
  premium_annual: { type: 'premium', name: 'Premium Annual', amount: 199.99, duration_months: 12 },
  trial: { type: 'regular', name: 'Free Trial', amount: 0, duration_months: 1 },
  trial_1day: { type: 'regular', name: '1 Day Trial', amount: 0, duration_days: 1 },
  test_1rupee: { type: 'regular', name: '1 Rupee Test', amount: 0.012, duration_months: 1, is_test: true }
};

// Get user's active subscription
router.get('/user/active', auth, async (req, res) => {
  try {
    const payment = await Payment.findOne({
      student_id: req.user._id,
      payment_status: 'paid',
      is_active: true,
      valid_until: { $gt: new Date() }
    }).sort({ created_at: -1 });

    if (!payment) {
      return res.json({ 
        subscription: null, 
        message: 'No active subscription' 
      });
    }

    res.json({ subscription: payment });
  } catch (error) {
    console.error(error);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Get user's payment history
router.get('/user/history', auth, async (req, res) => {
  try {
    const payments = await Payment.find({ student_id: req.user._id })
      .sort({ created_at: -1 })
      .limit(20);

    res.json(payments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Get available plans
router.get('/plans', (req, res) => {
  const plans = [
    { id: 'regular_monthly', ...PLANS.regular_monthly },
    { id: 'regular_annual', ...PLANS.regular_annual },
    { id: 'premium_monthly', ...PLANS.premium_monthly },
    { id: 'premium_annual', ...PLANS.premium_annual },
    { id: 'trial_1day', ...PLANS.trial_1day },
    { id: 'test_1rupee', ...PLANS.test_1rupee }
  ];
  res.json(plans);
});

// Create checkout session
router.post('/checkout', auth, async (req, res) => {
  console.log('=== CHECKOUT REQUEST START ===');
  try {
    const { plan_id } = req.body;
    console.log('Plan ID:', plan_id);
    console.log('User ID:', req.user?._id);

    if (!plan_id || !PLANS[plan_id]) {
      console.log('Invalid plan ID');
      return res.status(400).json({ detail: 'Invalid plan ID' });
    }

    if (!req.user || !req.user._id) {
      console.log('No user found');
      return res.status(401).json({ detail: 'Unauthorized' });
    }

    const plan = PLANS[plan_id];
    const session_id = uuidv4();
    console.log('Generated session ID:', session_id);

    // Check for existing pending/active subscription
    console.log('Checking for existing payments...');
    const existingPayment = await Payment.findOne({
      student_id: req.user._id,
      payment_status: 'paid',
      is_active: true,
      valid_until: { $gt: new Date() }
    }).catch(err => {
      console.error('Error checking existing payment:', err);
      return null;
    });

    if (existingPayment) {
      console.log('Found existing payment:', existingPayment._id);
      if (existingPayment.plan_type !== plan.type) {
        existingPayment.is_active = false;
        await existingPayment.save().catch(err => {
          console.error('Error deactivating old subscription:', err);
        });
      }
    }

    console.log('Creating new payment record...');
    const payment = new Payment({
      student_id: req.user._id,
      plan_type: plan.type,
      plan_id,
      plan_name: plan.name,
      amount: plan.amount,
      duration_months: plan.duration_months,
      duration_days: plan.duration_days,
      session_id,
      payment_status: plan.is_test ? 'pending' : 'paid'
    });

    const expiry = new Date();
    if (plan.duration_days) {
      expiry.setDate(expiry.getDate() + plan.duration_days);
    } else if (plan.duration_months) {
      expiry.setMonth(expiry.getMonth() + plan.duration_months);
    }
    payment.valid_until = expiry;
    payment.is_active = true;

    console.log('Saving payment to database...');
    await payment.save();
    console.log('Payment saved successfully:', payment._id);

    const frontendBase = process.env.FRONTEND_URL || `${req.protocol}://${req.get('host')}`;
    const url = `${frontendBase}/payment-success?session_id=${session_id}`;
    console.log('Checkout success, redirecting to:', url);
    res.json({ url, plan_name: plan.name, amount: plan.amount });
  } catch (error) {
    console.error('Checkout error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ detail: 'Server error during checkout' });
  }
  console.log('=== CHECKOUT REQUEST END ===');
});

// Check payment status (mock - immediately approve)
router.get('/status/:sessionId', async (req, res) => {
  try {
    const sessionId = req.params.sessionId;
    const payment = await Payment.findOne({ session_id: sessionId });

    if (!payment) return res.status(404).json({ detail: 'Payment not found' });

    // Mock: Always mark as paid for demo
    if (payment.payment_status === 'pending') {
      payment.payment_status = 'paid';
      payment.is_active = true;
      
      // Calculate expiry date
      const expiry = new Date();
      expiry.setMonth(expiry.getMonth() + payment.duration_months);
      payment.valid_until = expiry;
      
      await payment.save();
    }

    res.json({
      id: payment._id,
      payment_status: payment.payment_status,
      plan_type: payment.plan_type,
      plan_name: payment.plan_name,
      amount: payment.amount,
      valid_until: payment.valid_until,
      is_active: payment.is_active
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Cancel subscription
router.post('/cancel', auth, async (req, res) => {
  try {
    const payment = await Payment.findOne({
      student_id: req.user._id,
      payment_status: 'paid',
      is_active: true
    });

    if (!payment) {
      return res.status(404).json({ detail: 'No active subscription found' });
    }

    payment.is_active = false;
    payment.payment_status = 'cancelled';
    await payment.save();

    res.json({ message: 'Subscription cancelled successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Admin: Get all pending UPI payments
router.get('/admin/pending', auth, requireRole(['admin']), async (req, res) => {
  try {
    const pendingPayments = await Payment.find({
      payment_status: 'pending'
    }).populate('student_id', 'full_name email phone').sort({ created_at: -1 });

    res.json(pendingPayments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Admin: Confirm/approve a pending UPI payment
router.post('/admin/confirm/:paymentId', auth, requireRole(['admin']), async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.paymentId);
    if (!payment) {
      return res.status(404).json({ detail: 'Payment not found' });
    }

    if (payment.payment_status !== 'pending') {
      return res.status(400).json({ detail: 'Payment is not pending' });
    }

    // Mark as paid and activate subscription
    payment.payment_status = 'paid';
    payment.is_active = true;

    const expiry = new Date();
    if (payment.duration_days) {
      expiry.setDate(expiry.getDate() + payment.duration_days);
    } else if (payment.duration_months) {
      expiry.setMonth(expiry.getMonth() + payment.duration_months);
    }
    payment.valid_until = expiry;

    await payment.save();

    res.json({ message: 'Payment confirmed successfully', payment });
  } catch (error) {
    console.error(error);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Admin: Reject a pending UPI payment
router.post('/admin/reject/:paymentId', auth, requireRole(['admin']), async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.paymentId);
    if (!payment) {
      return res.status(404).json({ detail: 'Payment not found' });
    }

    payment.payment_status = 'rejected';
    payment.is_active = false;
    await payment.save();

    res.json({ message: 'Payment rejected successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ detail: 'Server error' });
  }
});

module.exports = router;
