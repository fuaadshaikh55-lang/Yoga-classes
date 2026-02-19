import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import Navigation from '../components/Navigation';
import ClassManagement from '../components/ClassManagement';
import NewClassForm from '../components/NewClassForm';
import AdminPaymentManagement from '../components/AdminPaymentManagement';
import { Users, BookOpen, DollarSign, TrendingUp, UserCheck, UserX, CreditCard } from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [currency, setCurrency] = useState('USD');
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'pending-payments', 'classes'

  const USD_TO_INR = 83; // fixed rate
  const formatINR = (usd) => {
    const inr = Math.round((usd || 0) * USD_TO_INR);
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(inr);
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const [dashRes, usersRes, paymentsRes] = await Promise.all([
        axios.get('/admin/dashboard'),
        axios.get('/admin/users'),
        axios.get('/admin/payments')
      ]);
      setDashboard(dashRes.data);
      setUsers(usersRes.data);
      setPayments(paymentsRes.data);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    }
  };

  const handleToggleUser = async (userId) => {
    try {
      await axios.post(`/admin/users/${userId}/toggle`);
      toast.success('User status updated');
      fetchAllData();
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  return (
    <div className="min-h-screen bg-background" data-testid="admin-dashboard">
      <Navigation />
      
      <div className="pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="mb-8">
            <h1 className="text-4xl font-heading text-foreground mb-2" data-testid="dashboard-title">Admin Dashboard</h1>
            <p className="text-foreground-muted">Manage your yoga studio</p>
            <div className="mt-3 flex gap-2 mb-4">
              <Button size="sm" variant={currency === 'USD' ? 'default' : 'outline'} onClick={() => setCurrency('USD')} className="mr-2">USD</Button>
              <Button size="sm" variant={currency === 'INR' ? 'default' : 'outline'} onClick={() => setCurrency('INR')}>INR</Button>
            </div>
            
            {/* Tab Navigation */}
            <div className="flex gap-2 border-b border-border">
              <Button
                variant={activeTab === 'overview' ? 'default' : 'ghost'}
                onClick={() => setActiveTab('overview')}
                className="flex items-center gap-2"
              >
                <TrendingUp className="w-4 h-4" />
                Overview
              </Button>
              <Button
                variant={activeTab === 'pending-payments' ? 'default' : 'ghost'}
                onClick={() => setActiveTab('pending-payments')}
                className="flex items-center gap-2"
              >
                <CreditCard className="w-4 h-4" />
                Pending UPI Payments
              </Button>
              <Button
                variant={activeTab === 'classes' ? 'default' : 'ghost'}
                onClick={() => setActiveTab('classes')}
                className="flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4" />
                Manage Classes
              </Button>
            </div>
          </div>

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-2xl shadow-soft" data-testid="students-stat">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-foreground-muted text-sm mb-1">Total Students</p>
                      <p className="text-3xl font-heading text-foreground">{dashboard?.total_students || 0}</p>
                    </div>
                    <Users className="w-12 h-12 text-primary opacity-20" />
                  </div>
                </div>
                
                <div className="bg-white p-6 rounded-2xl shadow-soft" data-testid="instructors-stat">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-foreground-muted text-sm mb-1">Instructors</p>
                      <p className="text-3xl font-heading text-foreground">{dashboard?.total_instructors || 0}</p>
                    </div>
                    <UserCheck className="w-12 h-12 text-primary opacity-20" />
                  </div>
                </div>
                
                <div className="bg-white p-6 rounded-2xl shadow-soft" data-testid="classes-stat">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-foreground-muted text-sm mb-1">Active Classes</p>
                      <p className="text-3xl font-heading text-foreground">{dashboard?.total_classes || 0}</p>
                    </div>
                    <BookOpen className="w-12 h-12 text-primary opacity-20" />
                  </div>
                </div>
                
                <div className="bg-white p-6 rounded-2xl shadow-soft" data-testid="revenue-stat">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-foreground-muted text-sm mb-1">Total Revenue</p>
                      <p className="text-3xl font-heading text-foreground">
                        {currency === 'USD' ? `$${dashboard?.total_revenue?.toFixed(2) || '0.00'}` : formatINR(dashboard?.total_revenue || 0)}
                      </p>
                    </div>
                    <DollarSign className="w-12 h-12 text-primary opacity-20" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Users Management */}
                <div className="bg-white p-6 rounded-2xl shadow-soft" data-testid="users-section">
                  <h2 className="text-2xl font-heading text-foreground mb-6">Users Management</h2>
                  
                  <div className="space-y-3 max-h-[500px] overflow-y-auto">
                    {users.map((u) => (
                      <div key={u.id} className="p-4 bg-background-alt rounded-lg" data-testid={`user-${u.id}`}>
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h3 className="font-medium text-foreground">{u.full_name}</h3>
                            <p className="text-sm text-foreground-muted">{u.email}</p>
                            <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full">{u.role}</span>
                          </div>
                          <Button
                            size="sm"
                            variant={u.is_active ? "destructive" : "default"}
                            onClick={() => handleToggleUser(u.id)}
                            data-testid={`toggle-user-${u.id}`}
                          >
                            {u.is_active ? 'Deactivate' : 'Activate'}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* New Class Form */}
                <NewClassForm onClassCreated={fetchAllData} />
              </div>

              {/* Classes Management */}
              <div className="mt-8 bg-white p-6 rounded-2xl shadow-soft" data-testid="classes-section">
                <ClassManagement />
              </div>

              {/* Recent Payments */}
              <div className="mt-8 bg-white p-6 rounded-2xl shadow-soft" data-testid="payments-section">
                <h2 className="text-2xl font-heading text-foreground mb-6">Recent Payments</h2>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-4 text-foreground font-medium">Email</th>
                        <th className="text-left py-3 px-4 text-foreground font-medium">Plan</th>
                        <th className="text-left py-3 px-4 text-foreground font-medium">Amount</th>
                        <th className="text-left py-3 px-4 text-foreground font-medium">Status</th>
                        <th className="text-left py-3 px-4 text-foreground font-medium">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.slice(0, 10).map((payment) => (
                        <tr key={payment.id} className="border-b border-border" data-testid={`payment-${payment.id}`}>
                          <td className="py-3 px-4 text-foreground-muted">{payment.email || payment.student_name || '—'}</td>
                          <td className="py-3 px-4 text-foreground-muted">{payment.plan_name}</td>
                          <td className="py-3 px-4 text-foreground">
                            {currency === 'USD' ? `$${payment.amount}` : formatINR(payment.amount)}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              payment.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                            }`}>
                              {payment.payment_status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-foreground-muted">
                            {new Date(payment.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {payments.length === 0 && (
                    <p className="text-center text-foreground-muted py-8">No payments yet.</p>
                  )}
                </div>
              </div>
            </>
          )}

          {/* PENDING PAYMENTS TAB */}
          {activeTab === 'pending-payments' && (
            <div className="bg-white p-6 rounded-2xl shadow-soft">
              <AdminPaymentManagement />
            </div>
          )}

          {/* CLASSES MANAGEMENT TAB */}
          {activeTab === 'classes' && (
            <div className="bg-white p-6 rounded-2xl shadow-soft">
              <h2 className="text-2xl font-heading text-foreground mb-6">Manage Classes</h2>
              <ClassManagement />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
