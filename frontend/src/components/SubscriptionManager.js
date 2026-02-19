import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle, AlertCircle, Calendar } from 'lucide-react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { toast } from 'sonner';

const SubscriptionManager = () => {
  const [subscription, setSubscription] = useState(null);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const USD_TO_INR = 83;
  const formatINR = (usd) => {
    const inr = Math.round((usd || 0) * USD_TO_INR);
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(inr);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [subRes, historyRes] = await Promise.all([
        axios.get('/payments/user/active'),
        axios.get('/payments/user/history')
      ]);
      setSubscription(subRes.data.subscription);
      setPaymentHistory(historyRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load subscription data');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    try {
      setCancelling(true);
      await axios.post('/payments/cancel');
      toast.success('Subscription cancelled successfully');
      setShowCancelModal(false);
      setSubscription(null);
      fetchData();
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      const errorMsg = error.response?.data?.detail || 'Failed to cancel subscription';
      toast.error(errorMsg);
    } finally {
      setCancelling(false);
    }
  };

  const isExpiringSoon = (date) => {
    const daysUntilExpiry = Math.ceil((new Date(date) - new Date()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 7 && daysUntilExpiry > 0;
  };

  const isExpired = (date) => {
    return new Date(date) < new Date();
  };

  if (loading) {
    return <div className="text-center py-8">Loading subscription data...</div>;
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      {/* Current Subscription */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-6">Your Subscription</h2>

        {subscription ? (
          <div className="space-y-6">
            {/* Subscription Status Card */}
            <div className={`border-l-4 p-6 rounded-lg ${
              subscription.plan_type === 'premium'
                ? 'border-yellow-500 bg-yellow-50'
                : 'border-blue-500 bg-blue-50'
            }`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle
                      size={24}
                      className={subscription.plan_type === 'premium' ? 'text-yellow-500' : 'text-blue-500'}
                    />
                    <h3 className="text-xl font-bold">{subscription.plan_name}</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div>
                      <p className="text-sm text-gray-600">Plan Type</p>
                      <p className="font-semibold capitalize">
                        {subscription.plan_type === 'premium' ? '✨ Premium' : 'Regular'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Amount</p>
                        <p className="font-semibold">${subscription.amount}/month</p>
                        <p className="text-sm text-gray-600">{formatINR(subscription.amount)} per month</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Status</p>
                      <p className="font-semibold text-green-600">Active</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Duration</p>
                      <p className="font-semibold">{subscription.duration_months} month(s)</p>
                    </div>
                  </div>

                  {/* Expiry Info */}
                  <div className="mt-4 p-4 bg-white rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar size={16} className="text-gray-500" />
                      <span className="text-sm text-gray-600">Valid Until</span>
                    </div>
                    <p className="text-lg font-bold">
                      {new Date(subscription.valid_until).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                    {isExpiringSoon(subscription.valid_until) && (
                      <p className="text-xs text-orange-600 mt-2">
                        ⚠️ Expires in {Math.ceil((new Date(subscription.valid_until) - new Date()) / (1000 * 60 * 60 * 24))} days
                      </p>
                    )}
                  </div>

                  {/* Benefits */}
                  <div className="mt-4">
                    <p className="text-sm font-semibold text-gray-700 mb-2">Includes:</p>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>✓ Access to all live classes</li>
                      {subscription.plan_type === 'premium' && (
                        <>
                          <li>✓ Full video library access</li>
                          <li>✓ Rate and comment on videos</li>
                        </>
                      )}
                    </ul>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-2">
                  <Button
                    variant="outline"
                    onClick={() => window.location.href = '/pricing'}
                    className="whitespace-nowrap"
                  >
                    Change Plan
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setShowCancelModal(true)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>

            {/* Auto-renewal Info */}
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Auto-renewal:</strong> Your subscription will automatically renew on{' '}
                {new Date(subscription.valid_until).toLocaleDateString()}. You can cancel anytime.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 p-8 rounded-lg text-center">
            <AlertCircle size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 mb-4">No active subscription</p>
            <Button onClick={() => window.location.href = '/pricing'}>
              Choose a Plan
            </Button>
          </div>
        )}
      </div>

      {/* Payment History */}
      {paymentHistory.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold mb-4">Payment History</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Date</th>
                  <th className="text-left py-3 px-4">Plan</th>
                  <th className="text-left py-3 px-4">Amount</th>
                  <th className="text-left py-3 px-4">Status</th>
                  <th className="text-left py-3 px-4">Expires</th>
                </tr>
              </thead>
              <tbody>
                {paymentHistory.map(payment => (
                  <tr key={payment.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">
                      {new Date(payment.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 font-semibold">{payment.plan_name}</td>
                    <td className="py-3 px-4">${payment.amount} <div className="text-sm text-gray-500">{formatINR(payment.amount)}</div></td>
                    <td className="py-3 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        payment.payment_status === 'paid'
                          ? 'bg-green-100 text-green-800'
                          : payment.payment_status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                      }`}>
                        {payment.payment_status.charAt(0).toUpperCase() + payment.payment_status.slice(1)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {payment.valid_until
                        ? new Date(payment.valid_until).toLocaleDateString()
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Cancel Subscription Modal */}
      <Dialog open={showCancelModal} onOpenChange={setShowCancelModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Subscription</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel your subscription?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-800">
                <strong>Warning:</strong> Once cancelled, you will lose access to:
              </p>
              <ul className="text-sm text-red-700 mt-2 space-y-1">
                <li>• Your current plan benefits</li>
                <li>• Premium content (if you're on Premium plan)</li>
              </ul>
            </div>

            <p className="text-sm text-gray-600">
              Your access will continue until {new Date(subscription?.valid_until).toLocaleDateString()}.
            </p>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowCancelModal(false)}
              >
                Keep Subscription
              </Button>
              <Button
                variant="destructive"
                onClick={handleCancelSubscription}
                disabled={cancelling}
              >
                {cancelling ? 'Cancelling...' : 'Cancel Subscription'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SubscriptionManager;
