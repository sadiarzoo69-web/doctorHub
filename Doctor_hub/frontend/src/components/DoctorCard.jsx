import React from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, DollarSign } from 'lucide-react';

const DoctorCard = ({ doctor }) => {
  return (
    <Link to={`/doctor/${doctor.id}`}>
      <div className="card cursor-pointer h-full hover:shadow-xl transition transform hover:scale-105">
        {/* Doctor Avatar */}
        <div className="w-full h-32 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center mb-4">
          <span className="text-5xl">👨‍⚕️</span>
        </div>

        {/* Doctor Info */}
        <h3 className="text-xl font-bold text-gray-900 mb-2">{doctor.name}</h3>
        
        <div className="space-y-2 mb-4">
          <p className="text-cyan-600 font-medium">{doctor.specialization}</p>
          
          {doctor.disease_type && (
            <p className="text-sm text-gray-600">
              <span className="font-semibold">Treats:</span> {doctor.disease_type}
            </p>
          )}

          {doctor.treatment_type && (
            <p className="text-sm text-gray-600">
              <span className="font-semibold">Type:</span> {doctor.treatment_type}
            </p>
          )}
        </div>

        {/* Rating and Experience */}
        <div className="flex items-center justify-between mb-4 pb-4 border-b">
          <div className="flex items-center space-x-1">
            <Star size={16} className="text-yellow-400 fill-yellow-400" />
            <span className="font-bold text-gray-900">{doctor.average_rating || 4.5}</span>
            <span className="text-sm text-gray-600">({doctor.total_patients || 0} patients)</span>
          </div>
        </div>

        {/* Fee and Button */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <DollarSign size={16} className="text-green-600" />
            <span className="font-bold text-green-600">₹{doctor.consultation_fee}</span>
          </div>
          <button className="btn-primary text-sm">Book Now</button>
        </div>
      </div>
    </Link>
  );
};

export default DoctorCard;
