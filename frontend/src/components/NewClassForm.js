import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';

const NewClassForm = ({ onClassCreated }) => {
  const [loading, setLoading] = useState(false);
  const [instructors, setInstructors] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    type: 'Hatha',
    level: 'Beginner',
    duration: 60,
    mode: 'Offline',
    instructor_id: '',
    capacity: 20,
    description: ''
  });
  const [thumbnailFile, setThumbnailFile] = useState(null);

  const yogaTypes = ['Hatha', 'Vinyasa', 'Ashtanga', 'Yin', 'Restorative', 'Power', 'Kundalini', 'Other'];
  const difficultyLevels = ['Beginner', 'Intermediate', 'Advanced'];
  const modes = ['Online', 'Offline', 'Hybrid'];

  useEffect(() => {
    fetchInstructors();
  }, []);

  const fetchInstructors = async () => {
    try {
      const res = await axios.get('/instructors');
      setInstructors(res.data);
    } catch (error) {
      console.error('Error fetching instructors:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: (name === 'duration' || name === 'capacity') ? parseInt(value) || 0 : value
    }));
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files?.[0];
    setThumbnailFile(file || null);
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.instructor_id) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      let response;
      if (thumbnailFile) {
        const fd = new FormData();
        Object.keys(formData).forEach(k => fd.append(k, formData[k]));
        fd.append('thumbnail', thumbnailFile);
        response = await axios.post('/admin/classes', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        response = await axios.post('/admin/classes', formData);
      }
      
      toast.success('Class created successfully');
      if (onClassCreated) {
        onClassCreated(response.data);
      }
      
      // Reset form
      setFormData({
        name: '',
        type: 'Hatha',
        level: 'Beginner',
        duration: 60,
        mode: 'Offline',
        instructor_id: '',
        capacity: 20,
        description: ''
      });
      setThumbnailFile(null);
    } catch (error) {
      console.error('Error creating class:', error);
      toast.error(error.response?.data?.detail || 'Failed to create class');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-soft" data-testid="new-class-form">
      <h2 className="text-2xl font-heading text-foreground mb-6 flex items-center gap-2">
        <Plus size={24} />
        Create New Class
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Class Name */}
        <div>
          <Label htmlFor="name">Class Name *</Label>
          <Input
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="e.g., Morning Yoga Flow"
            required
          />
        </div>

        {/* Type */}
        <div>
          <Label htmlFor="type">Yoga Type *</Label>
          <Select value={formData.type} onValueChange={(value) => handleSelectChange('type', value)}>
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

        {/* Level */}
        <div>
          <Label htmlFor="level">Level *</Label>
          <Select value={formData.level} onValueChange={(value) => handleSelectChange('level', value)}>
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

        {/* Duration */}
        <div>
          <Label htmlFor="duration">Duration (minutes) *</Label>
          <Input
            id="duration"
            name="duration"
            type="number"
            value={formData.duration}
            onChange={handleInputChange}
            min="15"
            max="180"
            required
          />
        </div>

        {/* Mode */}
        <div>
          <Label htmlFor="mode">Mode *</Label>
          <Select value={formData.mode} onValueChange={(value) => handleSelectChange('mode', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {modes.map(mode => (
                <SelectItem key={mode} value={mode}>
                  {mode}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Capacity */}
        <div>
          <Label htmlFor="capacity">Capacity *</Label>
          <Input
            id="capacity"
            name="capacity"
            type="number"
            value={formData.capacity}
            onChange={handleInputChange}
            min="1"
            max="100"
            required
          />
        </div>

        {/* Instructor */}
        <div>
          <Label htmlFor="instructor_id">Instructor *</Label>
          <Select value={formData.instructor_id} onValueChange={(value) => handleSelectChange('instructor_id', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select instructor" />
            </SelectTrigger>
            <SelectContent>
              {instructors.map(instructor => (
                <SelectItem key={instructor.id} value={instructor.id}>
                  {instructor.full_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Description */}
        <div>
          <Label htmlFor="description">Description</Label>
          <Input
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Brief description of the class"
          />
        </div>

        {/* Thumbnail */}
        <div>
          <Label htmlFor="thumbnail">Thumbnail (optional)</Label>
          <Input id="thumbnail" type="file" accept="image/*" onChange={handleThumbnailChange} />
        </div>

        {/* Submit Button */}
        <Button 
          type="submit" 
          className="w-full rounded-full"
          disabled={loading}
        >
          {loading ? 'Creating...' : 'Create Class'}
        </Button>
      </form>
    </div>
  );
};

export default NewClassForm;
