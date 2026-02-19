import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from './ui/dialog';
import { Alert, AlertDescription } from './ui/alert';
import DietPlanCreator from './DietPlanCreator';
import { toast } from 'sonner';
import { Download, Trash2, User, Mail, Users, AlertCircle } from 'lucide-react';

const InstructorDietManagement = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentDetails, setStudentDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpenDetails, setIsOpenDetails] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, [user]);

  const fetchStudents = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get('/instructor/diet/students');
      setStudents(res.data);
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Failed to load students');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenStudentProfile = async (student) => {
    try {
      const res = await axios.get(`/instructor/diet/student/${student.id}`);
      setStudentDetails(res.data);
      setSelectedStudent(student);
      setIsOpenDetails(true);
    } catch (error) {
      console.error('Error fetching student details:', error);
      toast.error('Failed to load student details');
    }
  };

  const handleDeletePlan = async (planId) => {
    if (!window.confirm('Are you sure you want to delete this diet plan?')) return;

    try {
      await axios.delete(`/instructor/diet/plan/${planId}`);
      toast.success('Diet plan deleted successfully');
      if (studentDetails) {
        setStudentDetails(prev => ({
          ...prev,
          current_plan: null
        }));
      }
    } catch (error) {
      console.error('Error deleting diet plan:', error);
      toast.error('Failed to delete diet plan');
    }
  };

  const handleDownloadPDF = async (planId) => {
    try {
      const response = await axios.get(
        `/instructor/diet/plan/${planId}/pdf`,
        { responseType: 'blob' }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        `diet_plan_${selectedStudent.full_name.replace(/\s+/g, '_')}.pdf`
      );
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      toast.success('PDF downloaded successfully');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast.error('Failed to download PDF');
    }
  };

  const filteredStudents = students.filter(student =>
    student.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Manage Student Diets</CardTitle>
          <CardDescription>View students, their health profiles, and create personalized diet plans</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search */}
          <div>
            <Input
              placeholder="Search students by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Students List */}
          {isLoading ? (
            <div className="flex justify-center py-8">
              <p className="text-gray-500">Loading students...</p>
            </div>
          ) : students.length === 0 ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                No students found. Students will appear here once they enroll in your classes.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-2">
              {filteredStudents.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No students match your search</p>
              ) : (
                filteredStudents.map(student => (
                  <div
                    key={student.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                  >
                    <div className="flex-1">
                      <p className="font-medium">{student.full_name}</p>
                      <p className="text-sm text-gray-600">{student.email}</p>
                      <div className="flex items-center gap-2 mt-1">
                        {student.has_diet_profile ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            ✓ Profile Complete
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            ⚠ Missing Profile
                          </span>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenStudentProfile(student)}
                    >
                      <User className="w-4 h-4 mr-2" />
                      View Profile
                    </Button>
                  </div>
                ))
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Student Profile Dialog */}
      <Dialog open={isOpenDetails} onOpenChange={setIsOpenDetails}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Student Profile & Diet Plan</DialogTitle>
            <DialogDescription>
              View student health profile and manage their diet plan
            </DialogDescription>
          </DialogHeader>

          {studentDetails && (
            <div className="space-y-6">
              {/* Student Info */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Student Information</h3>
                <div className="space-y-1 text-sm">
                  <p><span className="font-medium">Name:</span> {studentDetails.student.full_name}</p>
                  <p><span className="font-medium">Email:</span> {studentDetails.student.email}</p>
                  {studentDetails.student.phone && (
                    <p><span className="font-medium">Phone:</span> {studentDetails.student.phone}</p>
                  )}
                </div>
              </div>

              {/* Diet Profile */}
              {studentDetails.diet_profile ? (
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <h3 className="font-semibold mb-3">Health Profile</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-gray-600">Age</p>
                      <p className="font-medium">{studentDetails.diet_profile.age || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Weight</p>
                      <p className="font-medium">{studentDetails.diet_profile.weight || 'N/A'} kg</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Height</p>
                      <p className="font-medium">{studentDetails.diet_profile.height || 'N/A'} cm</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Goal</p>
                      <p className="font-medium">{studentDetails.diet_profile.goal || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Diet Type</p>
                      <p className="font-medium">{studentDetails.diet_profile.veg_non_veg || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Allergies</p>
                      <p className="font-medium">{studentDetails.diet_profile.allergies || 'None'}</p>
                    </div>
                    {studentDetails.diet_profile.dietary_restrictions && (
                      <div className="col-span-2">
                        <p className="text-gray-600">Dietary Restrictions</p>
                        <p className="font-medium">{studentDetails.diet_profile.dietary_restrictions}</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Student hasn't completed their diet profile yet. Ask them to fill it out first.
                  </AlertDescription>
                </Alert>
              )}

              {/* Current Diet Plan */}
              {studentDetails.current_plan ? (
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                  <h3 className="font-semibold mb-3">Current Diet Plan</h3>
                  <p className="text-lg font-semibold text-purple-900">{studentDetails.current_plan.title}</p>
                  {studentDetails.current_plan.description && (
                    <p className="text-sm text-gray-700 mt-1">{studentDetails.current_plan.description}</p>
                  )}
                  
                  <div className="flex gap-2 mt-4">
                    <DietPlanCreator
                      studentId={studentDetails.student.id}
                      studentName={studentDetails.student.full_name}
                      existingPlan={studentDetails.current_plan}
                      onSuccess={() => {
                        toast.success('Diet plan updated!');
                        handleOpenStudentProfile(selectedStudent);
                      }}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownloadPDF(studentDetails.current_plan.id)}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download PDF
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeletePlan(studentDetails.current_plan.id)}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <p className="text-gray-700 mb-4">No diet plan created yet for this student.</p>
                  <DietPlanCreator
                    studentId={studentDetails.student.id}
                    studentName={studentDetails.student.full_name}
                    onSuccess={() => {
                      toast.success('Diet plan created!');
                      handleOpenStudentProfile(selectedStudent);
                    }}
                  />
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default InstructorDietManagement;
