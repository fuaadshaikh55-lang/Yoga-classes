const mongoose = require('mongoose');

const ClassSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, 'Class name is required'],
    trim: true,
    minlength: [3, 'Class name must be at least 3 characters']
  },
  type: { 
    type: String,
    enum: ['Hatha', 'Vinyasa', 'Ashtanga', 'Yin', 'Restorative', 'Power', 'Kundalini', 'Other'],
    default: 'Hatha'
  },
  level: { 
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  duration: { 
    type: Number,
    required: [true, 'Duration is required'],
    min: [15, 'Duration must be at least 15 minutes'],
    max: [180, 'Duration cannot exceed 180 minutes']
  },
  mode: { 
    type: String, 
    enum: ['Online', 'Offline', 'Hybrid'],
    default: 'Offline'
  },
  instructor_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: [true, 'Instructor is required']
  },
  capacity: { 
    type: Number,
    required: [true, 'Capacity is required'],
    min: [1, 'Capacity must be at least 1'],
    max: [100, 'Capacity cannot exceed 100']
  },
  current_enrollment: {
    type: Number,
    default: 0,
    min: 0
  },
  schedule: {
    days: [String], // ['Monday', 'Wednesday', 'Friday']
    time: String,   // '6:00 PM - 7:00 PM'
    type: String
  },
  description: { 
    type: String,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  image_url: { type: String },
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

// Update updated_at before saving
ClassSchema.pre('save', function(next) {
  this.updated_at = Date.now();
  next();
});

// Populate instructor details when converting to JSON
ClassSchema.set('toJSON', {
  virtuals: true,
  transform: function (doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Class', ClassSchema);
