import React, { useState } from 'react';
import axios from 'axios';
import { Upload, X, FileVideo } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Label } from './ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { toast } from 'sonner';

const VideoUpload = ({ isOpen, onClose, onVideoUploaded, classes = [] }) => {
  const [loading, setLoading] = useState(false);
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration: '',
    class_id: '',
    difficulty_level: 'Beginner',
    yoga_type: 'Other',
    is_premium: true
  });

  const yogaTypes = ['Hatha', 'Vinyasa', 'Ashtanga', 'Yin', 'Restorative', 'Power', 'Kundalini', 'Other'];
  const difficultyLevels = ['Beginner', 'Intermediate', 'Advanced'];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleVideoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('video/')) {
        toast.error('Please select a valid video file');
        return;
      }
      if (file.size > 500 * 1024 * 1024) { // 500MB limit
        toast.error('Video file must be less than 500MB');
        return;
      }
      setVideoFile(file);
      toast.success(`Video selected: ${file.name}`);
    }
  };

  const handleThumbnailFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file');
        return;
      }
      setThumbnailFile(file);
      toast.success(`Thumbnail selected: ${file.name}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.title.trim()) {
      toast.error('Video title is required');
      return;
    }
    if (!videoFile) {
      toast.error('Please select a video file');
      return;
    }
    if (!formData.duration || parseInt(formData.duration) <= 0) {
      toast.error('Duration must be greater than 0');
      return;
    }

    try {
      setLoading(true);
      const uploadFormData = new FormData();
      uploadFormData.append('title', formData.title);
      uploadFormData.append('description', formData.description);
      uploadFormData.append('duration', parseInt(formData.duration));
      uploadFormData.append('class_id', formData.class_id);
      uploadFormData.append('difficulty_level', formData.difficulty_level);
      uploadFormData.append('yoga_type', formData.yoga_type);
      uploadFormData.append('is_premium', formData.is_premium);
      uploadFormData.append('video', videoFile);
      if (thumbnailFile) {
        uploadFormData.append('thumbnail', thumbnailFile);
      }

      const response = await axios.post('/videos', uploadFormData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success('Video uploaded successfully');
      if (onVideoUploaded) {
        onVideoUploaded(response.data);
      }
      onClose();
      // Reset form
      setFormData({
        title: '',
        description: '',
        duration: '',
        class_id: '',
        difficulty_level: 'Beginner',
        yoga_type: 'Other',
        is_premium: true
      });
      setVideoFile(null);
      setThumbnailFile(null);
    } catch (error) {
      console.error('Error uploading video:', error);
      const errorMsg = error.response?.data?.detail || 'Failed to upload video';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload size={20} />
            Upload New Video
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 max-h-96 overflow-y-auto pr-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Video Title *</Label>
            <Input
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="e.g., Morning Yoga Flow"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe your video..."
              rows={3}
            />
          </div>

          {/* Video File Upload */}
          <div className="space-y-2">
            <Label htmlFor="video_file">Video File *</Label>
            <div className="flex items-center gap-2">
              <Input
                id="video_file"
                type="file"
                accept="video/*"
                onChange={handleVideoFileChange}
                className="flex-1"
              />
            </div>
            {videoFile && (
              <div className="flex items-center gap-2 p-2 bg-green-50 rounded border border-green-200">
                <FileVideo size={16} className="text-green-600" />
                <span className="text-sm text-green-700">{videoFile.name}</span>
                <button
                  type="button"
                  onClick={() => setVideoFile(null)}
                  className="ml-auto text-green-600 hover:text-green-800"
                >
                  <X size={16} />
                </button>
              </div>
            )}
            <p className="text-xs text-gray-500">
              Supported formats: MP4, WebM, etc. (Max 500MB)
            </p>
          </div>

          {/* Thumbnail File Upload */}
          <div className="space-y-2">
            <Label htmlFor="thumbnail_file">Thumbnail (Optional)</Label>
            <Input
              id="thumbnail_file"
              type="file"
              accept="image/*"
              onChange={handleThumbnailFileChange}
            />
            {thumbnailFile && (
              <div className="flex items-center gap-2 p-2 bg-blue-50 rounded border border-blue-200">
                <FileVideo size={16} className="text-blue-600" />
                <span className="text-sm text-blue-700">{thumbnailFile.name}</span>
                <button
                  type="button"
                  onClick={() => setThumbnailFile(null)}
                  className="ml-auto text-blue-600 hover:text-blue-800"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>

          {/* Duration */}
          <div className="space-y-2">
            <Label htmlFor="duration">Duration (seconds) *</Label>
            <Input
              id="duration"
              name="duration"
              value={formData.duration}
              onChange={handleInputChange}
              placeholder="e.g., 1800 (30 minutes)"
              type="number"
              min="1"
              required
            />
            <p className="text-xs text-gray-500">
              Enter duration in seconds
            </p>
          </div>

          {/* Class Selection */}
          <div className="space-y-2">
            <Label htmlFor="class_id">Related Class (Optional)</Label>
            <Select value={formData.class_id || ''} onValueChange={(value) => handleSelectChange('class_id', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select a class" />
              </SelectTrigger>
              <SelectContent>
                {classes.map(cls => (
                  <SelectItem key={cls.id} value={cls.id}>
                    {cls.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Yoga Type */}
          <div className="space-y-2">
            <Label htmlFor="yoga_type">Yoga Type</Label>
            <Select value={formData.yoga_type} onValueChange={(value) => handleSelectChange('yoga_type', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {yogaTypes.map(type => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Difficulty Level */}
          <div className="space-y-2">
            <Label htmlFor="difficulty_level">Difficulty Level</Label>
            <Select value={formData.difficulty_level} onValueChange={(value) => handleSelectChange('difficulty_level', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {difficultyLevels.map(level => (
                  <SelectItem key={level} value={level}>
                    {level}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Premium Toggle */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_premium"
              name="is_premium"
              checked={formData.is_premium}
              onChange={handleInputChange}
              className="w-4 h-4 rounded"
            />
            <Label htmlFor="is_premium" className="cursor-pointer">
              Premium Video (Only for premium subscribers)
            </Label>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={loading}
            >
              {loading ? 'Uploading...' : 'Upload Video'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default VideoUpload;
