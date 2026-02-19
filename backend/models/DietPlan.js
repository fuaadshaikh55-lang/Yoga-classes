const mongoose = require('mongoose');

const DietPlanSchema = new mongoose.Schema({
  student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  instructor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String },
  daily_calories: { type: Number },
  macronutrients: {
    protein: { type: Number }, // in grams
    carbs: { type: Number },
    fats: { type: Number }
  },
  meal_plan: [{
    day: { type: String }, // Monday, Tuesday, etc.
    breakfast: { type: String },
    lunch: { type: String },
    snack: { type: String },
    dinner: { type: String }
  }],
  notes: { type: String },
  is_active: { type: Boolean, default: true },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

DietPlanSchema.set('toJSON', {
  transform: function (doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('DietPlan', DietPlanSchema);
