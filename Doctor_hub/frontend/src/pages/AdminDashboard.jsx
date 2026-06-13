import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import axiosInstance from '../services/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { CheckCircle, XCircle, DollarSign } from 'lucide-react';

const AdminDashboard = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(null);

  useEffect(() => {
    fetchPendingPayments();
  }, []);

  const fetchPendingPayments = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/payments/pending');
      if (response.data.success) {
        setPayments(response.data.data || []);
      }
    } catch (error) {
      toast.error('Failed to load pending payments');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPayment = async (paymentId, status) => {
    try {
      setVerifying(paymentId);
      const response = await axiosInstance.put(`/payments/verify/${paymentId}`, {
        status: status,
        remarks: status === 'verified' ? 'Payment verified' : 'Payment rejected',
      });

      if (response.data.success) {
        toast.success(`Payment ${status} successfully`);
        fetchPendingPayments();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to verify payment');
    } finally {
      setVerifying(null);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      {/* Header */}
      <section className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white py-12 mb-12">
        <div className="container-custom">
          <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-cyan-100">Verify and manage payments</p>
        </div>
      </section>

      <div className="container-custom">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Pending Payments</p>
                <p className="text-3xl font-bold text-yellow-600">{payments.length}</p>
              </div>
              <DollarSign size={40} className="text-yellow-200" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Total Amount</p>
                <p className="text-3xl font-bold text-green-600">
                  ₹{payments.reduce((sum, p) => sum + (p.amount || 0), 0)}
                </p>
              </div>
              <DollarSign size={40} className="text-green-200" />
            </div>
          </div>

          <div className="card">
            <div>
              <p className="text-gray-600 text-sm mb-1">Action Required</p>
              <p className="text-3xl font-bold text-cyan-600">{payments.filter(p => p.status === 'pending').length}</p>
            </div>
          </div>
        </div>

        {/* Payments Table */}
        <div className="card">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Pending Payment Verification</h2>

          {payments.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">All payments have been verified!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Patient</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Doctor</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Amount</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Date</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-gray-900">{payment.patient_name || 'N/A'}</p>
                      </td>
                      <td className="py-3 px-4 text-gray-700">
                        Dr. {payment.doctor_name || 'N/A'}
                      </td>
                      <td className="py-3 px-4 font-bold text-green-600">₹{payment.amount}</td>
                      <td className="py-3 px-4 text-gray-700">
                        {new Date(payment.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-semibold">
                          {payment.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleVerifyPayment(payment.id, 'verified')}
                            disabled={verifying === payment.id}
                            className="p-2 bg-green-100 text-green-600 rounded hover:bg-green-200 transition disabled:opacity-50"
                            title="Approve"
                          >
                            <CheckCircle size={18} />
                          </button>
                          <button
                            onClick={() => handleVerifyPayment(payment.id, 'rejected')}
                            disabled={verifying === payment.id}
                            className="p-2 bg-red-100 text-red-600 rounded hover:bg-red-200 transition disabled:opacity-50"
                            title="Reject"
                          >
                            <XCircle size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
