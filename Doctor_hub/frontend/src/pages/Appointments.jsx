import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import axiosInstance from '../services/axios';
import AppointmentCard from '../components/AppointmentCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { Calendar } from 'lucide-react';

const Appointments = () => {
  const { user, isAuthenticated } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    transaction_id: '',
    screenshot_path: '',
    payment_method: 'manual',
  });

  useEffect(() => {
    if (isAuthenticated) {
      fetchAppointments();
    }
  }, [isAuthenticated]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/appointments/my-appointments');
      if (response.data.success) {
        setAppointments(response.data.data || []);
      }
    } catch (error) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      try {
        const response = await axiosInstance.delete(`/appointments/${appointmentId}`);
        if (response.data.success) {
          toast.success('Appointment cancelled');
          fetchAppointments();
        }
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to cancel appointment');
      }
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();

    if (!selectedAppointment) return;

    if (!paymentForm.amount || !paymentForm.transaction_id || !paymentForm.screenshot_path) {
      toast.error('Please fill in all payment fields');
      return;
    }

    try {
      setPaymentLoading(true);
      const response = await axiosInstance.post(
        `/payments/upload/${selectedAppointment.id}`,
        paymentForm
      );

      if (response.data.success) {
        toast.success('Payment uploaded successfully. Waiting for verification.');
        setSelectedAppointment(null);
        setPaymentForm({ amount: '', transaction_id: '', screenshot_path: '', payment_method: 'manual' });
        fetchAppointments();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload payment');
    } finally {
      setPaymentLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Calendar size={48} className="text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Please login to view your appointments</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      {/* Header */}
      <section className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white py-12 mb-12">
        <div className="container-custom">
          <h1 className="text-4xl font-bold mb-2">My Appointments</h1>
          <p className="text-cyan-100">Manage your scheduled consultations</p>
        </div>
      </section>

      <div className="container-custom">
        {loading ? (
          <LoadingSpinner fullScreen />
        ) : appointments.length === 0 ? (
          <div className="text-center py-16 card">
            <Calendar size={48} className="text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No appointments yet</h3>
            <p className="text-gray-500 mb-6">You haven't booked any appointments</p>
            <a href="/doctors" className="btn-primary">
              Browse Doctors
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {appointments.map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                onCancel={handleCancelAppointment}
                onPayment={(id) => {
                  setSelectedAppointment(appointment);
                  setPaymentForm({
                    amount: appointment.consultation_fee || '',
                    transaction_id: '',
                    screenshot_path: '',
                    payment_method: 'manual',
                  });
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Payment Modal */}
      {selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Upload Payment</h2>
            
            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Amount (₹)</label>
                <input
                  type="number"
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, amount: e.target.value }))}
                  placeholder="Enter amount"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Transaction ID</label>
                <input
                  type="text"
                  value={paymentForm.transaction_id}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, transaction_id: e.target.value }))}
                  placeholder="e.g., TXN123456"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                <select
                  value={paymentForm.payment_method}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, payment_method: e.target.value }))}
                  className="input-field"
                >
                  <option value="easypaisa">Easypaisa</option>
                  <option value="jazzcash">JazzCash</option>
                  <option value="bank">Bank Transfer</option>
                  <option value="upi">UPI</option>
                  <option value="card">Card</option>
                  <option value="manual">Other / Manual</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Screenshot / Reference URL</label>
                <input
                  type="text"
                  value={paymentForm.screenshot_path}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, screenshot_path: e.target.value }))}
                  placeholder="e.g. easypaisa_txn_screenshot.jpg"
                  className="input-field"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">Enter the filename or reference of your payment screenshot</p>
              </div>

              <div className="bg-blue-50 rounded-lg p-3 text-sm text-blue-900">
                <p className="font-semibold">Note:</p>
                <p>Please upload your payment screenshot to confirm the booking.</p>
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setSelectedAppointment(null)}
                  className="flex-1 btn-secondary py-2 rounded-lg"
                  disabled={paymentLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-primary py-2 rounded-lg disabled:opacity-50"
                  disabled={paymentLoading}
                >
                  {paymentLoading ? <LoadingSpinner size="sm" /> : 'Upload Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointments;
