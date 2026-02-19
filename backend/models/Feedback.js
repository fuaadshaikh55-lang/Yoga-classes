const mongoose = require('mongoose');

const FeedbackSchema = new mongoose.Schema({
  student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  instructor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  class_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
  rating: { type: Number, min: 1, max: 5, default: 5 },
  comment: { type: String },
  created_at: { type: Date, default: Date.now }
});

FeedbackSchema.set('toJSON', {
  transform: function (doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Feedback', FeedbackSchema);
