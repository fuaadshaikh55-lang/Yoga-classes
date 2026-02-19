import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Play, Lock, Star } from 'lucide-react';
import { FaReact } from 'react-icons/fa';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import VideoPlayer from './VideoPlayer';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

const VideoLibrary = () => {
  const { user } = useAuth();
  const [videos, setVideos] = useState([]);
  const [filteredVideos, setFilteredVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [subscription, setSubscription] = useState(null);
  
  // Filters
  const [selectedType, setSelectedType] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');
  const [selectedInstructor, setSelectedInstructor] = useState('');
  const [instructors, setInstructors] = useState([]);

  useEffect(() => {
    fetchVideos();
    fetchUserSubscription();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [videos, selectedType, selectedLevel, selectedInstructor]);

  const fetchVideos = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/videos');
      setVideos(response.data);

      // Normalize instructor ids and get unique instructors robustly
      const getInstructorId = (v) => (typeof v.instructor_id === 'string' ? v.instructor_id : v.instructor_id?.id || v.instructor_id?._id);

      const uniqueIds = [...new Set(response.data.map(v => getInstructorId(v)).filter(Boolean))];
      const uniqueInstructors = uniqueIds.map(id => {
        const first = response.data.find(v => getInstructorId(v) === id);
        const instr = first?.instructor_id;
        // If instructor object was populated, use it; otherwise build a minimal object
        if (instr && (instr.full_name || instr.id || instr._id)) {
          return instr.id ? instr : { id: instr._id || instr.id, full_name: instr.full_name };
        }
        return { id, full_name: 'Instructor' };
      }).filter(Boolean);
      setInstructors(uniqueInstructors);
    } catch (error) {
      console.error('Error fetching videos:', error);
      toast.error('Failed to load videos');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserSubscription = async () => {
    try {
      const response = await axios.get('/payments/user/active');
      setSubscription(response.data.subscription);
    } catch (error) {
      console.error('Error fetching subscription:', error);
    }
  };

  const applyFilters = () => {
    let filtered = videos;

    if (selectedType) {
      filtered = filtered.filter(v => v.yoga_type === selectedType);
    }

    if (selectedLevel) {
      filtered = filtered.filter(v => v.difficulty_level === selectedLevel);
    }

    if (selectedInstructor) {
      filtered = filtered.filter(v => {
        const iid = (typeof v.instructor_id === 'string') ? v.instructor_id : (v.instructor_id?.id || v.instructor_id?._id);
        return iid && iid.toString() === selectedInstructor.toString();
      });
    }

    setFilteredVideos(filtered);
  };

  const canWatchVideo = (video) => {
    // Non-premium videos are always watchable
    if (!video.is_premium) return true;

    // Premium videos require premium subscription
    return subscription && subscription.plan_type === 'premium';
  };

  const handleVideoClick = (video) => {
    if (!canWatchVideo(video)) {
      toast.error('This is a premium video. Please upgrade to Premium plan to watch.');
      return;
    }
    setSelectedVideo(video);
    setShowVideoModal(true);
  };

  const yogaTypes = ['Hatha', 'Vinyasa', 'Ashtanga', 'Yin', 'Restorative', 'Power', 'Kundalini'];
  const levels = ['Beginner', 'Intermediate', 'Advanced'];

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Video Library</h1>
        <p className="text-gray-600">
          {subscription?.plan_type === 'premium'
            ? '✨ Watching as Premium member - Full access to all videos'
            : subscription
              ? '📺 Watching as Regular member - Access to regular videos only'
              : '🔒 Sign in to watch videos'}
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8 p-4 bg-gray-50 rounded-lg">
        <div>
          <label className="block text-sm font-semibold mb-2">Yoga Type</label>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full border rounded-md px-3 py-2"
          >
            <option value="">All Types</option>
            {yogaTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Difficulty</label>
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="w-full border rounded-md px-3 py-2"
          >
            <option value="">All Levels</option>
            {levels.map(level => (
              <option key={level} value={level}>{level}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Instructor</label>
          <select
            value={selectedInstructor}
            onChange={(e) => setSelectedInstructor(e.target.value)}
            className="w-full border rounded-md px-3 py-2"
          >
            <option value="">All Instructors</option>
            {instructors.map(instructor => (
              <option key={instructor.id} value={instructor.id}>
                {instructor.full_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Results</label>
          <div className="text-2xl font-bold text-blue-600">
            {filteredVideos.length}
          </div>
        </div>
      </div>

      {/* Video Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-gray-200 rounded-lg h-64 animate-pulse" />
          ))}
        </div>
      ) : filteredVideos.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No videos found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredVideos.map(video => (
            <div
              key={video.id}
              className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => handleVideoClick(video)}
            >
              {/* Thumbnail */}
              <div className="relative h-40 bg-gray-800">
                {video.thumbnail_url ? (
                  <img
                    src={video.thumbnail_url}
                    alt={video.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-400 to-purple-500">
                    <Play className="text-white" size={40} />
                  </div>
                )}

                {/* Premium Badge */}
                {video.is_premium && (
                  <div className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 px-2 py-1 rounded text-xs font-semibold">
                    Premium
                  </div>
                )}

                {/* Lock Overlay if not accessible */}
                {!canWatchVideo(video) && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <Lock className="text-white" size={32} />
                  </div>
                )}

                {/* Duration */}
                <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                  {Math.floor(video.duration / 60)} min
                </div>
              </div>

              {/* Info */}
              <div className="p-4">
                <h3 className="font-semibold text-sm mb-2 line-clamp-2">
                  {video.title}
                </h3>

                {/* Instructor */}
                <div className="flex items-center gap-2 mb-3">
                  {video.instructor_id?.image_url || video.instructor_id?.profile_picture ? (
                    <img
                      src={video.instructor_id?.image_url || video.instructor_id?.profile_picture}
                      alt={video.instructor_id?.full_name}
                      className="w-6 h-6 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                      <FaReact className="text-blue-600" size={14} />
                    </div>
                  )}
                  <p className="text-xs text-gray-600 truncate">
                    {video.instructor_id?.full_name}
                  </p>
                </div>

                {/* Type & Level */}
                <div className="flex flex-wrap gap-1 mb-3">
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                    {video.yoga_type}
                  </span>
                  <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">
                    {video.difficulty_level}
                  </span>
                </div>

                {/* Rating & Views */}
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <Star size={12} className="fill-yellow-400 text-yellow-400" />
                    <span>{video.average_rating.toFixed(1)}</span>
                  </div>
                  <span>{video.views_count} views</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Video Modal */}
      <Dialog open={showVideoModal} onOpenChange={setShowVideoModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedVideo?.title}</DialogTitle>
          </DialogHeader>
          {selectedVideo && (
            <VideoPlayer videoId={selectedVideo.id} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VideoLibrary;
