import React from 'react';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import { Heart, Target, Award, Users } from 'lucide-react';

const About = () => {
  return (
    <div className="min-h-screen bg-background" data-testid="about-page">
      <Navigation />
      
      <section className="pt-32 pb-24">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-heading text-foreground mb-4" data-testid="about-title">About ZenFlow</h1>
            <p className="text-lg text-foreground-muted max-w-2xl mx-auto">
              Your journey to wellness begins here
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16 items-center">
            <div>
              <img
                src="https://images.unsplash.com/photo-1618069174551-90141d7d4e7f?crop=entropy&cs=srgb&fm=jpg&q=85"
                alt="Studio"
                className="rounded-2xl shadow-hover w-full"
              />
            </div>
            <div className="space-y-6">
              <h2 className="text-4xl font-heading text-foreground">Our Story</h2>
              <p className="text-foreground-muted leading-relaxed">
                Founded in 2014, ZenFlow Yoga Studio has been a sanctuary for those seeking balance, strength, and inner peace. What started as a small community space has grown into a thriving hub for yoga enthusiasts of all levels.
              </p>
              <p className="text-foreground-muted leading-relaxed">
                Our approach combines traditional yoga wisdom with modern teaching methods, creating an environment where everyone feels welcome and supported on their wellness journey.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
            <div className="text-center p-8 bg-white rounded-2xl shadow-soft">
              <Heart className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-heading text-foreground mb-2">Our Mission</h3>
              <p className="text-sm text-foreground-muted">
                To make yoga accessible to everyone and foster a supportive community
              </p>
            </div>
            <div className="text-center p-8 bg-white rounded-2xl shadow-soft">
              <Target className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-heading text-foreground mb-2">Our Vision</h3>
              <p className="text-sm text-foreground-muted">
                To be the leading yoga studio inspiring wellness and transformation
              </p>
            </div>
            <div className="text-center p-8 bg-white rounded-2xl shadow-soft">
              <Award className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-heading text-foreground mb-2">Excellence</h3>
              <p className="text-sm text-foreground-muted">
                Certified instructors committed to your growth and safety
              </p>
            </div>
            <div className="text-center p-8 bg-white rounded-2xl shadow-soft">
              <Users className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-heading text-foreground mb-2">Community</h3>
              <p className="text-sm text-foreground-muted">
                A welcoming space where connections and friendships flourish
              </p>
            </div>
          </div>

          <div className="bg-primary text-white rounded-2xl p-12 text-center">
            <h2 className="text-4xl font-heading mb-6">Join Our Community</h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Experience the transformative power of yoga in a supportive and inspiring environment.
            </p>
            <a href="/pricing">
              <button className="bg-white text-primary px-8 py-3 rounded-full font-medium hover:bg-opacity-90 transition-colors">
                Start Your Journey
              </button>
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;