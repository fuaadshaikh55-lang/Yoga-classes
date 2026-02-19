import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const AuthModal = ({ open, onClose }) => {
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ email: '', password: '', full_name: '', phone: '', role: 'student' });
  const [registerErrors, setRegisterErrors] = useState({ email: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(loginData.email, loginData.password);
      toast.success('Logged in successfully!');
      onClose();
      
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'instructor') navigate('/instructor/dashboard');
      else navigate('/student/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    // Client-side validation
    const errors = { email: '', phone: '' };
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneDigits = registerData.phone.replace(/[^0-9]/g, '');

    if (!registerData.email || !emailRegex.test(registerData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (registerData.phone) {
      // Require between 7 and 15 digits if phone provided
      if (phoneDigits.length < 7 || phoneDigits.length > 15) {
        errors.phone = 'Please enter a valid phone number';
      }
    }

    setRegisterErrors(errors);

    if (errors.email || errors.phone) {
      setLoading(false);
      return;
    }

    try {
      const user = await register(registerData);
      toast.success('Registered successfully!');
      onClose();
      navigate('/student/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="auth-modal">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl">Welcome to ZenFlow</DialogTitle>
          <DialogDescription>
            Login or create an account to access your yoga classes and wellness journey
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login" data-testid="login-tab">Login</TabsTrigger>
            <TabsTrigger value="register" data-testid="register-tab">Register</TabsTrigger>
          </TabsList>

          <TabsContent value="login" data-testid="login-form">
            <form onSubmit={handleLogin} className="space-y-4 mt-4">
              <div>
                <Label htmlFor="login-email">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  value={loginData.email}
                  onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                  required
                  data-testid="login-email-input"
                  className="h-12"
                />
              </div>
              <div>
                <Label htmlFor="login-password">Password</Label>
                <Input
                  id="login-password"
                  type="password"
                  value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                  required
                  data-testid="login-password-input"
                  className="h-12"
                />
              </div>
              <Button type="submit" className="w-full rounded-full" disabled={loading} data-testid="login-submit-button">
                {loading ? 'Logging in...' : 'Login'}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="register" data-testid="register-form">
            <form onSubmit={handleRegister} className="space-y-4 mt-4">
              <div>
                <Label htmlFor="register-name">Full Name</Label>
                <Input
                  id="register-name"
                  value={registerData.full_name}
                  onChange={(e) => setRegisterData({ ...registerData, full_name: e.target.value })}
                  required
                  data-testid="register-name-input"
                  className="h-12"
                />
              </div>
              <div>
                <Label htmlFor="register-email">Email</Label>
                <Input
                  id="register-email"
                  type="email"
                  value={registerData.email}
                  onChange={(e) => { setRegisterData({ ...registerData, email: e.target.value }); setRegisterErrors({ ...registerErrors, email: '' }); }}
                  required
                  data-testid="register-email-input"
                  className="h-12"
                />
                {registerErrors.email && (
                  <p className="text-sm text-red-500 mt-1" data-testid="register-email-error">{registerErrors.email}</p>
                )}
              </div>
              <div>
                <Label htmlFor="register-phone">Phone (Optional)</Label>
                <Input
                  id="register-phone"
                  value={registerData.phone}
                  onChange={(e) => { setRegisterData({ ...registerData, phone: e.target.value }); setRegisterErrors({ ...registerErrors, phone: '' }); }}
                  data-testid="register-phone-input"
                  className="h-12"
                />
                {registerErrors.phone && (
                  <p className="text-sm text-red-500 mt-1" data-testid="register-phone-error">{registerErrors.phone}</p>
                )}
              </div>
              <div>
                <Label htmlFor="register-password">Password</Label>
                <Input
                  id="register-password"
                  type="password"
                  value={registerData.password}
                  onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                  required
                  data-testid="register-password-input"
                  className="h-12"
                />
              </div>
              <Button type="submit" className="w-full rounded-full" disabled={loading} data-testid="register-submit-button">
                {loading ? 'Registering...' : 'Register'}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default AuthModal;