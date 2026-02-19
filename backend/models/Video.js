const mongoose = require('mongoose');

const VideoSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: [true, 'Video title is required'],
    trim: true,
    minlength: [3, 'Title must be at least 3 characters']
  },
  description: { 
    type: String,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  instructor_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: [true, 'Instructor is required']
  },
  class_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Class'
  },
  video_url: { 
    type: String,
    required: [true, 'Video URL is required']
  },
  thumbnail_url: { type: String },
  duration: { 
    type: Number,  // in seconds
    required: [true, 'Duration is required']
  },
  difficulty_level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  yoga_type: {
    type: String,
    enum: ['Hatha', 'Vinyasa', 'Ashtanga', 'Yin', 'Restorative', 'Power', 'Kundalini', 'Other'],
    default: 'Other'
  },
  is_premium: {
    type: Boolean,
    default: true // Videos are premium by default
  },
  views_count: {
    type: Number,
    default: 0
  },
  average_rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  total_ratings: {
    type: Number,
    default: 0
  },
  is_active: {
    type: Boolean,
    default: true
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

VideoSchema.pre('save', function(next) {
  this.updated_at = Date.now();
  next();
});

VideoSchema.set('toJSON', {
  transform: function (doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Video', VideoSchema);
