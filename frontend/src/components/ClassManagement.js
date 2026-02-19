import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from './ui/dialog';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';

const ClassManagement = () => {
  const [classes, setClasses] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    type: 'Hatha',
    level: 'Beginner',
    duration: 60,
    mode: 'Offline',
    instructor_id: '',
    capacity: 20,
    schedule: '',
    description: ''
  });
  const [thumbnailFile, setThumbnailFile] = useState(null);

  useEffect(() => {
    fetchClasses();
    fetchInstructors();
  }, []);

  const fetchClasses = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get('/admin/classes');
      setClasses(res.data);
    } catch (error) {
      console.error('Error fetching classes:', error);
      toast.error('Failed to load classes');
    } finally {
      setIsLoading(false);
    }
  };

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
      [name]: name === 'duration' || name === 'capacity'
        ? parseFloat(value) || 0 
        : value
    }));
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files?.[0];
    setThumbnailFile(file || null);
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    setFormData({
      name: '',
      type: 'Hatha',
      level: 'Beginner',
      duration: 60,
      mode: 'Offline',
      instructor_id: '',
      capacity: 20,
      schedule: '',
      description: ''
    });
    setEditingClass(null);
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.instructor_id) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      if (thumbnailFile) {
        const fd = new FormData();
        Object.keys(formData).forEach(k => fd.append(k, formData[k]));
        fd.append('thumbnail', thumbnailFile);

        if (editingClass) {
          await axios.put(`/admin/classes/${editingClass.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
          toast.success('Class updated successfully');
        } else {
          await axios.post('/admin/classes', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
          toast.success('Class created successfully');
        }
      } else {
        if (editingClass) {
          await axios.put(`/admin/classes/${editingClass.id}`, formData);
          toast.success('Class updated successfully');
        } else {
          await axios.post('/admin/classes', formData);
          toast.success('Class created successfully');
        }
      }
      setIsOpen(false);
      handleReset();
      fetchClasses();
    } catch (error) {
      console.error('Error saving class:', error);
      toast.error(error.response?.data?.detail || 'Failed to save class');
    }
  };

  const handleEdit = (yoga_class) => {
    setEditingClass(yoga_class);
    setFormData({
      name: yoga_class.name,
      type: yoga_class.type,
      level: yoga_class.level,
      duration: yoga_class.duration,
      mode: yoga_class.mode,
      instructor_id: yoga_class.instructor_id?.id || yoga_class.instructor_id,
      capacity: yoga_class.capacity,
      schedule: yoga_class.schedule || '',
      description: yoga_class.description || ''
    });
    setIsOpen(true);
  };

  const handleDelete = async (classId) => {
    if (!window.confirm('Are you sure you want to delete this class?')) return;

    try {
      await axios.delete(`/admin/classes/${classId}`);
      toast.success('Class deleted successfully');
      fetchClasses();
    } catch (error) {
      console.error('Error deleting class:', error);
      toast.error('Failed to delete class');
    }
  };

  const filteredClasses = classes.filter(yoga_class =>
    yoga_class.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    yoga_class.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Manage Yoga Classes</CardTitle>
          <CardDescription>Create, edit, and manage all yoga classes</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 items-center">
            <Input
              placeholder="Search classes by name or type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <Dialog open={isOpen} onOpenChange={(open) => {
              setIsOpen(open);
              if (!open) handleReset();
            }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  New Class
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingClass ? 'Edit Class' : 'Create New Class'}
                  </DialogTitle>
                  <DialogDescription>
                    {editingClass ? 'Update class details' : 'Add a new yoga class to your studio'}
                  </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-2 gap-4 max-h-96 overflow-y-auto pr-4">
                  <div>
                    <Label htmlFor="name">Class Name *</Label>
                    <Input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="e.g., Morning Hatha"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="type">Class Type</Label>
                    <Select value={formData.type} onValueChange={(value) => handleSelectChange('type', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Hatha">Hatha</SelectItem>
                        <SelectItem value="Vinyasa">Vinyasa</SelectItem>
                        <SelectItem value="Ashtanga">Ashtanga</SelectItem>
                        <SelectItem value="Yin">Yin</SelectItem>
                        <SelectItem value="Restorative">Restorative</SelectItem>
                        <SelectItem value="Power">Power</SelectItem>
                        <SelectItem value="Kundalini">Kundalini</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="level">Level</Label>
                    <Select value={formData.level} onValueChange={(value) => handleSelectChange('level', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Beginner">Beginner</SelectItem>
                        <SelectItem value="Intermediate">Intermediate</SelectItem>
                        <SelectItem value="Advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="mode">Mode</Label>
                    <Select value={formData.mode} onValueChange={(value) => handleSelectChange('mode', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Online">Online</SelectItem>
                        <SelectItem value="Offline">Offline</SelectItem>
                        <SelectItem value="Hybrid">Hybrid</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="duration">Duration (minutes) *</Label>
                    <Input
                      id="duration"
                      name="duration"
                      type="number"
                      value={formData.duration || ''}
                      onChange={handleInputChange}
                      min="15"
                      max="180"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="capacity">Capacity *</Label>
                    <Input
                      id="capacity"
                      name="capacity"
                      type="number"
                      value={formData.capacity || ''}
                      onChange={handleInputChange}
                      min="1"
                      max="100"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="instructor">Instructor *</Label>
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

                  <div className="col-span-2">
                    <Label htmlFor="schedule">Schedule</Label>
                    <Input
                      id="schedule"
                      name="schedule"
                      value={formData.schedule}
                      onChange={handleInputChange}
                      placeholder="e.g., Mon & Wed, 6:00 PM - 7:00 PM"
                    />
                  </div>

                  <div className="col-span-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Class description and details"
                      rows={3}
                    />
                  </div>
                  <div className="col-span-2">
                    <Label htmlFor="thumbnail">Thumbnail (optional)</Label>
                    <Input id="thumbnail" type="file" accept="image/*" onChange={handleThumbnailChange} />
                  </div>
                </div>

                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                  <Button onClick={handleSave}>{editingClass ? 'Update' : 'Create'}</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {isLoading ? (
            <div className="text-center py-8">
              <p className="text-gray-500">Loading classes...</p>
            </div>
          ) : classes.length === 0 ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                No classes yet. Create your first class to get started.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-3">
              {filteredClasses.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No classes match your search</p>
              ) : (
                filteredClasses.map(yoga_class => (
                  <div key={yoga_class.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{yoga_class.name}</h3>
                        <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">{yoga_class.type}</span>
                        <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">{yoga_class.level}</span>
                      </div>
                      <p className="text-sm text-gray-600">
                        {yoga_class.duration} min • Cap: {yoga_class.capacity} • {yoga_class.mode}
                      </p>
                      <p className="text-sm text-gray-600">Instructor: {yoga_class.instructor_name}</p>
                      {yoga_class.schedule && <p className="text-xs text-gray-500 mt-1">{yoga_class.schedule}</p>}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(yoga_class)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(yoga_class.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ClassManagement;
