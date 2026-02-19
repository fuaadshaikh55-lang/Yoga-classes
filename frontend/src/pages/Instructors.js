import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import { Award, Star } from 'lucide-react';

const Instructors = () => {
  const [instructors, setInstructors] = useState([]);

  useEffect(() => {
    const fetchInstructors = async () => {
      try {
        const response = await axios.get('/instructors');
        setInstructors(response.data);
      } catch (error) {
        console.error('Error fetching instructors:', error);
      }
    };
    fetchInstructors();
  }, []);

  return (
    <div className="min-h-screen bg-background" data-testid="instructors-page">
      <Navigation />
      
      <section className="pt-32 pb-24">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-heading text-foreground mb-4" data-testid="instructors-title">Our Instructors</h1>
            <p className="text-lg text-foreground-muted max-w-2xl mx-auto">
              Meet our team of certified and experienced yoga instructors dedicated to your wellness journey.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8" data-testid="instructors-grid">
            {instructors.map((instructor) => (
              <div key={instructor.id} className="bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-hover transition-smooth group" data-testid={`instructor-card-${instructor.id}`}>
                <div className="relative h-80 overflow-hidden">
                  <img
                    src={instructor.image_url || 'https://images.unsplash.com/photo-1566481115653-1bfede494ceb?crop=entropy&cs=srgb&fm=jpg&q=85'}
                    alt={instructor.full_name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-2xl font-heading text-foreground mb-2">{instructor.full_name}</h3>
                  <p className="text-accent font-medium mb-3">{instructor.specialization}</p>
                  <p className="text-sm text-foreground-muted mb-4 line-clamp-3">{instructor.bio}</p>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-primary" />
                      <span className="text-sm text-foreground-muted">{instructor.experience} years experience</span>
                    </div>
                    {instructor.certifications && instructor.certifications.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {instructor.certifications.map((cert, index) => (
                          <span key={index} className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full">
                            {cert}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {instructors.length === 0 && (
            <div className="text-center py-12" data-testid="no-instructors">
              <p className="text-foreground-muted text-lg">No instructors available at the moment.</p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Instructors;