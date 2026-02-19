import React from 'react';
import Navigation from '../components/Navigation';
import VideoLibrary from '../components/VideoLibrary';
import { useAuth } from '../contexts/AuthContext';

const Videos = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 py-12">
        {!user && (
          <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-blue-800">
              <strong>Sign in</strong> to watch videos and track your practice.
            </p>
          </div>
        )}
        <VideoLibrary />
      </div>
    </div>
  );
};

export default Videos;
