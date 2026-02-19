const mongoose = require('mongoose');

const VideoCommentSchema = new mongoose.Schema({
  video_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Video',
    required: [true, 'Video is required']
  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  comment: {
    type: String,
    required: [true, 'Comment cannot be empty'],
    trim: true,
    minlength: [1, 'Comment must have at least 1 character'],
    maxlength: [1000, 'Comment cannot exceed 1000 characters']
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
});

VideoCommentSchema.pre('save', function(next) {
  this.updated_at = Date.now();
  next();
});

VideoCommentSchema.set('toJSON', {
  transform: function (doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('VideoComment', VideoCommentSchema);
