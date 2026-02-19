import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import { Button } from '../components/ui/button';
import { ArrowRight, Calendar, Users, Award, Heart } from 'lucide-react';
import AuthModal from '../components/AuthModal';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const [classes, setClasses] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [classesRes, instructorsRes] = await Promise.all([
          axios.get('/classes'),
          axios.get('/instructors')
        ]);
        setClasses(classesRes.data.slice(0, 3));
        setInstructors(instructorsRes.data.slice(0, 3));
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-background" data-testid="home-page">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-24 md:pt-40 md:pb-32 overflow-hidden" data-testid="hero-section">
        <div className="absolute inset-0 bg-gradient-to-b from-background-alt to-background"></div>
        <div className="grain-texture"></div>
        
        <div className="relative max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <h1 className="text-5xl md:text-7xl font-heading text-foreground leading-tight" data-testid="hero-title">
                Find Your
                <span className="block text-primary">Inner Peace</span>
              </h1>
              <p className="text-lg md:text-xl text-foreground-muted leading-relaxed">
                Join our welcoming community and discover the transformative power of yoga. Expert instructors, diverse classes, and a space designed for your growth.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                {user ? (
                  <Link to={user.role === 'student' ? '/student/dashboard' : user.role === 'instructor' ? '/instructor/dashboard' : '/admin/dashboard'}>
                    <Button size="lg" className="rounded-full px-8 py-6 text-lg shadow-hover transition-smooth hover:-translate-y-1" data-testid="hero-dashboard-button">
                      Go to Dashboard
                      <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                  </Link>
                ) : (
                  <Button 
                    size="lg" 
                    className="rounded-full px-8 py-6 text-lg shadow-hover transition-smooth hover:-translate-y-1" 
                    onClick={() => setShowAuthModal(true)}
                    data-testid="hero-cta-button"
                  >
                    Start Your Journey
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                )}
                <Link to="/classes">
                  <Button variant="outline" size="lg" className="rounded-full px-8 py-6 text-lg border-2" data-testid="hero-explore-button">
                    Explore Classes
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?crop=entropy&cs=srgb&fm=jpg&q=85"
                alt="Woman doing yoga"
                className="rounded-2xl shadow-hover w-full h-[500px] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-secondary" data-testid="stats-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <Users className="w-12 h-12 text-primary mx-auto mb-4" />
              <div className="text-4xl font-heading text-foreground"></div>
              <div className="text-foreground-muted mt-2">Happy Students</div>
            </div>
            <div className="text-center">
              <Calendar className="w-12 h-12 text-primary mx-auto mb-4" />
              <div className="text-4xl font-heading text-foreground"></div>
              <div className="text-foreground-muted mt-2">Weekly Classes</div>
            </div>
            <div className="text-center">
              <Award className="w-12 h-12 text-primary mx-auto mb-4" />
              <div className="text-4xl font-heading text-foreground"></div>
              <div className="text-foreground-muted mt-2">Expert Instructors</div>
            </div>
            <div className="text-center">
              <Heart className="w-12 h-12 text-primary mx-auto mb-4" />
              <div className="text-4xl font-heading text-foreground"></div>
              <div className="text-foreground-muted mt-2">Year's of Experience</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Classes */}
      <section className="py-24 md:py-32" data-testid="featured-classes-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-heading text-foreground mb-4">Featured Classes</h2>
            <p className="text-lg text-foreground-muted max-w-2xl mx-auto">
              Discover our most popular yoga classes designed for all levels
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {classes.map((classItem) => (
              <div key={classItem.id} className="bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-hover transition-smooth group" data-testid={`class-card-${classItem.id}`}>
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={classItem.image_url || 'https://images.unsplash.com/photo-1758274525911-402f99afec14?crop=entropy&cs=srgb&fm=jpg&q=85'}
                    alt={classItem.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs px-3 py-1 bg-primary/10 text-primary rounded-full">{classItem.level}</span>
                    <span className="text-xs px-3 py-1 bg-accent/10 text-accent rounded-full">{classItem.mode}</span>
                  </div>
                  <h3 className="text-xl font-heading text-foreground mb-2">{classItem.name}</h3>
                  <p className="text-sm text-foreground-muted mb-4 line-clamp-2">{classItem.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground-muted">{classItem.duration} min</span>
                    <Link to="/classes">
                      <Button variant="ghost" size="sm" className="gap-2">View Details <ArrowRight className="w-4 h-4" /></Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link to="/classes">
              <Button size="lg" variant="outline" className="rounded-full" data-testid="view-all-classes-button">
                View All Classes
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary text-white" data-testid="cta-section">
        <div className="max-w-4xl mx-auto px-6 md:px-12 text-center">
          <h2 className="text-4xl md:text-5xl font-heading mb-6">Ready to Begin?</h2>
          <p className="text-xl mb-8 opacity-90">
            Start your yoga journey today with our trial class. Experience the difference.
          </p>
          <Link to="/pricing">
            <Button size="lg" variant="secondary" className="rounded-full px-8 py-6 text-lg" data-testid="cta-pricing-button">
              View Pricing Plans
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
      <AuthModal open={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </div>
  );
};

export default Home;