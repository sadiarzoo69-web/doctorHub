import React from 'react';
import { format } from 'date-fns';
import { Calendar, Clock, User, DollarSign, FileText } from 'lucide-react';

const AppointmentCard = ({ appointment, onCancel, onPayment }) => {
  const statusColors = {
    payment_pending: 'bg-yellow-100 text-yellow-800',
    payment_uploaded: 'bg-blue-100 text-blue-800',
    payment_verified: 'bg-green-100 text-green-800',
    confirmed: 'bg-green-100 text-green-800',
    completed: 'bg-gray-100 text-gray-800',
    cancelled: 'bg-red-100 text-red-800',
  };

  return (
    <div className="card">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Dr. {appointment.doctor_name || 'N/A'}</h3>
          <p className="text-sm text-gray-600">Patient ID: {appointment.patient_id}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColors[appointment.status] || 'bg-gray-100'}`}>
          {appointment.status?.replace('_', ' ').toUpperCase()}
        </span>
      </div>

      <div className="space-y-2 mb-4 pb-4 border-b">
        <div className="flex items-center space-x-2 text-gray-700">
          <Calendar size={16} className="text-cyan-600" />
          <span>{format(new Date(appointment.appointment_date), 'MMM dd, yyyy')}</span>
        </div>
        <div className="flex items-center space-x-2 text-gray-700">
          <Clock size={16} className="text-cyan-600" />
          <span>{appointment.appointment_time}</span>
        </div>
        {appointment.symptoms && (
          <div className="flex items-start space-x-2 text-gray-700">
            <FileText size={16} className="text-cyan-600 mt-1" />
            <span className="text-sm">{appointment.symptoms}</span>
          </div>
        )}
      </div>

      {appointment.consultation_fee && (
        <div className="flex items-center space-x-2 mb-4 text-green-600 font-semibold">
          <DollarSign size={16} />
          <span>₹{appointment.consultation_fee}</span>
        </div>
      )}

      <div className="flex space-x-2">
        {appointment.status === 'payment_pending' && onPayment && (
          <button
            onClick={() => onPayment(appointment.id)}
            className="flex-1 btn-primary text-sm"
          >
            Upload Payment
          </button>
        )}
        {['payment_pending', 'payment_uploaded'].includes(appointment.status) && onCancel && (
          <button
            onClick={() => onCancel(appointment.id)}
            className="flex-1 btn-secondary text-sm"
          >
            Cancel
          </button>
        )}
        {appointment.status === 'payment_verified' && (
          <div className="w-full text-center py-2 bg-green-100 text-green-800 rounded-lg font-semibold">
            ✓ Appointment Confirmed
          </div>
        )}
      </div>
    </div>
  );
};

export default AppointmentCard;
