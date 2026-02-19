import React from 'react';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import PricingPlans from '../components/PricingPlans';

const Pricing = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      <Navigation />
      <div className="max-w-6xl mx-auto px-4">
        <PricingPlans />
      </div>
      <Footer />
    </div>
  );
};

export default Pricing;