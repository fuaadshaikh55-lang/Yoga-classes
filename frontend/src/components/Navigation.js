import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Menu, X, User, LogOut } from 'lucide-react';
import { Button } from './ui/button';
import AuthModal from './AuthModal';
import logo from '../assests/logo.png';

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'instructor') return '/instructor/dashboard';
    return '/student/dashboard';
  };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-primary text-white backdrop-blur-lg border-b border-transparent shadow-soft">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="flex items-center justify-between h-20">
            <Link to="/" className="flex items-center space-x-2" data-testid="logo-link">
              <img src={logo} alt="Logo" className="h-20 w-auto" />
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
                <Link to="/classes" className="text-white hover:opacity-90 transition-colors" data-testid="nav-classes">Classes</Link>
                <Link to="/videos" className="text-white hover:opacity-90 transition-colors" data-testid="nav-videos">Videos</Link>
                <Link to="/instructors" className="text-white hover:opacity-90 transition-colors" data-testid="nav-instructors">Instructors</Link>
                <Link to="/pricing" className="text-white hover:opacity-90 transition-colors" data-testid="nav-pricing">Pricing</Link>
                <Link to="/contact" className="text-white hover:opacity-90 transition-colors" data-testid="nav-contact">Contact</Link>
            </div>

            <div className="hidden md:flex items-center space-x-4">
              {user ? (
                <>
                  <Link to="/subscription" className="text-sm text-white hover:opacity-90 transition-colors">
                    My Subscription
                  </Link>
                  <Link to={getDashboardLink()}>
                    <Button variant="ghost" size="sm" className="gap-2" data-testid="dashboard-button">
                      <User className="w-4 h-4" />
                      {user.full_name}
                    </Button>
                  </Link>
                    <Button onClick={handleLogout} variant="outline" size="sm" className="gap-2" data-testid="logout-button">
                    <LogOut className="w-4 h-4 text-white" />
                    Logout
                  </Button>
                </>
              ) : (
                <Button onClick={() => setShowAuthModal(true)} className="rounded-full" data-testid="login-button">
                  Sign In
                </Button>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2"
              data-testid="mobile-menu-button"
            >
              {isOpen ? <X className="w-6 h-6 text-white" /> : <Menu className="w-6 h-6 text-white" />}
            </button>
          </div>

          {/* Mobile Navigation */}
          {isOpen && (
            <div className="md:hidden pb-6 space-y-4 bg-primary" data-testid="mobile-menu">
              <Link to="/classes" className="block text-white hover:opacity-90" onClick={() => setIsOpen(false)}>Classes</Link>
              <Link to="/videos" className="block text-white hover:opacity-90" onClick={() => setIsOpen(false)}>Videos</Link>
              <Link to="/instructors" className="block text-white hover:opacity-90" onClick={() => setIsOpen(false)}>Instructors</Link>
              <Link to="/pricing" className="block text-white hover:opacity-90" onClick={() => setIsOpen(false)}>Pricing</Link>
              <Link to="/contact" className="block text-white hover:opacity-90" onClick={() => setIsOpen(false)}>Contact</Link>
              {user ? (
                <>
                  <Link to="/subscription" className="block text-white hover:opacity-90" onClick={() => setIsOpen(false)}>My Subscription</Link>
                  <Link to={getDashboardLink()} className="block text-white hover:opacity-90" onClick={() => setIsOpen(false)}>Dashboard</Link>
                  <Button onClick={handleLogout} variant="outline" size="sm" className="w-full">Logout</Button>
                </>
              ) : (
                <Button onClick={() => { setShowAuthModal(true); setIsOpen(false); }} className="w-full rounded-full">Sign In</Button>
              )}
            </div>
          )}
        </div>
      </nav>

      <AuthModal open={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </>
  );
};

export default Navigation;