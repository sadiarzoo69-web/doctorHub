import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import axiosInstance from '../services/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { Star, MapPin, DollarSign, Phone } from 'lucide-react';

const DoctorDetail = () => {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [formData, setFormData] = useState({
    clinic_id: '',
    appointment_date: '',
    appointment_time: '',
    symptoms: '',
  });

  useEffect(() => {
    fetchDoctorDetail();
  }, [id]);

  const fetchDoctorDetail = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(`/doctors/${id}`);
      if (response.data.success) {
        setDoctor(response.data.doctor);
        if (response.data.doctor.clinics?.length > 0) {
          setFormData(prev => ({ ...prev, clinic_id: response.data.doctor.clinics[0].id }));
        }
      }
    } catch (error) {
      toast.error('Failed to load doctor details');
      navigate('/doctors');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error('Please login first');
      navigate('/login');
      return;
    }

    if (user?.role !== 'patient') {
      toast.error('Only patients can book appointments');
      return;
    }

    if (!formData.appointment_date || !formData.appointment_time || !formData.clinic_id) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setBookingLoading(true);
      const response = await axiosInstance.post('/appointments', {
        doctor_id: parseInt(id),
        clinic_id: parseInt(formData.clinic_id),
        appointment_date: formData.appointment_date,
        appointment_time: formData.appointment_time,
        symptoms: formData.symptoms,
      });

      if (response.data.success) {
        toast.success('Appointment booked! Please complete the payment.');
        navigate('/appointments');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to book appointment';
      toast.error(message);
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!doctor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Doctor not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container-custom">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Doctor Info */}
          <div>
            <div className="card">
              {/* Avatar */}
              <div className="w-full h-64 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center mb-6">
                <span className="text-9xl">👨‍⚕️</span>
              </div>

              {/* Details */}
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Dr. {doctor.name}</h1>
              
              <div className="flex items-center space-x-2 mb-4">
                <Star size={20} className="text-yellow-400 fill-yellow-400" />
                <span className="font-bold">{doctor.average_rating || 4.5}</span>
                <span className="text-gray-600">({doctor.total_patients || 0} patients)</span>
              </div>

              <p className="text-cyan-600 font-semibold text-lg mb-4">{doctor.specialization}</p>

              {doctor.disease_type && (
                <p className="text-gray-700 mb-2">
                  <span className="font-semibold">Treats:</span> {doctor.disease_type}
                </p>
              )}

              {doctor.treatment_type && (
                <p className="text-gray-700 mb-4">
                  <span className="font-semibold">Treatment Type:</span> {doctor.treatment_type}
                </p>
              )}

              {doctor.qualifications && (
                <div className="mb-4">
                  <p className="font-semibold text-gray-900 mb-2">Qualifications:</p>
                  <p className="text-gray-700">{doctor.qualifications}</p>
                </div>
              )}

              {doctor.license_number && (
                <p className="text-gray-700 mb-4">
                  <span className="font-semibold">License:</span> {doctor.license_number}
                </p>
              )}

              <div className="flex items-center space-x-2 mb-2">
                <DollarSign size={16} className="text-green-600" />
                <span className="text-lg font-bold text-green-600">₹{doctor.consultation_fee}/consultation</span>
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <div>
            <div className="card">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Book an Appointment</h2>

              {!isAuthenticated ? (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <p className="text-blue-900 mb-4">Please login to book an appointment</p>
                  <button
                    onClick={() => navigate('/login')}
                    className="w-full btn-primary"
                  >
                    Go to Login
                  </button>
                </div>
              ) : user?.role !== 'patient' ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-900">Only patients can book appointments</p>
                </div>
              ) : (
                <form onSubmit={handleBookAppointment} className="space-y-4">
                  {doctor.clinics && doctor.clinics.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Select Clinic</label>
                      <select
                        name="clinic_id"
                        value={formData.clinic_id}
                        onChange={handleChange}
                        className="input-field"
                        required
                      >
                        <option value="">Choose a clinic</option>
                        {doctor.clinics.map(clinic => (
                          <option key={clinic.id} value={clinic.id}>
                            {clinic.name} - {clinic.city}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Appointment Date</label>
                    <input
                      type="date"
                      name="appointment_date"
                      value={formData.appointment_date}
                      onChange={handleChange}
                      className="input-field"
                      min={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Appointment Time</label>
                    <input
                      type="time"
                      name="appointment_time"
                      value={formData.appointment_time}
                      onChange={handleChange}
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Symptoms (Optional)</label>
                    <textarea
                      name="symptoms"
                      value={formData.symptoms}
                      onChange={handleChange}
                      placeholder="Describe your symptoms..."
                      className="input-field"
                      rows="4"
                    ></textarea>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4 my-6">
                    <p className="text-sm text-gray-700">
                      <span className="font-semibold">Consultation Fee:</span> ₹{doctor.consultation_fee}
                    </p>
                    <p className="text-sm text-gray-600 mt-2">
                      You will need to upload a payment screenshot after booking.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="w-full btn-primary py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {bookingLoading ? <LoadingSpinner size="sm" /> : 'Book Appointment'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDetail;
