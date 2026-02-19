import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import Navigation from '../components/Navigation';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('checking');
  const [transaction, setTransaction] = useState(null);
  const navigate = useNavigate();
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (!sessionId) {
      navigate('/pricing');
      return;
    }

    let attempts = 0;
    const maxAttempts = 10;
    const pollInterval = 1000;

    const checkPaymentStatus = async () => {
      if (attempts >= maxAttempts) {
        setStatus('timeout');
        return;
      }

      try {
        const response = await axios.get(`/payments/status/${sessionId}`);
        setTransaction(response.data);
        
        // Check if payment is successful
        if (response.data.payment_status === 'paid' || response.data.payment_status === 'completed') {
          // Small delay to show processing
          setTimeout(() => setStatus('success'), 500);
        } else if (response.data.payment_status === 'failed' || response.data.payment_status === 'expired') {
          setStatus('failed');
        } else if (response.data.payment_status === 'cancelled') {
          setStatus('failed');
        } else {
          // Still pending, poll again
          attempts++;
          setTimeout(checkPaymentStatus, pollInterval);
        }
      } catch (error) {
        console.error('Error checking payment:', error);
        if (attempts < maxAttempts - 1) {
          attempts++;
          setTimeout(checkPaymentStatus, pollInterval);
        } else {
          setStatus('error');
        }
      }
    };

    // Start checking immediately
    checkPaymentStatus();
  }, [sessionId, navigate]);

  return (
    <div className="min-h-screen bg-background" data-testid="payment-success-page">
      <Navigation />
      
      <section className="pt-32 pb-24">
        <div className="max-w-2xl mx-auto px-6">
          <div className="bg-white rounded-2xl shadow-hover p-12 text-center">
            {status === 'checking' && (
              <div data-testid="payment-checking">
                <Loader2 className="w-16 h-16 text-primary mx-auto mb-6 animate-spin" />
                <h1 className="text-3xl font-heading text-foreground mb-4">Processing Payment...</h1>
                <p className="text-foreground-muted">Please wait while we confirm your payment.</p>
              </div>
            )}

            {status === 'success' && (
              <div data-testid="payment-success">
                <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-6" />
                <h1 className="text-3xl font-heading text-foreground mb-4">Payment Successful!</h1>
                <p className="text-foreground-muted mb-8">
                  Thank you for subscribing to {transaction?.plan_name}. Your payment of ${transaction?.amount} ({new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Math.round((transaction?.amount || 0) * 83))}) has been processed.
                </p>
                <div className="space-y-4">
                  <Button onClick={() => navigate('/student/dashboard')} className="w-full rounded-full" data-testid="go-to-dashboard-button">
                    Go to Dashboard
                  </Button>
                  <Button onClick={() => navigate('/')} variant="outline" className="w-full rounded-full">
                    Back to Home
                  </Button>
                </div>
              </div>
            )}

            {(status === 'failed' || status === 'error' || status === 'timeout') && (
              <div data-testid="payment-failed">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="text-3xl text-red-500">✕</span>
                </div>
                <h1 className="text-3xl font-heading text-foreground mb-4">Payment Failed</h1>
                <p className="text-foreground-muted mb-8">
                  We couldn't process your payment. Please try again.
                </p>
                <Button onClick={() => navigate('/pricing')} className="w-full rounded-full">
                  Try Again
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default PaymentSuccess;