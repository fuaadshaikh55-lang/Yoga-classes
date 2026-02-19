import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { toast } from 'sonner';
import { Download, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DietPlanView = () => {
  const { user } = useAuth();
  const [dietPlan, setDietPlan] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSubscription, setHasSubscription] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    checkSubscriptionAndFetch();
  }, [user]);

  const checkSubscriptionAndFetch = async () => {
    try {
      const sub = await axios.get('/payments/user/active');
      if (sub.data && sub.data.subscription) {
        setHasSubscription(true);
        fetchDietPlan();
      } else {
        setHasSubscription(false);
      }
    } catch (error) {
      setHasSubscription(false);
    }
  };

  const fetchDietPlan = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get('/student/diet-plan');
      if (res.data) {
        setDietPlan(res.data);
      }
    } catch (error) {
      console.error('Error fetching diet plan:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get('/student/diet-plan/pdf', { responseType: 'blob' });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      const fileName = `${(dietPlan.title || 'diet_plan').replace(/\s+/g, '_')}.pdf`;
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Download started');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast.error('Error downloading PDF');
    } finally {
      setIsLoading(false);
    }
  };

  if (!hasSubscription) {
    return (
      <Card className="bg-gray-50 border-border">
        <CardHeader>
          <CardTitle>Diet Plan (Premium)</CardTitle>
          <CardDescription>Available to premium members only</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-foreground-muted mb-4">Upgrade to a premium subscription to receive personalized diet plans from your instructor.</p>
          <div className="flex gap-2">
            <Button onClick={() => navigate('/subscription')}>Upgrade</Button>
          </div>
        </CardContent>
      </Card>
    );
  }
  // If user is premium but instructor hasn't created a plan yet
  if (!dietPlan) {
    return (
      <Card className="bg-yellow-50 border-yellow-200">
        <CardHeader>
          <CardTitle className="text-yellow-900">Diet Plan</CardTitle>
          <CardDescription>No diet plan yet</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-yellow-800">
            Your instructor will create a personalized diet plan once you complete your diet profile.
            Make sure to fill out your health details first!
          </p>
        </CardContent>
      </Card>
    );
  }
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>{dietPlan.title}</CardTitle>
              <CardDescription>
                Created by {dietPlan.instructor_id?.full_name || 'Your Instructor'}
              </CardDescription>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleDownloadPDF}
            >
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {dietPlan.description && (
            <div>
              <h4 className="font-semibold mb-2">Description</h4>
              <p className="text-gray-700">{dietPlan.description}</p>
            </div>
          )}

          {/* Daily Calories */}
          {dietPlan.daily_calories && (
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-900 mb-2">Daily Calorie Target</h4>
              <p className="text-2xl font-bold text-blue-700">{dietPlan.daily_calories} kcal</p>
            </div>
          )}

          {/* Macronutrients */}
          {dietPlan.macronutrients && (
            <div>
              <h4 className="font-semibold mb-3">Macronutrients</h4>
              <div className="grid grid-cols-3 gap-3">
                {dietPlan.macronutrients.protein && (
                  <div className="bg-red-50 p-3 rounded-lg">
                    <p className="text-xs text-red-600 font-medium">PROTEIN</p>
                    <p className="text-lg font-bold text-red-700">{dietPlan.macronutrients.protein}g</p>
                  </div>
                )}
                {dietPlan.macronutrients.carbs && (
                  <div className="bg-green-50 p-3 rounded-lg">
                    <p className="text-xs text-green-600 font-medium">CARBS</p>
                    <p className="text-lg font-bold text-green-700">{dietPlan.macronutrients.carbs}g</p>
                  </div>
                )}
                {dietPlan.macronutrients.fats && (
                  <div className="bg-yellow-50 p-3 rounded-lg">
                    <p className="text-xs text-yellow-600 font-medium">FATS</p>
                    <p className="text-lg font-bold text-yellow-700">{dietPlan.macronutrients.fats}g</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Meal Plan */}
          {dietPlan.meal_plan && dietPlan.meal_plan.length > 0 && (
            <div>
              <h4 className="font-semibold mb-4">Weekly Meal Plan</h4>
              <div className="space-y-4">
                {dietPlan.meal_plan.map((day, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <h5 className="font-semibold text-lg mb-3">{day.day || `Day ${index + 1}`}</h5>
                    <div className="space-y-2 text-sm">
                      {day.breakfast && (
                        <div>
                          <span className="font-medium text-blue-600">Breakfast:</span>
                          <p className="text-gray-700 ml-2">{day.breakfast}</p>
                        </div>
                      )}
                      {day.lunch && (
                        <div>
                          <span className="font-medium text-blue-600">Lunch:</span>
                          <p className="text-gray-700 ml-2">{day.lunch}</p>
                        </div>
                      )}
                      {day.snack && (
                        <div>
                          <span className="font-medium text-blue-600">Snack:</span>
                          <p className="text-gray-700 ml-2">{day.snack}</p>
                        </div>
                      )}
                      {day.dinner && (
                        <div>
                          <span className="font-medium text-blue-600">Dinner:</span>
                          <p className="text-gray-700 ml-2">{day.dinner}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {dietPlan.notes && (
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <h4 className="font-semibold text-purple-900 mb-2">Important Notes</h4>
              <p className="text-purple-800">{dietPlan.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DietPlanView;
