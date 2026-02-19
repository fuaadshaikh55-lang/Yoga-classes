const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  full_name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password_hash: { type: String, required: true },
  phone: { type: String },
  image_url: { type: String },
  role: { type: String, enum: ['student', 'instructor', 'admin'], default: 'student' },
  // Instructor pricing and profile settings
  hourly_rate: {
    type: Number,
    default: 0,
    min: 0,
    description: 'Price per hour for this instructor\'s classes'
  },
  bio: { type: String },
  specializations: [String], // ['Hatha', 'Vinyasa', etc.]
  experience_years: { type: Number, default: 0 },
  certifications: [String],
  is_active: { type: Boolean, default: true },
  created_at: { type: Date, default: Date.now }
});

UserSchema.methods.verifyPassword = async function (password) {
  return bcrypt.compare(password, this.password_hash);
};

UserSchema.set('toJSON', {
  transform: function (doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    delete ret.password_hash;
    return ret;
  }
});

module.exports = mongoose.model('User', UserSchema);
