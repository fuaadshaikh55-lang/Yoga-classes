import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Check, Zap, Download } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { QRCodeCanvas } from 'qrcode.react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const USD_TO_INR = 83; // fixed conversion rate
const formatINR = (usd) => {
  const inr = Math.round((usd || 0) * USD_TO_INR);
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(inr);
};

// Generate UPI payment string
const generateUPIString = (upiId, name, amount) => {
  if (!upiId || !name || !amount) return null;
  const amountInPaisa = Math.round(amount * 100) / 100;
  return `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(name)}&am=${amountInPaisa}&tn=Yoga%20Class%20Subscription`;
};

const STATIC_UPI_ID = 'fuaadshaikh55-3@okaxis';

const PricingPlans = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processingPlan, setProcessingPlan] = useState(null);
  const [showUPIModal, setShowUPIModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [upiString, setUpiString] = useState(null);

  useEffect(() => {
    fetchPlans();
    if (user) {
      fetchUserSubscription();
    }
  }, [user]);

  const fetchPlans = async () => {
    try {
      const response = await axios.get('/payments/plans');
      setPlans(response.data);
    } catch (error) {
      console.error('Error fetching plans:', error);
      toast.error('Failed to load pricing plans');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserSubscription = async () => {
    try {
      const response = await axios.get('/payments/user/active');
      setSubscription(response.data.subscription);
    } catch (error) {
      console.error('Error fetching subscription:', error);
    }
  };

  const handleSelectPlan = async (plan) => {
    if (!user) {
      toast.error('Please log in to purchase a plan');
      navigate('/login');
      return;
    }

    // Show UPI modal and auto-generate QR with the plan amount
    const inrAmount = Math.round(plan.amount * USD_TO_INR);
    const upiStr = generateUPIString(STATIC_UPI_ID, 'Yoga Classes', inrAmount);
    setSelectedPlan(plan);
    setUpiString(upiStr);
    setShowUPIModal(true);
  };

  const downloadQRCode = () => {
    const element = document.getElementById('upi-qr-code');
    if (element) {
      const link = document.createElement('a');
      link.href = element.toDataURL('image/png');
      link.download = `UPI-Payment-${selectedPlan.name}.png`;
      link.click();
    }
  };

  const handleConfirmUPIPayment = async () => {
    try {
      setProcessingPlan(selectedPlan.id);
      const response = await axios.post('/payments/checkout', {
        plan_id: selectedPlan.id
      });

      if (response.data.free) {
        toast.success('Free trial activated!');
        setTimeout(() => {
          window.location.href = response.data.url;
        }, 1500);
      } else {
        toast.success('Payment details recorded. Your subscription will be activated after verification.');
        setShowUPIModal(false);
        setUpiId('');
        setUpiString(null);
      }
    } catch (error) {
      console.error('Error selecting plan:', error);
      const errorMsg = error.response?.data?.detail || 'Failed to process payment';
      toast.error(errorMsg);
    } finally {
      setProcessingPlan(null);
    }
  };

  const isCurrentPlan = (plan) => {
    if (!subscription) return false;
    return subscription.plan_id === plan.id;
  };

  if (loading) {
    return <div className="text-center py-12">Loading pricing plans...</div>;
  }

  // Group plans by type
  const regularPlans = plans.filter(p => p.type === 'regular' && p.id !== 'test_1rupee' && p.id !== 'trial_1day');
  const premiumPlans = plans.filter(p => p.type === 'premium');
  const specialOffers = plans.filter(p => p.id === 'test_1rupee' || p.id === 'trial_1day');

  return (
    <div className="w-full py-12">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
          <p className="text-xl text-gray-600">
            Start your yoga journey with the perfect plan for you
          </p>
        </div>

        {/* Current Subscription Info */}
        {subscription && (
          <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-center">
              <strong>Current Plan:</strong> {subscription.plan_name}
              <br />
              <span className="text-sm text-gray-600">
                Valid until {new Date(subscription.valid_until).toLocaleDateString()}
              </span>
            </p>
          </div>
        )}

        {/* Special Offers Section */}
        {specialOffers.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-center mb-6">🎉 Special Offers</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {specialOffers.map(plan => (
                <div
                  key={plan.id}
                  className="border-2 border-orange-400 bg-gradient-to-br from-orange-50 to-red-50 rounded-lg p-6 transition-all hover:shadow-xl"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-2xl font-bold text-orange-600">{plan.name}</h3>
                      <p className="text-gray-600 text-sm">Limited time offer</p>
                    </div>
                    <span className="bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-semibold animate-pulse">
                      Hot Deal
                    </span>
                  </div>

                  <div className="mb-6">
                    <span className="text-4xl font-bold text-orange-600">{formatINR(plan.amount)}</span>
                    <span className="text-gray-600 ml-2 text-sm">
                      {plan.duration_days ? `for ${plan.duration_days} day` : `per month`}
                    </span>
                  </div>

                  <ul className="space-y-3 mb-6">
                    <li className="flex items-center gap-2">
                      <Check size={20} className="text-orange-500" />
                      <span>Access to all live classes</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={20} className="text-orange-500" />
                      <span>Verify before full subscription</span>
                    </li>
                  </ul>

                  <Button
                    onClick={() => handleSelectPlan(plan)}
                    disabled={processingPlan === plan.id}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold"
                  >
                    {processingPlan === plan.id ? 'Processing...' : 'Try Now'}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Plan Selection Guide */}
        <div className="mb-12 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-8">
          <h2 className="text-2xl font-bold mb-6 text-center">How to Choose Your Plan</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="bg-blue-500 text-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 text-xl font-bold">1</div>
              <h3 className="font-semibold mb-2">New User?</h3>
              <p className="text-gray-600 text-sm">Try our <strong>1 Day Trial</strong> or <strong>1 Rupee Test</strong> plan to explore classes.</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-500 text-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 text-xl font-bold">2</div>
              <h3 className="font-semibold mb-2">Regular User?</h3>
              <p className="text-gray-600 text-sm">Choose <strong>Regular Plans</strong> for access to live classes and class history.</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-500 text-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 text-xl font-bold">3</div>
              <h3 className="font-semibold mb-2">Premium User?</h3>
              <p className="text-gray-600 text-sm">Upgrade to <strong>Premium Plans</strong> for classes + video library access.</p>
            </div>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Regular Plans */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              Regular Plans
              <span className="text-sm font-normal text-gray-500">Access Classes</span>
            </h2>

            {regularPlans.map(plan => (
              <div
                key={plan.id}
                className={`border rounded-lg p-6 transition-all ${
                  isCurrentPlan(plan)
                    ? 'border-green-500 bg-green-50 shadow-lg'
                    : 'border-gray-200 hover:shadow-lg'
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold">{plan.name}</h3>
                    <p className="text-gray-600 text-sm">Access live classes</p>
                  </div>
                  {isCurrentPlan(plan) && (
                    <span className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                      Current
                    </span>
                  )}
                </div>

                <div className="mb-6">
                  <span className="text-3xl font-bold">{formatINR(plan.amount)}</span>
                  <span className="text-gray-600 ml-2">per month</span>
                </div>

                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2">
                    <Check size={20} className="text-green-500" />
                    <span>Access to all live classes</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={20} className="text-green-500" />
                    <span>Class schedules and booking</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={20} className="text-green-500" />
                    <span>Attendance tracking</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={20} className="text-green-500" />
                    <span>Diet plan recommendations</span>
                  </li>
                </ul>

                <Button
                  onClick={() => handleSelectPlan(plan)}
                  disabled={isCurrentPlan(plan) || processingPlan === plan.id}
                  className="w-full"
                  variant={isCurrentPlan(plan) ? 'outline' : 'default'}
                >
                  {processingPlan === plan.id
                    ? 'Processing...'
                    : isCurrentPlan(plan)
                      ? 'Current Plan'
                      : 'Subscribe Now'}
                </Button>
              </div>
            ))}
          </div>

          {/* Premium Plans */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Zap size={24} className="text-yellow-500" />
              Premium Plans
              <span className="text-sm font-normal text-gray-500">Classes + Videos</span>
            </h2>

            {premiumPlans.map(plan => (
              <div
                key={plan.id}
                className={`border-2 rounded-lg p-6 transition-all ${
                  isCurrentPlan(plan)
                    ? 'border-yellow-500 bg-yellow-50 shadow-lg'
                    : 'border-yellow-300 hover:shadow-lg'
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold">{plan.name}</h3>
                    <p className="text-gray-600 text-sm">Classes + Premium Video Library</p>
                  </div>
                  {isCurrentPlan(plan) && (
                    <span className="bg-yellow-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                      Current
                    </span>
                  )}
                </div>

                <div className="mb-6">
                  <span className="text-3xl font-bold text-yellow-600">{formatINR(plan.amount)}</span>
                  <span className="text-gray-600 ml-2">per month</span>
                </div>

                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2">
                    <Check size={20} className="text-yellow-500" />
                    <span>Everything in Regular</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={20} className="text-yellow-500" />
                    <span>✨ Access to premium video library</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={20} className="text-yellow-500" />
                    <span>Watch videos on-demand anytime</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={20} className="text-yellow-500" />
                    <span>Filter by yoga type & difficulty</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={20} className="text-yellow-500" />
                    <span>Rate and comment on videos</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={20} className="text-yellow-500" />
                    <span>Unlimited downloads</span>
                  </li>
                </ul>

                <Button
                  onClick={() => handleSelectPlan(plan)}
                  disabled={isCurrentPlan(plan) || processingPlan === plan.id}
                  className="w-full bg-yellow-500 hover:bg-yellow-600 text-white"
                  variant={isCurrentPlan(plan) ? 'outline' : 'default'}
                >
                  {processingPlan === plan.id
                    ? 'Processing...'
                    : isCurrentPlan(plan)
                      ? 'Current Plan'
                      : 'Upgrade Now'}
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="bg-gray-50 rounded-lg p-8">
          <h2 className="text-2xl font-bold mb-6">Frequently Asked Questions</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold mb-2">Can I change my plan?</h3>
              <p className="text-gray-600">Yes, you can upgrade or downgrade your plan anytime. Your changes will take effect immediately.</p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Is there a free trial?</h3>
              <p className="text-gray-600">Yes, you can try our Regular plan for free for 1 month to see if it's right for you.</p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Can I cancel anytime?</h3>
              <p className="text-gray-600">Absolutely! You can cancel your subscription at any time with no cancellation fees.</p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">What's the difference?</h3>
              <p className="text-gray-600">Regular gives you access to live classes. Premium adds unlimited access to our video library with exclusive content.</p>
            </div>
          </div>
        </div>
      </div>

      {/* UPI QR Modal */}
      <Dialog open={showUPIModal} onOpenChange={setShowUPIModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Pay with UPI</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {selectedPlan && (
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600">Plan: <strong>{selectedPlan.name}</strong></p>
                <p className="text-lg font-bold text-blue-600 mt-2">
                  {formatINR(selectedPlan.amount)}
                </p>
                <p className="text-xs text-gray-600 mt-2">UPI ID: <strong>{STATIC_UPI_ID}</strong></p>
              </div>
            )}

            {upiString && (
              <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-center">
                  <QRCodeCanvas
                    id="upi-qr-code"
                    value={upiString}
                    size={256}
                    level="H"
                    includeMargin={true}
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={downloadQRCode}
                    variant="outline"
                    className="flex-1"
                  >
                    <Download size={16} className="mr-2" />
                    Download
                  </Button>
                  <Button
                    onClick={handleConfirmUPIPayment}
                    disabled={processingPlan === selectedPlan.id}
                    className="flex-1"
                  >
                    {processingPlan === selectedPlan.id ? 'Processing...' : 'Confirm Payment'}
                  </Button>
                </div>

                <p className="text-xs text-gray-600 text-center">
                  Scan this QR code with your UPI app to complete the payment
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PricingPlans;
