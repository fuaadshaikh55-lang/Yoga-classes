import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { toast } from 'sonner';
import { Edit, Save, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const UserDietPanel = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [hasSubscription, setHasSubscription] = useState(false);
  const [dietProfile, setDietProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    age: '',
    weight: '',
    height: '',
    goal: 'Maintain',
    allergies: '',
    veg_non_veg: 'Vegetarian',
    dietary_restrictions: ''
  });

  useEffect(() => {
    fetchDietProfile();
    checkSubscription();
  }, [user]);

  const checkSubscription = async () => {
    try {
      const res = await axios.get('/payments/user/active');
      if (res.data && res.data.subscription) setHasSubscription(true);
      else setHasSubscription(false);
    } catch (error) {
      setHasSubscription(false);
    }
  };

  const fetchDietProfile = async () => {
    try {
      const res = await axios.get('/student/diet-profile');
      if (res.data) {
        setDietProfile(res.data);
        setFormData({
          age: res.data.age || '',
          weight: res.data.weight || '',
          height: res.data.height || '',
          goal: res.data.goal || 'Maintain',
          allergies: res.data.allergies || '',
          veg_non_veg: res.data.veg_non_veg || 'Vegetarian',
          dietary_restrictions: res.data.dietary_restrictions || ''
        });
      }
    } catch (error) {
      console.error('Error fetching diet profile:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await axios.post('/student/diet-profile', formData);
      toast.success('Diet profile saved successfully!');
      await fetchDietProfile();
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving diet profile:', error);
      toast.error('Failed to save diet profile');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isEditing} onOpenChange={setIsEditing}>
      <DialogTrigger asChild>
        {hasSubscription ? (
          <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
            <Edit className="w-4 h-4 mr-2" />
            {dietProfile ? 'Edit Diet Profile' : 'Add Diet Profile'}
          </Button>
        ) : (
          <Button variant="outline" size="sm" onClick={() => navigate('/subscription')}>Upgrade to Premium</Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {dietProfile ? 'Edit Diet Profile' : 'Create Diet Profile'}
          </DialogTitle>
          <DialogDescription>
            Fill in your health information to get a personalized diet plan from your instructor
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="age">Age</Label>
            <Input
              id="age"
              name="age"
              type="number"
              value={formData.age || ''}
              onChange={handleInputChange}
              placeholder="e.g., 25"
            />
          </div>

          <div>
            <Label htmlFor="weight">Weight (kg)</Label>
            <Input
              id="weight"
              name="weight"
              type="number"
              step="0.1"
              value={formData.weight || ''}
              onChange={handleInputChange}
              placeholder="e.g., 70"
            />
          </div>

          <div>
            <Label htmlFor="height">Height (cm)</Label>
            <Input
              id="height"
              name="height"
              type="number"
              value={formData.height || ''}
              onChange={handleInputChange}
              placeholder="e.g., 170"
            />
          </div>

          <div>
            <Label htmlFor="goal">Fitness Goal</Label>
            <Select value={formData.goal} onValueChange={(value) => handleSelectChange('goal', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Weight Loss">Weight Loss</SelectItem>
                <SelectItem value="Weight Gain">Weight Gain</SelectItem>
                <SelectItem value="Maintain">Maintain</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="veg_non_veg">Diet Type</Label>
            <Select value={formData.veg_non_veg} onValueChange={(value) => handleSelectChange('veg_non_veg', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Vegetarian">Vegetarian</SelectItem>
                <SelectItem value="Non-Vegetarian">Non-Vegetarian</SelectItem>
                <SelectItem value="Vegan">Vegan</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="allergies">Allergies</Label>
            <Input
              id="allergies"
              name="allergies"
              value={formData.allergies}
              onChange={handleInputChange}
              placeholder="e.g., Peanuts, Dairy"
            />
          </div>

          <div className="col-span-2">
            <Label htmlFor="dietary_restrictions">Dietary Restrictions</Label>
            <Textarea
              id="dietary_restrictions"
              name="dietary_restrictions"
              value={formData.dietary_restrictions}
              onChange={handleInputChange}
              placeholder="e.g., Gluten-free, Low sugar"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-6">
          <Button variant="outline" onClick={() => setIsEditing(false)}>
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isLoading}>
            <Save className="w-4 h-4 mr-2" />
            {isLoading ? 'Saving...' : 'Save Profile'}
          </Button>
        </div>
      </DialogContent>

      {/* Display Current Profile */}
      {dietProfile && !isEditing && (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200 mt-6">
          <h3 className="text-lg font-semibold mb-4 text-blue-900">Your Diet Profile</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Age</p>
              <p className="text-base font-medium">{dietProfile.age || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Weight</p>
              <p className="text-base font-medium">{dietProfile.weight || 'N/A'} kg</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Height</p>
              <p className="text-base font-medium">{dietProfile.height || 'N/A'} cm</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Goal</p>
              <p className="text-base font-medium">{dietProfile.goal || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Diet Type</p>
              <p className="text-base font-medium">{dietProfile.veg_non_veg || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Allergies</p>
              <p className="text-base font-medium">{dietProfile.allergies || 'None'}</p>
            </div>
            {dietProfile.dietary_restrictions && (
              <div className="col-span-2">
                <p className="text-sm text-gray-600">Dietary Restrictions</p>
                <p className="text-base font-medium">{dietProfile.dietary_restrictions}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </Dialog>
  );
};

export default UserDietPanel;
