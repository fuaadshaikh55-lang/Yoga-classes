# Video System & New Payment Plans - Implementation Guide

## Overview
This document describes the new video system and updated payment system implemented in the ZenFlow Yoga application.

## New Features

### 1. Video System

#### Backend

**Models:**
- `Video.js` - Main video model with fields for title, description, instructor, duration, yoga type, difficulty level, views, ratings
- `VideoComment.js` - Comments on videos 
- `VideoRating.js` - 1-5 star ratings for videos

**Routes:** `/videos`

**Endpoints:**
- `GET /videos` - Get all videos (supports filtering by instructor_id, class_id, yoga_type, difficulty_level)
- `GET /videos/:videoId` - Get single video with comments and user's rating
- `POST /videos` - Upload new video (instructor only) ⭐ Auth required
- `PUT /videos/:videoId` - Update video (instructor only) ⭐ Auth required
- `DELETE /videos/:videoId` - Delete video (instructor only) ⭐ Auth required
- `POST /videos/:videoId/comments` - Add comment to video ⭐ Auth required
- `DELETE /videos/:videoId/comments/:commentId` - Delete comment ⭐ Auth required
- `POST /videos/:videoId/rating` - Add or update rating (1-5 stars) ⭐ Auth required
- `POST /videos/:videoId/view` - Increment view count

**Features:**
- Videos can be marked as premium (only for premium subscribers)
- Video metadata includes yoga type, difficulty level, duration
- Comments and ratings system for community engagement
- View count tracking
- Average rating calculation

#### Frontend

**Components:**
- `VideoPlayer.js` - Main video player with:
  - Embedded video player
  - Comments section
  - Rating system (1-5 stars)
  - Video metadata display (yoga type, difficulty, duration, views, instructor info)
  
- `VideoLibrary.js` - Video library browser with:
  - Grid display of videos
  - Filters: yoga type, difficulty level, instructor
  - Premium badge display
  - Lock icon for inaccessible premium videos
  - Subscription tier detection
  
- `VideoUpload.js` - Upload component for instructors with:
  - Video URL input
  - Metadata entry (title, description, yoga type, difficulty, etc.)
  - Related class selection
  - Premium toggle
  - Form validation

**Pages:**
- `Videos.js` - Main videos page with video library

### 2. New Payment System

#### Backend

**Model Updates:** `Payment.js`
- `plan_type`: 'regular' | 'premium'
- `plan_id`: Plan identifier (regular_monthly, regular_annual, premium_monthly, premium_annual)
- `duration_months`: Subscription duration in months
- `valid_until`: Expiration date
- `is_active`: Whether subscription is currently active
- `payment_status`: 'pending' | 'paid' | 'failed' | 'cancelled'

**Routes:** `/payments`

**Plans Available:**
```
Regular Plans (Access to Classes):
- Regular Monthly: $9.99/month
- Regular Annual: $99.99/year

Premium Plans (Classes + Videos):
- Premium Monthly: $19.99/month  
- Premium Annual: $199.99/year

Free Trial:
- 1 month of Regular plan access (free)
```

**Endpoints:**
- `GET /payments/plans` - Get available plans
- `GET /payments/user/active` - Get user's active subscription
- `GET /payments/user/history` - Get user's payment history
- `POST /payments/checkout` - Initiate payment/subscription
- `GET /payments/status/:sessionId` - Check payment status
- `POST /payments/cancel` - Cancel active subscription

**Features:**
- Ability to upgrade/downgrade plans
- Auto-renewal system
- Subscription expiration tracking
- Payment history
- Free trial option

#### Frontend

**Components:**
- `PricingPlans.js` - Pricing page with:
  - Side-by-side comparison of Regular vs Premium plans
  - Current subscription display
  - Plan selection with pricing
  - FAQ section
  - Features list for each tier
  
- `SubscriptionManager.js` - User subscription management with:
  - Current subscription display
  - Subscription details (plan type, amount, expiry date)
  - Payment history table
  - Change plan button
  - Cancel subscription option

**Pages:**
- `Pricing.js` - Updated pricing page (uses PricingPlans component)
- `Subscription.js` - New subscription management page

### 3. Instructor Dashboard Updates

**New Features:**
- Video management tab alongside Classes and Diet tabs
- Upload new video button
- Video list display with:
  - Title, description, metadata
  - Stats (views, ratings, difficulty, type)
  - Delete button
  - Creation date

## How It Works

### For Students

1. **Viewing Videos:**
   - All users can browse the video library
   - Non-premium videos are always accessible after purchase of any plan
   - Premium videos require an active Premium subscription
   - Users can rate (1-5 stars) and comment on videos they can access

2. **Subscriptions:**
   - View available plans on `/pricing`
   - Choose Regular (classes only) or Premium (classes + videos)
   - Manage active subscription on `/subscription`
   - Cancel or change plans anytime

3. **Navigation:**
   - New "Videos" link in main navigation
   - New "My Subscription" link in user menu (when logged in)

### For Instructors

1. **Uploading Videos:**
   - Go to Instructor Dashboard → Videos tab
   - Click "Upload New Video"
   - Fill in video details:
     - Title and description
     - Video URL (must be publicly accessible)
     - Duration in seconds
     - Yoga type and difficulty level
     - Optional: thumbnail URL
     - Mark as premium if applicable
   - Submit to upload

