import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import Navigation from '../components/Navigation';
import UserDietPanel from '../components/UserDietPanel';
import DietPlanView from '../components/DietPlanView';
import { Book, Calendar, Star, TrendingUp } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [classes, setClasses] = useState([]);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [feedback, setFeedback] = useState({ rating: 5, comment: '', instructor_id: '' });
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [dashRes, enrollRes, attendRes, classesRes] = await Promise.all([
        axios.get('/student/dashboard'),
        axios.get('/student/enrollments'),
        axios.get('/student/attendance'),
        axios.get('/classes')
      ]);
      setDashboard(dashRes.data);
      setEnrollments(enrollRes.data);
      setAttendance(attendRes.data);
      setClasses(classesRes.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    }
  };

  const handleEnroll = async (classId) => {
    try {
      // Check active subscription first
      const subRes = await axios.get('/payments/user/active');
      if (!subRes.data || !subRes.data.subscription) {
        toast.error('You need an active subscription to enroll.');
        navigate('/subscription');
        return;
      }

      await axios.post('/student/enroll', { class_id: classId });
      toast.success('Enrolled successfully!');
      fetchDashboardData();
      setShowEnrollModal(false);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Enrollment failed');
    }
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/student/feedback', {
        class_id: selectedClass.id,
        instructor_id: feedback.instructor_id,
        rating: feedback.rating,
        comment: feedback.comment
      });
      toast.success('Feedback submitted!');
      setShowFeedbackModal(false);
      setFeedback({ rating: 5, comment: '', instructor_id: '' });
    } catch (error) {
      toast.error('Failed to submit feedback');
    }
  };

  return (
    <div className="min-h-screen bg-background" data-testid="student-dashboard">
      <Navigation />
      
      <div className="pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="mb-8">
            <h1 className="text-4xl font-heading text-foreground mb-2" data-testid="dashboard-title">Welcome back, {user?.full_name}!</h1>
            <p className="text-foreground-muted">Track your progress and manage your yoga journey</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-2xl shadow-soft" data-testid="enrollments-stat">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-foreground-muted text-sm mb-1">Active Enrollments</p>
                  <p className="text-3xl font-heading text-foreground">{dashboard?.total_enrollments || 0}</p>
                </div>
                <Book className="w-12 h-12 text-primary opacity-20" />
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-2xl shadow-soft" data-testid="attendance-stat">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-foreground-muted text-sm mb-1">Total Attendance</p>
                  <p className="text-3xl font-heading text-foreground">{attendance.length}</p>
                </div>
                <Calendar className="w-12 h-12 text-primary opacity-20" />
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-2xl shadow-soft">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-foreground-muted text-sm mb-1">Attendance Rate</p>
                  <p className="text-3xl font-heading text-foreground">
                    {attendance.length > 0 ? Math.round((attendance.filter(a => a.status === 'present').length / attendance.length) * 100) : 0}%
                  </p>
                </div>
                <TrendingUp className="w-12 h-12 text-primary opacity-20" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* My Classes */}
            <div className="bg-white p-6 rounded-2xl shadow-soft" data-testid="my-classes-section">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-heading text-foreground">My Classes</h2>
                <Button onClick={() => setShowEnrollModal(true)} size="sm" data-testid="enroll-new-class-button">
                  Enroll New
                </Button>
              </div>
              
              <div className="space-y-3">
                {enrollments.length === 0 ? (
                  <p className="text-foreground-muted text-center py-8">No enrollments yet. Enroll in a class to get started!</p>
                ) : (
                  enrollments.map((enrollment) => (
                    <div key={enrollment.id} className="p-4 bg-background-alt rounded-lg" data-testid={`enrollment-${enrollment.id}`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-foreground">{enrollment.class_name}</h3>
                          <p className="text-sm text-foreground-muted">Enrolled: {new Date(enrollment.enrollment_date).toLocaleDateString()}</p>
                        </div>
                        <span className="text-xs px-3 py-1 bg-primary/10 text-primary rounded-full">{enrollment.status}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Recent Attendance */}
            <div className="bg-white p-6 rounded-2xl shadow-soft" data-testid="attendance-section">
              <h2 className="text-2xl font-heading text-foreground mb-6">Recent Attendance</h2>
              
              <div className="space-y-3">
                {attendance.length === 0 ? (
                  <p className="text-foreground-muted text-center py-8">No attendance records yet.</p>
                ) : (
                  attendance.slice(0, 5).map((record) => (
                    <div key={record.id} className="p-4 bg-background-alt rounded-lg" data-testid={`attendance-${record.id}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-foreground">
                            {record.class_id?.name || 'Unknown Class'}
                          </p>
                          <p className="text-xs text-foreground-muted">{new Date(record.date).toLocaleDateString()}</p>
                          {record.instructor_remarks && (
                            <p className="text-xs text-foreground-muted mt-1 italic">{record.instructor_remarks}</p>
                          )}
                        </div>
                        <span className={`text-xs px-3 py-1 rounded-full whitespace-nowrap ml-2 ${
                          record.status === 'present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {record.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Diet Management Section */}
          <div className="mt-8 grid grid-cols-1 gap-8">
            <div className="bg-white p-6 rounded-2xl shadow-soft">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-heading text-foreground">Nutrition & Diet</h2>
                <UserDietPanel />
              </div>
              <DietPlanView />
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-8 bg-primary text-white p-8 rounded-2xl">
            <h2 className="text-2xl font-heading mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button onClick={() => navigate('/classes')} variant="secondary" className="w-full" data-testid="browse-classes-button">
                Browse All Classes
              </Button>
              <Button onClick={() => navigate('/classes')} variant="secondary" className="w-full">
                View Schedule
              </Button>
              <Button onClick={() => navigate('/pricing')} variant="secondary" className="w-full">
                Upgrade Plan
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Enroll Modal */}
      <Dialog open={showEnrollModal} onOpenChange={setShowEnrollModal}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" data-testid="enroll-modal">
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl">Enroll in a Class</DialogTitle>
            <DialogDescription>
              Browse available yoga classes and enroll in the ones that interest you
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {classes.map((classItem) => {
              const isEnrolled = enrollments.some(e => e.class_id === classItem.id && e.status === 'active');
              return (
                <div key={classItem.id} className="p-4 border border-border rounded-lg" data-testid={`available-class-${classItem.id}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-foreground">{classItem.name}</h3>
                      <p className="text-sm text-foreground-muted">{classItem.type} • {classItem.level}</p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleEnroll(classItem.id)}
                      disabled={isEnrolled}
                      data-testid={`enroll-button-${classItem.id}`}
                    >
                      {isEnrolled ? 'Enrolled' : 'Enroll'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StudentDashboard;