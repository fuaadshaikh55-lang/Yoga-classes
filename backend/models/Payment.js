const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plan_type: { 
    type: String, 
    enum: ['regular', 'premium'],
    required: [true, 'Plan type is required'],
    description: 'regular: Access to classes only, premium: Access to classes and videos'
  },
  plan_id: { type: String },
  plan_name: { type: String },
  amount: { type: Number, required: true },
  duration_months: {
    type: Number,
    default: 1,
    description: 'Subscription duration in months'
  },
  duration_days: {
    type: Number,
    description: 'Subscription duration in days (for short-term plans)'
  },
  session_id: { type: String, unique: true, sparse: true },
  payment_status: { 
    type: String, 
    enum: ['pending', 'paid', 'failed', 'cancelled'], 
    default: 'pending' 
  },
  transaction_id: { type: String },
  valid_until: {
    type: Date,
    description: 'When the subscription expires'
  },
  is_active: {
    type: Boolean,
    default: true
  },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

PaymentSchema.pre('save', function(next) {
  this.updated_at = Date.now();
  if (this.payment_status === 'paid' && !this.valid_until) {
    const expiry = new Date();
    if (this.duration_days) {
      expiry.setDate(expiry.getDate() + this.duration_days);
    } else if (this.duration_months) {
      expiry.setMonth(expiry.getMonth() + this.duration_months);
    }
    this.valid_until = expiry;
  }
  next();
});

PaymentSchema.set('toJSON', {
  transform: function (doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Payment', PaymentSchema);
