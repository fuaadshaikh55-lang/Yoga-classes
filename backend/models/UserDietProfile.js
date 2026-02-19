const mongoose = require('mongoose');

const UserDietProfileSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  age: { type: Number },
  weight: { type: Number }, // in kg
  height: { type: Number }, // in cm
  goal: { type: String, enum: ['Weight Loss', 'Weight Gain', 'Maintain'], default: 'Maintain' },
  allergies: { type: String }, // comma-separated or array
  veg_non_veg: { type: String, enum: ['Vegetarian', 'Non-Vegetarian', 'Vegan'], default: 'Vegetarian' },
  dietary_restrictions: { type: String }, // additional restrictions like gluten-free, dairy-free, etc.
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

UserDietProfileSchema.set('toJSON', {
  transform: function (doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('UserDietProfile', UserDietProfileSchema);
