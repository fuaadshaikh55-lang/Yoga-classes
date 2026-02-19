import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Card } from './ui/card';

export default function AdminPaymentManagement() {
  const [pendingPayments, setPendingPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(null);
  const [rejecting, setRejecting] = useState(null);

  useEffect(() => {
    fetchPendingPayments();
  }, []);

  const fetchPendingPayments = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/payments/admin/pending');
      setPendingPayments(response.data);
    } catch (error) {
      console.error('Error fetching pending payments:', error);
      toast.error('Failed to load pending payments');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPayment = async (paymentId) => {
    try {
      setConfirming(paymentId);
      const response = await axios.post(`/payments/admin/confirm/${paymentId}`);
      toast.success('Payment confirmed successfully');
      // Remove from list
      setPendingPayments(pendingPayments.filter(p => p.id !== paymentId));
    } catch (error) {
      console.error('Error confirming payment:', error);
      toast.error(error.response?.data?.detail || 'Failed to confirm payment');
    } finally {
      setConfirming(null);
    }
  };

  const handleRejectPayment = async (paymentId) => {
    try {
      setRejecting(paymentId);
      await axios.post(`/payments/admin/reject/${paymentId}`);
      toast.success('Payment rejected successfully');
      // Remove from list
      setPendingPayments(pendingPayments.filter(p => p.id !== paymentId));
    } catch (error) {
      console.error('Error rejecting payment:', error);
      toast.error(error.response?.data?.detail || 'Failed to reject payment');
    } finally {
      setRejecting(null);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const formatAmount = (amount) => {
    return `₹${(amount * 83.5).toFixed(2)}`; // USD to INR conversion
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-600 border-r-2 border-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Pending UPI Payments</h2>
        <Button onClick={fetchPendingPayments} variant="outline">
          Refresh
        </Button>
      </div>

      {pendingPayments.length === 0 ? (
        <Card className="p-6 text-center text-gray-500">
          No pending payments
        </Card>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100 border-b">
                <th className="px-4 py-2 text-left font-semibold">Student Name</th>
                <th className="px-4 py-2 text-left font-semibold">Email</th>
                <th className="px-4 py-2 text-left font-semibold">Phone</th>
                <th className="px-4 py-2 text-left font-semibold">Plan</th>
                <th className="px-4 py-2 text-right font-semibold">Amount</th>
                <th className="px-4 py-2 text-left font-semibold">Date</th>
                <th className="px-4 py-2 text-center font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pendingPayments.map((payment) => (
                <tr key={payment.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3">
                    {payment.student_id?.full_name || 'Unknown'}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {payment.student_id?.email || '-'}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {payment.student_id?.phone || '-'}
                  </td>
                  <td className="px-4 py-3">
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                      {payment.plan_name}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {formatAmount(payment.amount)}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {formatDate(payment.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 justify-center">
                      <Button
                        onClick={() => handleConfirmPayment(payment.id)}
                        disabled={confirming === payment.id || rejecting === payment.id}
                        className="bg-green-600 hover:bg-green-700 text-white py-1 px-3 text-sm"
                      >
                        {confirming === payment.id ? 'Confirming...' : 'Confirm'}
                      </Button>
                      <Button
                        onClick={() => handleRejectPayment(payment.id)}
                        disabled={confirming === payment.id || rejecting === payment.id}
                        className="bg-red-600 hover:bg-red-700 text-white py-1 px-3 text-sm"
                      >
                        {rejecting === payment.id ? 'Rejecting...' : 'Reject'}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
