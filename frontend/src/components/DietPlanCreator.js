import React, { useState } from 'react';
import axios from 'axios';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from './ui/dialog';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';

const DietPlanCreator = ({ studentId, studentName, onSuccess, existingPlan = null, onCancel }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: existingPlan?.title || '',
    description: existingPlan?.description || '',
    daily_calories: existingPlan?.daily_calories || '',
    notes: existingPlan?.notes || '',
    macronutrients: {
      protein: existingPlan?.macronutrients?.protein || '',
      carbs: existingPlan?.macronutrients?.carbs || '',
      fats: existingPlan?.macronutrients?.fats || ''
    },
    meal_plan: existingPlan?.meal_plan || [
      { day: 'Monday', breakfast: '', lunch: '', snack: '', dinner: '' },
      { day: 'Tuesday', breakfast: '', lunch: '', snack: '', dinner: '' },
      { day: 'Wednesday', breakfast: '', lunch: '', snack: '', dinner: '' },
      { day: 'Thursday', breakfast: '', lunch: '', snack: '', dinner: '' },
      { day: 'Friday', breakfast: '', lunch: '', snack: '', dinner: '' },
      { day: 'Saturday', breakfast: '', lunch: '', snack: '', dinner: '' },
      { day: 'Sunday', breakfast: '', lunch: '', snack: '', dinner: '' }
    ]
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleMacroChange = (macro, value) => {
    setFormData(prev => ({
      ...prev,
      macronutrients: {
        ...prev.macronutrients,
        [macro]: value
      }
    }));
  };

  const handleMealChange = (dayIndex, meal, value) => {
    setFormData(prev => {
      const updatedMealPlan = [...prev.meal_plan];
      updatedMealPlan[dayIndex][meal] = value;
      return { ...prev, meal_plan: updatedMealPlan };
    });
  };

  const handleSave = async () => {
    if (!formData.title.trim()) {
      toast.error('Plan title is required');
      return;
    }

    setIsSaving(true);
    try {
      await axios.post('/instructor/diet/plan', {
        student_id: studentId,
        ...formData
      });
      toast.success('Diet plan saved successfully!');
      setIsOpen(false);
      onSuccess();
    } catch (error) {
      console.error('Error saving diet plan:', error);
      toast.error('Failed to save diet plan');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant={existingPlan ? "outline" : "default"}>
          <Plus className="w-4 h-4 mr-2" />
          {existingPlan ? 'Edit Diet Plan' : 'Create Diet Plan'}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-screen overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {existingPlan ? 'Edit Diet Plan' : 'Create Diet Plan'} - {studentName}
          </DialogTitle>
          <DialogDescription>
            Create a personalized meal plan with macronutrients and daily meals
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Plan Title & Description */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Plan Title</Label>
              <Input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g., Weight Loss Plan"
              />
            </div>
            <div>
              <Label htmlFor="daily_calories">Daily Calories</Label>
              <Input
                id="daily_calories"
                name="daily_calories"
                type="number"
                value={formData.daily_calories || ''}
                onChange={handleInputChange}
                placeholder="e.g., 2000"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Brief description of the plan"
              rows={3}
            />
          </div>

          {/* Macronutrients */}
          <div>
            <h4 className="font-semibold mb-3">Macronutrients (in grams)</h4>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="protein">Protein</Label>
                <Input
                  id="protein"
                  type="number"
                  value={formData.macronutrients.protein || ''}
                  onChange={(e) => handleMacroChange('protein', e.target.value)}
                  placeholder="e.g., 150"
                />
              </div>
              <div>
                <Label htmlFor="carbs">Carbs</Label>
                <Input
                  id="carbs"
                  type="number"
                  value={formData.macronutrients.carbs || ''}
                  onChange={(e) => handleMacroChange('carbs', e.target.value)}
                  placeholder="e.g., 200"
                />
              </div>
              <div>
                <Label htmlFor="fats">Fats</Label>
                <Input
                  id="fats"
                  type="number"
                  value={formData.macronutrients.fats || ''}
                  onChange={(e) => handleMacroChange('fats', e.target.value)}
                  placeholder="e.g., 65"
                />
              </div>
            </div>
          </div>

          {/* Meal Plan */}
          <div>
            <h4 className="font-semibold mb-3">Weekly Meal Plan</h4>
            <div className="space-y-4">
              {formData.meal_plan.map((day, dayIndex) => (
                <Card key={dayIndex}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-md">{day.day}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label htmlFor={`breakfast-${dayIndex}`} className="text-sm">Breakfast</Label>
                      <Input
                        id={`breakfast-${dayIndex}`}
                        value={day.breakfast}
                        onChange={(e) => handleMealChange(dayIndex, 'breakfast', e.target.value)}
                        placeholder="e.g., Oatmeal with berries"
                      />
                    </div>
                    <div>
                      <Label htmlFor={`lunch-${dayIndex}`} className="text-sm">Lunch</Label>
                      <Input
                        id={`lunch-${dayIndex}`}
                        value={day.lunch}
                        onChange={(e) => handleMealChange(dayIndex, 'lunch', e.target.value)}
                        placeholder="e.g., Grilled chicken with rice"
                      />
                    </div>
                    <div>
                      <Label htmlFor={`snack-${dayIndex}`} className="text-sm">Snack</Label>
                      <Input
                        id={`snack-${dayIndex}`}
                        value={day.snack}
                        onChange={(e) => handleMealChange(dayIndex, 'snack', e.target.value)}
                        placeholder="e.g., Greek yogurt with nuts"
                      />
                    </div>
                    <div>
                      <Label htmlFor={`dinner-${dayIndex}`} className="text-sm">Dinner</Label>
                      <Input
                        id={`dinner-${dayIndex}`}
                        value={day.dinner}
                        onChange={(e) => handleMealChange(dayIndex, 'dinner', e.target.value)}
                        placeholder="e.g., Fish with vegetables"
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              placeholder="Any special instructions or notes for the student"
              rows={4}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Diet Plan'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DietPlanCreator;