2. **Managing Videos:**
   - View all uploaded videos in Videos tab
   - See stats: views, ratings, difficulty level
   - Delete videos if needed

   **Video URL Requirements:**
   - Must be a direct link to a video file (MP4, WebM, etc.)
   - Can be from cloud storage (AWS S3, Google Drive, etc.)
   - Video file must be publicly accessible
   
   **Example URLs:**
   - https://example.com/videos/yoga-flow.mp4
   - https://s3.amazonaws.com/my-bucket/yoga.mp4
   - https://cdn.example.com/videos/hatha.webm

### Subscription Tiers

**Regular Subscription:**
- ✓ Access all live classes
- ✓ Class bookings and schedule
- ✓ Personal diet plans
- ✓ Attendance tracking
- ✗ Premium video library

**Premium Subscription:**
- ✓ Everything in Regular
- ✓ Full admin access to premium video library
- ✓ Rate and comment on videos
- ✓ Filter videos by type and difficulty
- ✓ Unlimited video views

## Database Schema

### Video
```javascript
{
  _id: ObjectId,
  title: String (required),
  description: String,
  instructor_id: ObjectId (ref: User, required),
  class_id: ObjectId (ref: Class),
  video_url: String (required),
  thumbnail_url: String,
  duration: Number (in seconds, required),
  difficulty_level: String (enum: Beginner/Intermediate/Advanced),
  yoga_type: String (enum: Hatha/Vinyasa/Ashtanga/Yin/Restorative/Power/Kundalini/Other),
  is_premium: Boolean (default: true),
  views_count: Number (default: 0),
  average_rating: Number (0-5, default: 0),
  total_ratings: Number (default: 0),
  is_active: Boolean (default: true),
  created_at: Date,
  updated_at: Date
}
```

### VideoComment
```javascript
{
  _id: ObjectId,
  video_id: ObjectId (ref: Video, required),
  user_id: ObjectId (ref: User, required),
  comment: String (required, 1-1000 chars),
  created_at: Date,
  updated_at: Date
}
```

### VideoRating
```javascript
{
  _id: ObjectId,
  video_id: ObjectId (ref: Video, required),
  user_id: ObjectId (ref: User, required),
  rating: Number (1-5, required),
  created_at: Date,
  updated_at: Date
}
```

### Payment (Updated)
```javascript
{
  _id: ObjectId,
  student_id: ObjectId (ref: User, required),
  plan_type: String (enum: regular/premium, required),
  plan_id: String,
  plan_name: String,
  amount: Number,
  duration_months: Number (default: 1),
  session_id: String (unique),
  payment_status: String (enum: pending/paid/failed/cancelled),
  transaction_id: String,
  valid_until: Date,
  is_active: Boolean (default: true),
  created_at: Date,
  updated_at: Date
}
```

## API Usage Examples

### Upload Video (Instructor)
```bash
POST /videos
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Morning Yoga Flow",
  "description": "A gentle 30-minute yoga flow perfect for beginners",
  "video_url": "https://example.com/videos/morning-flow.mp4",
  "thumbnail_url": "https://example.com/thumbnails/morning-flow.jpg",
  "duration": 1800,
  "class_id": "641f3c2d4f9c5a2b8e0d1234",
  "difficulty_level": "Beginner",
  "yoga_type": "Hatha",
  "is_premium": true
}
```

### Get Video with Comments
```bash
GET /videos/641f3c2d4f9c5a2b8e0d5678
Authorization: Bearer <token>
```

### Add Comment
```bash
POST /videos/641f3c2d4f9c5a2b8e0d5678/comments
Authorization: Bearer <token>
Content-Type: application/json

{
  "comment": "Great video! Very instructive."
}
```

### Rate Video
```bash
POST /videos/641f3c2d4f9c5a2b8e0d5678/rating
Authorization: Bearer <token>
Content-Type: application/json

{
  "rating": 5
}
```

### Create Subscription
```bash
POST /payments/checkout
Authorization: Bearer <token>
Content-Type: application/json

{
  "plan_id": "premium_monthly"
}
```

## Testing Checklist

- [ ] User can browse video library without logging in
- [ ] Logged-in user can see personal rating on each video
- [ ] User can add/edit comments on videos
- [ ] User can rate videos (1-5 stars)
- [ ] Non-premium videos visible to all, premium videos restricted
- [ ] Instructor can upload videos
- [ ] Instructor can delete their own videos
- [ ] Pricing page displays Regular and Premium plans
- [ ] User can select and "purchase" a plan
- [ ] Subscription page shows active subscription details
- [ ] User can cancel subscription
- [ ] Payment history displayed correctly
- [ ] Plan change updates subscription immediately
- [ ] Free trial automatically activates without payment

## Troubleshooting

### Video Upload Issues
- Ensure video URL is publicly accessible
- Video file should be in a common format (MP4, WebM, etc.)
- Duration should be in seconds (e.g., 1800 for 30 minutes)

### Premium Access Issues
- Check user's active subscription with `GET /payments/user/active`
- Verify `plan_type` is 'premium' for video access
- Check subscription hasn't expired (`valid_until` date)

### Frontend Routing
- Ensure new routes are added to App.js
- Check Navigation component includes new links
- Verify component imports are correct

## Future Enhancements

- [ ] Video upload via file form with cloud storage integration (AWS S3, etc.)
- [ ] Video transcoding and multiple quality options
- [ ] Download option for premium videos
- [ ] View history and watchlist
- [ ] Video recommendation system based on viewing history
- [ ] Admin dashboard for video management and revenue tracking
- [ ] Video analytics (view count trends, popular videos)
- [ ] Integration with payment gateways (Stripe, PayPal)
- [ ] Recurring billing automation
- [ ] Video bundle/course creation
- [ ] Certificate generation for course completion
