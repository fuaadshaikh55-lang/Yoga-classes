import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Star, MessageCircle, Send, Trash2 } from 'lucide-react';
import { FaReact } from 'react-icons/fa';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';

const VideoPlayer = ({ videoId, onVideoEnd }) => {
  const { user } = useAuth();
  const [video, setVideo] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [rating, setRating] = useState(0);
  const [userRating, setUserRating] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedComment, setSelectedComment] = useState(null);

  useEffect(() => {
    if (videoId) {
      fetchVideo();
    }
  }, [videoId]);

  const fetchVideo = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`/videos/${videoId}`);
      setVideo(response.data);
      setComments(response.data.comments || []);
      setUserRating(response.data.user_rating || 0);
      setRating(response.data.user_rating || 0);
      
      // Track view
      await axios.post(`/videos/${videoId}/view`);
    } catch (error) {
      console.error('Error fetching video:', error);
      toast.error('Failed to load video');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) {
      toast.error('Comment cannot be empty');
      return;
    }

    try {
      const response = await axios.post(`/videos/${videoId}/comments`, {
        comment: newComment
      });
      setComments([response.data, ...comments]);
      setNewComment('');
      toast.success('Comment added successfully');
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('Failed to add comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await axios.delete(`/videos/${videoId}/comments/${commentId}`);
      setComments(comments.filter(c => c.id !== commentId));
      setShowDeleteModal(false);
      toast.success('Comment deleted');
    } catch (error) {
      console.error('Error deleting comment:', error);
      toast.error('Failed to delete comment');
    }
  };

  const handleRating = async (newRating) => {
    if (!user) {
      toast.error('Please log in to rate videos');
      return;
    }

    try {
      await axios.post(`/videos/${videoId}/rating`, { rating: newRating });
      setRating(newRating);
      setUserRating(newRating);
      toast.success('Rating submitted');
    } catch (error) {
      console.error('Error submitting rating:', error);
      toast.error('Failed to submit rating');
    }
  };

  if (isLoading) {
    return <div className="w-full h-64 bg-gray-200 animate-pulse rounded-lg" />;
  }

  if (!video) {
    return <div className="text-center text-gray-500">Video not found</div>;
  }

  return (
    <div className="w-full">
      {/* Video Player */}
      <div className="bg-black rounded-lg overflow-hidden mb-6">
        <video
          src={video.video_url}
          controls
          className="w-full h-auto max-h-96"
          onEnded={onVideoEnd}
        />
      </div>

      {/* Video Info */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">{video.title}</h1>
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-gray-500">{video.views_count} views</span>
              <span className="text-gray-500">{Math.floor(video.duration / 60)} min</span>
            </div>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => {
                  if (!user) {
                    toast.error('Please log in to rate videos');
                    return;
                  }
                  if (userRating && userRating > 0) {
                    toast.error('You have already rated this video');
                    return;
                  }
                  handleRating(star);
                }}
                className="transition-colors"
                disabled={userRating && userRating > 0}
              >
                <Star
                  size={24}
                  className={star <= userRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                />
              </button>
            ))}
            <span className="ml-2 font-semibold">
              {video.average_rating.toFixed(1)} ({video.total_ratings} ratings)
            </span>
          </div>
        </div>

        <p className="text-gray-700 mb-4">{video.description}</p>

        <div className="flex gap-4">
          <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
            {video.yoga_type}
          </span>
          <span className="inline-block bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm">
            {video.difficulty_level}
          </span>
          {video.is_premium && (
            <span className="inline-block bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm">
              Premium
            </span>
          )}
        </div>
      </div>

      {/* Comments Section */}
      <div className="border-t pt-6">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <MessageCircle size={20} />
          Comments ({comments.length})
        </h3>

        {user && (
          <form onSubmit={handleAddComment} className="mb-6 space-y-3">
            <Textarea
              placeholder="Add a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              rows={3}
            />
            <Button type="submit" className="flex items-center gap-2">
              <Send size={16} />
              Post Comment
            </Button>
          </form>
        )}

        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="border rounded-lg p-4 bg-gray-50">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3">
                  {comment.user_id?.image_url || comment.user_id?.profile_picture ? (
                    <img
                      src={comment.user_id?.image_url || comment.user_id?.profile_picture}
                      alt={comment.user_id?.full_name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <FaReact className="text-blue-600" size={18} />
                    </div>
                  )}
                  <div>
                    <p className="font-semibold">{comment.user_id?.full_name}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(comment.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {user && (user._id === comment.user_id?.id || user.role === 'admin') && (
                  <button
                    onClick={() => {
                      setSelectedComment(comment.id);
                      setShowDeleteModal(true);
                    }}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
              <p className="text-gray-800">{comment.comment}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Comment</DialogTitle>
          </DialogHeader>
          <p className="mb-4">Are you sure you want to delete this comment?</p>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowDeleteModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => handleDeleteComment(selectedComment)}
            >
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VideoPlayer;
