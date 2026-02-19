const express = require('express');
const router = express.Router();
const Video = require('../models/Video');
const VideoComment = require('../models/VideoComment');
const VideoRating = require('../models/VideoRating');
const { auth } = require('../middleware/auth');
const User = require('../models/User');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create uploads directories if they don't exist
const videosUploadDir = path.join(__dirname, '../uploads/videos');
const thumbnailsUploadDir = path.join(__dirname, '../uploads/thumbnails');
if (!fs.existsSync(videosUploadDir)) {
  fs.mkdirSync(videosUploadDir, { recursive: true });
}
if (!fs.existsSync(thumbnailsUploadDir)) {
  fs.mkdirSync(thumbnailsUploadDir, { recursive: true });
}

// Configure multer for video uploads
const videoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'video') {
      cb(null, videosUploadDir);
    } else if (file.fieldname === 'thumbnail') {
      cb(null, thumbnailsUploadDir);
    }
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${timestamp}_${name}${ext}`);
  }
});

const upload = multer({
  storage: videoStorage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'video') {
      if (file.mimetype.startsWith('video/')) {
        cb(null, true);
      } else {
        cb(new Error('Only video files are allowed'), false);
      }
    } else if (file.fieldname === 'thumbnail') {
      if (file.mimetype.startsWith('image/')) {
        cb(null, true);
      } else {
        cb(new Error('Only image files are allowed'), false);
      }
    }
  }
});

// Middleware for optional auth
const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
  
  if (token) {
    try {
      const jwt = require('jsonwebtoken');
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(payload.id);
      if (user) {
        req.user = user;
      }
    } catch (err) {
      // Non-fatal: user just won't be authenticated
    }
  }
  
  next();
};

// Get all videos or filter by instructor (optional auth for public viewing)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { instructor_id, class_id, yoga_type, difficulty_level } = req.query;
    let query = { is_active: true };
    
    // Only add filters if they're valid (not undefined or "undefined")
    if (instructor_id && instructor_id !== 'undefined') query.instructor_id = instructor_id;
    if (class_id && class_id !== 'undefined') query.class_id = class_id;
    if (yoga_type && yoga_type !== 'undefined') query.yoga_type = yoga_type;
    if (difficulty_level && difficulty_level !== 'undefined') query.difficulty_level = difficulty_level;

    const videos = await Video.find(query)
      .populate('instructor_id', 'full_name profile_picture')
      .sort({ created_at: -1 });
    
    res.json(videos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Get single video with comments and ratings (optional auth)
router.get('/:videoId', optionalAuth, async (req, res) => {
  try {
    const video = await Video.findById(req.params.videoId)
      .populate('instructor_id', 'full_name profile_picture');
    
    if (!video) return res.status(404).json({ detail: 'Video not found' });

    const comments = await VideoComment.find({ video_id: req.params.videoId })
      .populate('user_id', 'full_name profile_picture')
      .sort({ created_at: -1 });

    const userRating = req.user ? 
      await VideoRating.findOne({ video_id: req.params.videoId, user_id: req.user._id }) : 
      null;

    res.json({
      ...video.toJSON(),
      comments,
      user_rating: userRating?.rating || null
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Create video (instructors only)
router.post('/', auth, upload.fields([{ name: 'video', maxCount: 1 }, { name: 'thumbnail', maxCount: 1 }]), async (req, res) => {
  try {
    const { title, description, duration, class_id, difficulty_level, yoga_type, is_premium } = req.body;

    if (!req.user || req.user.role !== 'instructor') {
      // Clean up files if rejected
      if (req.files?.video?.[0]) fs.unlink(req.files.video[0].path, () => {});
      if (req.files?.thumbnail?.[0]) fs.unlink(req.files.thumbnail[0].path, () => {});
      return res.status(403).json({ detail: 'Only instructors can upload videos' });
    }

    if (!req.files?.video || !title || !duration) {
      // Clean up files if validation fails
      if (req.files?.video?.[0]) fs.unlink(req.files.video[0].path, () => {});
      if (req.files?.thumbnail?.[0]) fs.unlink(req.files.thumbnail[0].path, () => {});
      return res.status(400).json({ detail: 'Video file, title, and duration are required' });
    }

    const videoFile = req.files.video[0];
    const thumbnailFile = req.files.thumbnail?.[0];

    // Create relative paths for storage
    const videoUrl = `/uploads/videos/${videoFile.filename}`;
    const thumbnailUrl = thumbnailFile ? `/uploads/thumbnails/${thumbnailFile.filename}` : '';

    const video = new Video({
      title,
      description,
      instructor_id: req.user._id,
      video_url: videoUrl,
      thumbnail_url: thumbnailUrl,
      duration: parseInt(duration),
      class_id: class_id || null,
      difficulty_level: difficulty_level || 'Beginner',
      yoga_type: yoga_type || 'Other',
      is_premium: is_premium !== 'false' // Convert string to boolean
    });

    await video.save();
    res.status(201).json(video);
  } catch (error) {
    console.error('Video upload error:', error);
    // Clean up files on error
    if (req.files?.video?.[0]) fs.unlink(req.files.video[0].path, () => {});
    if (req.files?.thumbnail?.[0]) fs.unlink(req.files.thumbnail[0].path, () => {});
    res.status(500).json({ detail: error.message || 'Server error' });
  }
});

// Update video (instructor only)
router.put('/:videoId', auth, async (req, res) => {
  try {
    const video = await Video.findById(req.params.videoId);
    if (!video) return res.status(404).json({ detail: 'Video not found' });

    if (video.instructor_id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ detail: 'Not authorized to update this video' });
    }

    const { title, description, thumbnail_url, difficulty_level, yoga_type, is_premium } = req.body;
    
    if (title) video.title = title;
    if (description) video.description = description;
    if (thumbnail_url) video.thumbnail_url = thumbnail_url;
    if (difficulty_level) video.difficulty_level = difficulty_level;
    if (yoga_type) video.yoga_type = yoga_type;
    if (is_premium !== undefined) video.is_premium = is_premium;

    await video.save();
    res.json(video);
  } catch (error) {
    console.error(error);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Delete video (instructor only)
router.delete('/:videoId', auth, async (req, res) => {
  try {
    const video = await Video.findById(req.params.videoId);
    if (!video) return res.status(404).json({ detail: 'Video not found' });

    if (video.instructor_id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ detail: 'Not authorized to delete this video' });
    }

    await Video.findByIdAndDelete(req.params.videoId);
    res.json({ message: 'Video deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Add comment
router.post('/:videoId/comments', auth, async (req, res) => {
  try {
    const { comment } = req.body;
    
    const video = await Video.findById(req.params.videoId);
    if (!video) return res.status(404).json({ detail: 'Video not found' });

    const newComment = new VideoComment({
      video_id: req.params.videoId,
      user_id: req.user._id,
      comment
    });

    await newComment.save();
    await newComment.populate('user_id', 'full_name profile_picture');
    
    res.status(201).json(newComment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Delete comment
router.delete('/:videoId/comments/:commentId', auth, async (req, res) => {
  try {
    const comment = await VideoComment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ detail: 'Comment not found' });

    if (comment.user_id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ detail: 'Not authorized to delete this comment' });
    }

    await VideoComment.findByIdAndDelete(req.params.commentId);
    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Add or update rating
router.post('/:videoId/rating', auth, async (req, res) => {
  try {
    const { rating } = req.body;
    
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ detail: 'Rating must be between 1 and 5' });
    }

    const video = await Video.findById(req.params.videoId);
    if (!video) return res.status(404).json({ detail: 'Video not found' });

    let videoRating = await VideoRating.findOne({ 
      video_id: req.params.videoId, 
      user_id: req.user._id 
    });

    if (videoRating) {
      // Do not allow updating an existing rating — one rating per user
      return res.status(400).json({ detail: 'You have already rated this video' });
    }

    videoRating = new VideoRating({
      video_id: req.params.videoId,
      user_id: req.user._id,
      rating
    });

    await videoRating.save();

    // Update video's average rating
    const allRatings = await VideoRating.find({ video_id: req.params.videoId });
    const avgRating = allRatings.length > 0 
      ? allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length 
      : 0;
    
    video.average_rating = parseFloat(avgRating.toFixed(1));
    video.total_ratings = allRatings.length;
    await video.save();

    res.json(videoRating);
  } catch (error) {
    console.error(error);
    res.status(500).json({ detail: 'Server error' });
  }
});

// Increment view count
router.post('/:videoId/view', async (req, res) => {
  try {
    const video = await Video.findByIdAndUpdate(
      req.params.videoId,
      { $inc: { views_count: 1 } },
      { new: true }
    );

    if (!video) return res.status(404).json({ detail: 'Video not found' });
    res.json(video);
  } catch (error) {
    console.error(error);
    res.status(500).json({ detail: 'Server error' });
  }
});

module.exports = router;
