import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import axiosInstance from '../services/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { Calendar, Users, TrendingUp, FileText, Pill, ChevronDown, ChevronUp, CheckCircle } from 'lucide-react';

const STATUS_COLORS = {
  payment_pending: 'bg-yellow-100 text-yellow-800',
  payment_uploaded: 'bg-blue-100 text-blue-800',
  payment_verified: 'bg-cyan-100 text-cyan-800',
  confirmed: 'bg-indigo-100 text-indigo-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

const DoctorDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  // Modal states
  const [prescModal, setPrescModal] = useState(null);   // appointment object
  const [histModal, setHistModal]   = useState(null);   // appointment object
  const [submitting, setSubmitting] = useState(false);

  const [prescForm, setPrescForm] = useState({
    medicine_name: '', dosage: '', frequency: '', duration: '', instructions: '',
  });
  const [histForm, setHistForm] = useState({
    history_type: 'visit', title: '', description: '',
  });

  useEffect(() => { fetchDoctorAppointments(); }, []);

  const fetchDoctorAppointments = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/appointments/doctor-appointments');
      if (response.data.success) {
        const data = response.data.data || [];
        setAppointments(data);
        setStats({
          total: data.length,
          pending: data.filter(a => ['payment_pending','payment_uploaded','payment_verified','confirmed'].includes(a.status)).length,
          completed: data.filter(a => a.status === 'completed').length,
        });
      }
    } catch (error) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkCompleted = async (aptId) => {
    try {
      await axiosInstance.put(`/appointments/${aptId}`, { status: 'completed' });
      toast.success('Appointment marked as completed');
      fetchDoctorAppointments();
    } catch {
      toast.error('Failed to update appointment');
    }
  };

  const handleAddPrescription = async (e) => {
    e.preventDefault();
    if (!prescModal) return;
    try {
      setSubmitting(true);
      const response = await axiosInstance.post('/prescriptions', {
        appointment_id: prescModal.id,
        patient_id: prescModal.patient_id,
        ...prescForm,
      });
      if (response.data.success) {
        toast.success('✅ Prescription added (Immutable - saved permanently)');
        setPrescModal(null);
        setPrescForm({ medicine_name: '', dosage: '', frequency: '', duration: '', instructions: '' });
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add prescription');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddHistory = async (e) => {
    e.preventDefault();
    if (!histModal) return;
    try {
      setSubmitting(true);
      const response = await axiosInstance.post('/history', {
        appointment_id: histModal.id,
        patient_id: histModal.patient_id,
        ...histForm,
      });
      if (response.data.success) {
        toast.success('✅ Medical history saved (Immutable - cannot be deleted)');
        setHistModal(null);
        setHistForm({ history_type: 'visit', title: '', description: '' });
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add medical history');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <section className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white py-12 mb-12">
        <div className="container-custom">
          <h1 className="text-4xl font-bold mb-2">Doctor Dashboard</h1>
          <p className="text-cyan-100">Manage appointments, prescriptions & medical records</p>
        </div>
      </section>

      <div className="container-custom pb-12">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[
            { label: 'Total Appointments', value: stats.total, icon: <Calendar size={40} className="text-cyan-200" />, color: 'text-gray-900' },
            { label: 'Active / Pending',   value: stats.pending, icon: <TrendingUp size={40} className="text-yellow-200" />, color: 'text-yellow-600' },
            { label: 'Completed',          value: stats.completed, icon: <Users size={40} className="text-green-200" />, color: 'text-green-600' },
          ].map(s => (
            <div key={s.label} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm mb-1">{s.label}</p>
                  <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
                </div>
                {s.icon}
              </div>
            </div>
          ))}
        </div>

        {/* Appointments */}
        <div className="card">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Patient Appointments</h2>
          {appointments.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No appointments yet</p>
          ) : (
            <div className="space-y-4">
              {appointments.map((apt) => (
                <div key={apt.id} className="border border-gray-200 rounded-xl overflow-hidden">
                  {/* Row */}
                  <div className="flex flex-wrap items-center justify-between p-4 bg-white hover:bg-gray-50 transition cursor-pointer"
                       onClick={() => setExpandedId(expandedId === apt.id ? null : apt.id)}>
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 rounded-full bg-cyan-100 flex items-center justify-center text-cyan-700 font-bold">
                        {(apt.patient_name || 'P')[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{apt.patient_name || `Patient #${apt.patient_id}`}</p>
                        <p className="text-sm text-gray-500">{apt.appointment_date} at {apt.appointment_time?.slice(0,5)}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[apt.status] || 'bg-gray-100 text-gray-600'}`}>
                        {apt.status?.replace(/_/g, ' ').toUpperCase()}
                      </span>
                      <span className="font-bold text-green-600">₹{apt.consultation_fee}</span>
                      {expandedId === apt.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </div>
                  </div>

                  {/* Expanded Actions */}
                  {expandedId === apt.id && (
                    <div className="border-t border-gray-100 bg-gray-50 p-4">
                      <div className="flex flex-wrap gap-3">
                        {/* Write Prescription */}
                        <button
                          onClick={() => setPrescModal(apt)}
                          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-semibold"
                        >
                          <Pill size={16} />
                          <span>Write Prescription</span>
                        </button>

                        {/* Add Medical History */}
                        <button
                          onClick={() => setHistModal(apt)}
                          className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-sm font-semibold"
                        >
                          <FileText size={16} />
                          <span>Add Medical History</span>
                        </button>

                        {/* Mark Completed */}
                        {apt.status !== 'completed' && apt.status !== 'cancelled' && (
                          <button
                            onClick={() => handleMarkCompleted(apt.id)}
                            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-semibold"
                          >
                            <CheckCircle size={16} />
                            <span>Mark Completed</span>
                          </button>
                        )}
                      </div>
                      {apt.symptoms && (
                        <p className="mt-3 text-sm text-gray-600"><span className="font-semibold">Symptoms:</span> {apt.symptoms}</p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Prescription Modal ── */}
      {prescModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Write Prescription</h2>
            <p className="text-sm text-gray-500 mb-5">For: <span className="font-semibold">{prescModal.patient_name || `Patient #${prescModal.patient_id}`}</span> — {prescModal.appointment_date}</p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 text-sm text-amber-800">
              ⚠️ Prescriptions are <strong>immutable</strong> — once saved, they cannot be deleted or edited.
            </div>
            <form onSubmit={handleAddPrescription} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Medicine Name *</label>
                  <input required className="input-field" placeholder="e.g. Aspirin 75mg"
                    value={prescForm.medicine_name}
                    onChange={e => setPrescForm(p => ({...p, medicine_name: e.target.value}))} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Dosage *</label>
                  <input required className="input-field" placeholder="e.g. 75mg"
                    value={prescForm.dosage}
                    onChange={e => setPrescForm(p => ({...p, dosage: e.target.value}))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Frequency</label>
                  <input className="input-field" placeholder="e.g. Once daily"
                    value={prescForm.frequency}
                    onChange={e => setPrescForm(p => ({...p, frequency: e.target.value}))} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                  <input className="input-field" placeholder="e.g. 30 days"
                    value={prescForm.duration}
                    onChange={e => setPrescForm(p => ({...p, duration: e.target.value}))} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Special Instructions</label>
                <textarea className="input-field" rows="2" placeholder="Take after meals..."
                  value={prescForm.instructions}
                  onChange={e => setPrescForm(p => ({...p, instructions: e.target.value}))} />
              </div>
              <div className="flex space-x-3 pt-2">
                <button type="button" onClick={() => setPrescModal(null)}
                  className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-semibold">
                  Cancel
                </button>
                <button type="submit" disabled={submitting}
                  className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold disabled:opacity-50">
                  {submitting ? 'Saving...' : '💊 Save Prescription'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Medical History Modal ── */}
      {histModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Add Medical History</h2>
            <p className="text-sm text-gray-500 mb-5">For: <span className="font-semibold">{histModal.patient_name || `Patient #${histModal.patient_id}`}</span> — {histModal.appointment_date}</p>
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-sm text-red-800">
              🔒 Medical history is <strong>immutable (HIPAA compliant)</strong> — records cannot be deleted or modified.
            </div>
            <form onSubmit={handleAddHistory} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Record Type *</label>
                <select required className="input-field"
                  value={histForm.history_type}
                  onChange={e => setHistForm(p => ({...p, history_type: e.target.value}))}>
                  <option value="visit">Visit</option>
                  <option value="diagnosis">Diagnosis</option>
                  <option value="symptoms">Symptoms</option>
                  <option value="treatment">Treatment</option>
                  <option value="test_result">Test Result</option>
                  <option value="allergy">Allergy</option>
                  <option value="procedure">Procedure</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                <input required className="input-field" placeholder="e.g. Chest pain checkup"
                  value={histForm.title}
                  onChange={e => setHistForm(p => ({...p, title: e.target.value}))} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                <textarea required className="input-field" rows="4"
                  placeholder="Describe findings, diagnosis, or treatment details..."
                  value={histForm.description}
                  onChange={e => setHistForm(p => ({...p, description: e.target.value}))} />
              </div>
              <div className="flex space-x-3 pt-2">
                <button type="button" onClick={() => setHistModal(null)}
                  className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-semibold">
                  Cancel
                </button>
                <button type="submit" disabled={submitting}
                  className="flex-1 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-semibold disabled:opacity-50">
                  {submitting ? 'Saving...' : '📋 Save History'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
