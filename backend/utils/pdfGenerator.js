const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const generateDietPlanPDF = (dietPlan, userDietProfile, student, instructor) => {
  return new Promise((resolve, reject) => {
    try {
      const fileName = `diet_plan_${dietPlan.id || 'temp'}_${Date.now()}.pdf`;
      const filePath = path.join(__dirname, '..', 'uploads', fileName);
      
      // Ensure uploads directory exists
      const uploadsDir = path.dirname(filePath);
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      
      const doc = new PDFDocument({ 
        size: 'A4',
        margin: 50
      });
      
      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);
      
      // Header
      doc.fontSize(24).font('Helvetica-Bold').text('Diet Plan', { align: 'center' });
      doc.moveDown(0.5);
      doc.fontSize(10).font('Helvetica').text(`Generated on ${new Date().toLocaleDateString()}`, { align: 'center' });
      doc.moveDown(1);
      
      // Student Information
      doc.fontSize(14).font('Helvetica-Bold').text('Student Information');
      doc.fontSize(11).font('Helvetica');
      doc.text(`Name: ${student.full_name}`);
      doc.text(`Email: ${student.email}`);
      if (student.phone) doc.text(`Phone: ${student.phone}`);
      doc.moveDown(1);
      
      // Instructor Information
      doc.fontSize(14).font('Helvetica-Bold').text('Instructor Information');
      doc.fontSize(11).font('Helvetica');
      doc.text(`Name: ${instructor.full_name}`);
      doc.text(`Email: ${instructor.email}`);
      doc.moveDown(1);
      
      // Diet Profile
      if (userDietProfile) {
        doc.fontSize(14).font('Helvetica-Bold').text('Health Profile');
        doc.fontSize(11).font('Helvetica');
        doc.text(`Age: ${userDietProfile.age || 'N/A'}`);
        doc.text(`Weight: ${userDietProfile.weight || 'N/A'} kg`);
        doc.text(`Height: ${userDietProfile.height || 'N/A'} cm`);
        doc.text(`Goal: ${userDietProfile.goal || 'N/A'}`);
        doc.text(`Diet Type: ${userDietProfile.veg_non_veg || 'N/A'}`);
        if (userDietProfile.allergies) doc.text(`Allergies: ${userDietProfile.allergies}`);
        if (userDietProfile.dietary_restrictions) doc.text(`Restrictions: ${userDietProfile.dietary_restrictions}`);
        doc.moveDown(1);
      }
      
      // Plan Details
      doc.fontSize(14).font('Helvetica-Bold').text('Plan Details');
      doc.fontSize(11).font('Helvetica');
      doc.text(`Title: ${dietPlan.title}`);
      if (dietPlan.description) doc.text(`Description: ${dietPlan.description}`);
      if (dietPlan.daily_calories) doc.text(`Daily Calories: ${dietPlan.daily_calories}`);
      
      if (dietPlan.macronutrients) {
        doc.text('Macronutrients:');
        if (dietPlan.macronutrients.protein) doc.text(`  • Protein: ${dietPlan.macronutrients.protein}g`);
        if (dietPlan.macronutrients.carbs) doc.text(`  • Carbs: ${dietPlan.macronutrients.carbs}g`);
        if (dietPlan.macronutrients.fats) doc.text(`  • Fats: ${dietPlan.macronutrients.fats}g`);
      }
      doc.moveDown(1);
      
      // Meal Plan
      if (dietPlan.meal_plan && dietPlan.meal_plan.length > 0) {
        doc.fontSize(14).font('Helvetica-Bold').text('Weekly Meal Plan');
        doc.moveDown(0.5);
        
        dietPlan.meal_plan.forEach(day => {
          doc.fontSize(12).font('Helvetica-Bold').text(day.day || 'Day');
          doc.fontSize(10).font('Helvetica');
          if (day.breakfast) doc.text(`  Breakfast: ${day.breakfast}`);
          if (day.lunch) doc.text(`  Lunch: ${day.lunch}`);
          if (day.snack) doc.text(`  Snack: ${day.snack}`);
          if (day.dinner) doc.text(`  Dinner: ${day.dinner}`);
          doc.moveDown(0.3);
        });
        doc.moveDown(1);
      }
      
      // Notes
      if (dietPlan.notes) {
        doc.fontSize(14).font('Helvetica-Bold').text('Notes');
        doc.fontSize(11).font('Helvetica').text(dietPlan.notes, { align: 'left' });
      }
      
      // Footer
      doc.moveDown(2);
      doc.fontSize(9).text('This diet plan has been created by a certified nutrition professional. Please consult with your instructor before making any changes.', { align: 'center', color: '#666' });
      
      doc.end();
      
      stream.on('finish', () => {
        resolve(fileName);
      });
      
      stream.on('error', (err) => {
        reject(err);
      });
    } catch (err) {
      reject(err);
    }
  });
};

module.exports = { generateDietPlanPDF };
