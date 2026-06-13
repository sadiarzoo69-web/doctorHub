import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import axiosInstance from '../services/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { FileText, Calendar, User } from 'lucide-react';

const MedicalHistory = () => {
  const { isAuthenticated } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      fetchMedicalHistory();
    }
  }, [isAuthenticated]);

  const fetchMedicalHistory = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/history/my-history');
      if (response.data.success) {
        setHistory(response.data.data || []);
      }
    } catch (error) {
      toast.error('Failed to load medical history');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Please login to view your medical history</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      {/* Header */}
      <section className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white py-12 mb-12">
        <div className="container-custom">
          <h1 className="text-4xl font-bold mb-2">Medical History</h1>
          <p className="text-cyan-100">Your confidential medical records</p>
        </div>
      </section>

      <div className="container-custom">
        {loading ? (
          <LoadingSpinner fullScreen />
        ) : history.length === 0 ? (
          <div className="text-center py-16 card">
            <FileText size={48} className="text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No medical history</h3>
            <p className="text-gray-500">Your medical records will appear here after doctor visits</p>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((record) => (
              <div key={record.id} className="card hover:shadow-lg transition">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{record.title || record.history_type}</h3>
                    {record.doctor_name && (
                      <p className="text-sm text-cyan-600 flex items-center space-x-1 mt-1">
                        <User size={16} />
                        <span>Dr. {record.doctor_name}</span>
                      </p>
                    )}
                  </div>
                  <span className="px-3 py-1 bg-cyan-100 text-cyan-800 rounded-full text-sm font-semibold">
                    {record.history_type?.replace('_', ' ').toUpperCase()}
                  </span>
                </div>

                {record.description && (
                  <div className="mb-4 pb-4 border-b">
                    <p className="text-gray-700">{record.description}</p>
                  </div>
                )}

                <div className="flex items-center space-x-6 text-sm text-gray-600">
                  {record.created_at && (
                    <div className="flex items-center space-x-1">
                      <Calendar size={16} />
                      <span>{new Date(record.created_at).toLocaleDateString()}</span>
                    </div>
                  )}
                  <div className="text-red-600 font-semibold">
                    🔒 Record is immutable and cannot be deleted
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicalHistory;
