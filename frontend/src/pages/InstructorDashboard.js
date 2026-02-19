import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import Navigation from '../components/Navigation';
import InstructorDietManagement from '../components/InstructorDietManagement';
import VideoUpload from '../components/VideoUpload';
import { BookOpen, Users, Calendar, Play, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';

const InstructorDashboard = () => {
  const { user } = useAuth();
  const { updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [profileData, setProfileData] = useState({ full_name: user?.full_name || '', phone: user?.phone || '' });
  const [imageFile, setImageFile] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [students, setStudents] = useState([]);
  const [showStudentsModal, setShowStudentsModal] = useState(false);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [showVideoUploadModal, setShowVideoUploadModal] = useState(false);
  const [videos, setVideos] = useState([]);
  const [activeTab, setActiveTab] = useState('classes');
  const [attendanceData, setAttendanceData] = useState({
    student_id: '',
    date: new Date().toISOString().split('T')[0],
    status: 'present',
    instructor_remarks: ''
  });
  const [videoToDelete, setVideoToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    fetchDashboard();
    fetchVideos();
    setProfileData({ full_name: user?.full_name || '', phone: user?.phone || '' });
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await axios.get('/instructor/dashboard');
      setDashboard(response.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    }
  };

  const fetchVideos = async () => {
    try {
      const response = await axios.get('/videos?instructor_id=' + user?._id);
      setVideos(response.data);
    } catch (error) {
      console.error('Error fetching videos:', error);
    }
  };

  const fetchStudents = async (classId) => {
    try {
      const response = await axios.get(`/instructor/students/${classId}`);
      setStudents(response.data);
      setSelectedClass(dashboard.classes.find(c => c.id === classId));
      setShowStudentsModal(true);
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Failed to load students');
    }
  };

  const [enrollEmail, setEnrollEmail] = useState('');

  const handleEnrollStudentByEmail = async (e) => {
    e.preventDefault();
    if (!selectedClass) return toast.error('No class selected');
    if (!selectedClass.id) return toast.error('Invalid class ID');
    if (!enrollEmail.trim()) return toast.error('Enter student email');
    try {
      const response = await axios.post(`/instructor/students/${selectedClass.id}`, { email: enrollEmail.trim().toLowerCase() });
      setStudents(prev => [{ id: response.data.id, full_name: response.data.full_name, email: response.data.email }, ...prev]);
      setEnrollEmail('');
      toast.success('Student enrolled successfully');
    } catch (err) {
      console.error('Enroll student error:', err);
      toast.error(err.response?.data?.detail || 'Failed to enroll student');
    }
  };

  const handleRemoveStudent = async (studentId) => {
    if (!selectedClass || !selectedClass.id) {
      toast.error('Invalid class selected');
      return;
    }
    try {
      await axios.delete(`/instructor/students/${selectedClass.id}/${studentId}`);
      toast.success('Student removed from class');
      setStudents(students.filter(s => s.id !== studentId));
    } catch (error) {
      console.error('Error removing student:', error);
      toast.error(error.response?.data?.detail || 'Failed to remove student');
    }
  };

  const handleMarkAttendanceClick = async (classItem) => {
    try {
      const response = await axios.get(`/instructor/students/${classItem.id}`);
      setStudents(response.data);
      setSelectedClass(classItem);
      setShowAttendanceModal(true);
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Failed to load students for attendance');
    }
  };

  const handleMarkAttendance = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/instructor/attendance', {
        ...attendanceData,
        class_id: selectedClass.id
      });
      toast.success('Attendance marked successfully!');
      setShowAttendanceModal(false);
      setAttendanceData({
        student_id: '',
        date: new Date().toISOString().split('T')[0],
        status: 'present',
        instructor_remarks: ''
      });
    } catch (error) {
      toast.error('Failed to mark attendance');
    }
  };

  const handleDeleteVideo = async (videoId) => {
    try {
      await axios.delete(`/videos/${videoId}`);
      toast.success('Video deleted successfully');
      setVideos(videos.filter(v => v.id !== videoId));
      setShowDeleteModal(false);
      setVideoToDelete(null);
    } catch (error) {
      console.error('Error deleting video:', error);
      toast.error('Failed to delete video');
    }
  };

  const handleVideoUploaded = (newVideo) => {
    setVideos([newVideo, ...videos]);
    fetchVideos();
  };

  return (
    <div className="min-h-screen bg-background" data-testid="instructor-dashboard">
      <Navigation />
      
      <div className="pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-heading text-foreground mb-2" data-testid="dashboard-title">Instructor Dashboard</h1>
                <p className="text-foreground-muted">Welcome back, {user?.full_name}</p>
              </div>
              <div className="flex items-center gap-4">
                <img src={user?.image_url || 'https://via.placeholder.com/96'} alt="avatar" className="w-24 h-24 rounded-full object-cover" />
                <div>
                  <Button onClick={() => setEditing(true)} size="sm">Edit Profile</Button>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-2xl shadow-soft" data-testid="classes-stat">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-foreground-muted text-sm mb-1">My Classes</p>
                  <p className="text-3xl font-heading text-foreground">{dashboard?.total_classes || 0}</p>
                </div>
                <BookOpen className="w-12 h-12 text-primary opacity-20" />
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-2xl shadow-soft" data-testid="students-stat">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-foreground-muted text-sm mb-1">Total Students</p>
                  <p className="text-3xl font-heading text-foreground">{dashboard?.total_students || 0}</p>
                </div>
                <Users className="w-12 h-12 text-primary opacity-20" />
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-2xl shadow-soft">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-foreground-muted text-sm mb-1">This Week</p>
                  <p className="text-3xl font-heading text-foreground">{dashboard?.classes?.length || 0}</p>
                </div>
                <Calendar className="w-12 h-12 text-primary opacity-20" />
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="mb-8 flex gap-4 border-b">
            <button
              onClick={() => setActiveTab('classes')}
              className={`py-4 font-semibold border-b-2 transition-colors ${
                activeTab === 'classes'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <BookOpen className="inline mr-2" size={20} />
              My Classes
            </button>
            <button
              onClick={() => setActiveTab('videos')}
              className={`py-4 font-semibold border-b-2 transition-colors ${
                activeTab === 'videos'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Play className="inline mr-2" size={20} />
              My Videos ({videos.length})
            </button>
            <button
              onClick={() => setActiveTab('diet')}
              className={`py-4 font-semibold border-b-2 transition-colors ${
                activeTab === 'diet'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Diet Plans
            </button>
          </div>

          {/* Classes Tab */}
          {activeTab === 'classes' && (
          <div className="bg-white p-6 rounded-2xl shadow-soft" data-testid="my-classes-section">
            <h2 className="text-2xl font-heading text-foreground mb-6">My Classes</h2>
            
            <div className="space-y-4">
              {dashboard?.classes?.length === 0 || !dashboard?.classes ? (
                <p className="text-foreground-muted text-center py-8">No classes assigned yet.</p>
              ) : (
                dashboard.classes.map((classItem) => (
                  <div key={classItem.id} className="p-6 bg-background-alt rounded-lg" data-testid={`class-${classItem.id}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-xl font-heading text-foreground mb-2">{classItem.name}</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                          <div>
                            <p className="text-foreground-muted">Type</p>
                            <p className="text-foreground font-medium">{classItem.type}</p>
                          </div>
                          <div>
                            <p className="text-foreground-muted">Level</p>
                            <p className="text-foreground font-medium">{classItem.level}</p>
                          </div>
                          <div>
                            <p className="text-foreground-muted">Mode</p>
                            <p className="text-foreground font-medium">{classItem.mode}</p>
                          </div>
                          <div>
                            <p className="text-foreground-muted">Duration</p>
                            <p className="text-foreground font-medium">{classItem.duration} min</p>
                          </div>
                        </div>
                        <p className="text-sm text-foreground-muted mt-2">{classItem.schedule}</p>
                      </div>
                      <div className="flex flex-col gap-2 ml-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => fetchStudents(classItem.id)}
                          data-testid={`view-students-${classItem.id}`}
                        >
                          View Students
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleMarkAttendanceClick(classItem)}
                          data-testid={`mark-attendance-${classItem.id}`}
                        >
                          Mark Attendance
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          )}

          {/* Videos Tab */}
          {activeTab === 'videos' && (
          <div className="bg-white p-6 rounded-2xl shadow-soft">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-heading text-foreground">My Videos</h2>
              <Button onClick={() => setShowVideoUploadModal(true)} className="flex items-center gap-2">
                <Play size={18} />
                Upload New Video
              </Button>
            </div>

            {videos.length === 0 ? (
              <div className="text-center py-12">
                <Play size={48} className="mx-auto text-gray-300 mb-4" />
                <p className="text-gray-600 mb-4">No videos uploaded yet</p>
                <Button onClick={() => setShowVideoUploadModal(true)}>Upload Your First Video</Button>
              </div>
            ) : (
              <div className="grid gap-4">
                {videos.map(video => (
                  <div key={video.id} className="p-4 border rounded-lg bg-gray-50 flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{video.title}</h3>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{video.description}</p>
                      <div className="flex flex-wrap gap-2 text-xs">
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {video.yoga_type}
                        </span>
                        <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded">
                          {video.difficulty_level}
                        </span>
                        <span className="bg-gray-200 text-gray-800 px-2 py-1 rounded">
                          {Math.floor(video.duration / 60)} min
                        </span>
                        <span className="bg-gray-200 text-gray-800 px-2 py-1 rounded">
                          {video.views_count} views
                        </span>
                        {video.is_premium && (
                          <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                            Premium
                          </span>
                        )}
                      </div>
                      <div className="mt-3 text-xs text-gray-500">
                        <p>⭐ {video.average_rating.toFixed(1)} ({video.total_ratings} ratings)</p>
                        <p>Created: {new Date(video.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setVideoToDelete(video.id);
                        setShowDeleteModal(true);
                      }}
                      className="ml-4 p-2 text-red-500 hover:bg-red-50 rounded transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          )}

          {/* Diet Management Section */}
          {activeTab === 'diet' && (
          <div className="bg-white p-6 rounded-2xl shadow-soft">
            <h2 className="text-2xl font-heading text-foreground mb-6">Manage Student Diets</h2>
            <InstructorDietManagement />
          </div>
          )}
        </div>
      </div>

      {/* Students Modal */}
      {/* Edit Profile Modal */}
      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl">Edit Profile</DialogTitle>
            <DialogDescription>
              Update your personal information and profile photo
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={async (e) => {
            e.preventDefault();
            try {
              const res = await axios.put('/instructor/profile', { full_name: profileData.full_name, phone: profileData.phone });
              updateUser(res.data);
              if (imageFile) {
                const fd = new FormData();
                fd.append('image', imageFile);
                const r2 = await axios.post('/instructor/profile/photo', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
                updateUser({ ...res.data, image_url: r2.data.image_url });
              }
              toast.success('Profile updated');
              setEditing(false);
            } catch (err) {
              toast.error(err.response?.data?.detail || 'Update failed');
            }
          }}>
            <div>
              <Label>Full Name</Label>
              <Input value={profileData.full_name} onChange={(e) => setProfileData({ ...profileData, full_name: e.target.value })} required className="h-12" />
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={profileData.phone} onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })} className="h-12" />
            </div>
            <div>
              <Label>Profile Image</Label>
              <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} />
            </div>
            <div className="flex gap-2">
              <Button type="submit">Save</Button>
              <Button variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={showStudentsModal} onOpenChange={setShowStudentsModal}>
        <DialogContent className="max-w-2xl" data-testid="students-modal">
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl">{selectedClass?.name} - Students</DialogTitle>
            <DialogDescription>
              View all students enrolled in this class
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto">
            <form onSubmit={handleEnrollStudentByEmail} className="flex gap-2 items-center">
              <input
                type="email"
                placeholder="student@example.com"
                value={enrollEmail}
                onChange={(e) => setEnrollEmail(e.target.value)}
                className="flex-1 h-10 px-3 border border-border rounded"
                data-testid="enroll-email-input"
                required
              />
              <Button type="submit" size="sm">Enroll</Button>
            </form>
            {students.length === 0 ? (
              <p className="text-foreground-muted text-center py-8">No students enrolled yet.</p>
            ) : (
              students.map((student) => (
                <div key={student.id} className="p-4 border border-border rounded-lg" data-testid={`student-${student.id}`}>
                  <h3 className="font-medium text-foreground">{student.full_name}</h3>
                  <p className="text-sm text-foreground-muted">{student.email}</p>
                  {student.phone && <p className="text-sm text-foreground-muted">{student.phone}</p>}
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="destructive" onClick={() => handleRemoveStudent(student.id)}>Remove</Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Attendance Modal */}
      <Dialog open={showAttendanceModal} onOpenChange={setShowAttendanceModal}>
        <DialogContent data-testid="attendance-modal">
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl">Mark Attendance</DialogTitle>
            <DialogDescription>
              Record attendance for students in your class
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleMarkAttendance} className="space-y-4">
            <div>
              <Label>Student</Label>
              <select
                value={attendanceData.student_id}
                onChange={(e) => setAttendanceData({ ...attendanceData, student_id: e.target.value })}
                className="w-full h-12 px-4 rounded-lg border border-border"
                required
                data-testid="student-select"
              >
                <option value="">Select student...</option>
                {students && students.length > 0 ? (
                  students.map((student) => (
                    <option key={student.id} value={student.id}>{student.full_name}</option>
                  ))
                ) : (
                  <option value="" disabled>No students enrolled in this class</option>
                )}
              </select>
            </div>
            <div>
              <Label>Date</Label>
              <Input
                type="date"
                value={attendanceData.date}
                onChange={(e) => setAttendanceData({ ...attendanceData, date: e.target.value })}
                required
                className="h-12"
                data-testid="date-input"
              />
            </div>
            <div>
              <Label>Status</Label>
              <select
                value={attendanceData.status}
                onChange={(e) => setAttendanceData({ ...attendanceData, status: e.target.value })}
                className="w-full h-12 px-4 rounded-lg border border-border"
                data-testid="status-select"
              >
                <option value="present">Present</option>
                <option value="absent">Absent</option>
              </select>
            </div>
            <div>
              <Label>Remarks (Optional)</Label>
              <Textarea
                value={attendanceData.instructor_remarks}
                onChange={(e) => setAttendanceData({ ...attendanceData, instructor_remarks: e.target.value })}
                rows={3}
                data-testid="remarks-input"
              />
            </div>
            <Button type="submit" className="w-full" data-testid="submit-attendance-button">
              Submit Attendance
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Video Upload Modal */}
      <VideoUpload
        isOpen={showVideoUploadModal}
        onClose={() => setShowVideoUploadModal(false)}
        onVideoUploaded={handleVideoUploaded}
        classes={dashboard?.classes || []}
      />

      {/* Delete Video Modal */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Video</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this video? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowDeleteModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => videoToDelete && handleDeleteVideo(videoToDelete)}
            >
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default InstructorDashboard;