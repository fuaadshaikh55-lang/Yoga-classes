import React from 'react';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import SubscriptionManager from '../components/SubscriptionManager';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';

const Subscription = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <h1 className="text-3xl font-bold mb-4">Sign in required</h1>
          <p className="text-gray-600 mb-6">Please sign in to manage your subscription.</p>
          <Button onClick={() => navigate('/login')}>Sign In</Button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-6xl mx-auto px-4 py-12">
        <SubscriptionManager />
      </div>
      <Footer />
    </div>
  );
};

export default Subscription;
