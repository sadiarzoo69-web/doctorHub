import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import axiosInstance from '../services/axios';
import DoctorCard from '../components/DoctorCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { Search, Filter } from 'lucide-react';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [diseaseFilter, setDiseaseFilter] = useState('');
  const [treatmentFilter, setTreatmentFilter] = useState('');
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDoctors();
  }, []);

  useEffect(() => {
    filterDoctors();
  }, [doctors, searchQuery, diseaseFilter, treatmentFilter]);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/doctors');
      if (response.data.success) {
        setDoctors(response.data.data || []);
      }
    } catch (error) {
      toast.error('Failed to load doctors');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filterDoctors = () => {
    let filtered = doctors;

    if (searchQuery) {
      filtered = filtered.filter(doc =>
        doc.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.specialization?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (diseaseFilter) {
      filtered = filtered.filter(doc =>
        doc.disease_type?.toLowerCase().includes(diseaseFilter.toLowerCase())
      );
    }

    if (treatmentFilter) {
      filtered = filtered.filter(doc =>
        doc.treatment_type === treatmentFilter
      );
    }

    setFilteredDoctors(filtered);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      try {
        const response = await axiosInstance.get(`/doctors/search?q=${searchQuery}`);
        if (response.data.success) {
          setDoctors(response.data.data || []);
        }
      } catch (error) {
        toast.error('Search failed');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <section className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white py-12">
        <div className="container-custom">
          <h1 className="text-4xl font-bold mb-4">Find Our Doctors</h1>
          <p className="text-cyan-100">Browse and book appointments with expert healthcare professionals</p>
        </div>
      </section>

      <div className="container-custom py-12">
        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="mb-6">
            <div className="relative">
              <input
                type="text"
                placeholder="Search by doctor name or specialization..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field pr-12"
              />
              <button
                type="submit"
                className="absolute right-3 top-3 text-cyan-600 hover:text-cyan-700"
              >
                <Search size={20} />
              </button>
            </div>
          </form>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Disease</label>
              <input
                type="text"
                placeholder="e.g., Fever, Asthma"
                value={diseaseFilter}
                onChange={(e) => setDiseaseFilter(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Treatment Type</label>
              <select
                value={treatmentFilter}
                onChange={(e) => setTreatmentFilter(e.target.value)}
                className="input-field"
              >
                <option value="">All Types</option>
                <option value="Allopathic">Allopathic</option>
                <option value="Homeopathic">Homeopathic</option>
                <option value="Herbal">Herbal</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setDiseaseFilter('');
                  setTreatmentFilter('');
                  fetchDoctors();
                }}
                className="w-full btn-secondary py-2 rounded-lg"
              >
                Reset Filters
              </button>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-gray-700">
            <span className="font-semibold">{filteredDoctors.length}</span> doctors found
          </p>
        </div>

        {/* Loading State */}
        {loading ? (
          <LoadingSpinner fullScreen />
        ) : filteredDoctors.length === 0 ? (
          <div className="text-center py-16">
            <Filter size={48} className="text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No doctors found</h3>
            <p className="text-gray-500 mb-6">Try adjusting your search or filter criteria</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setDiseaseFilter('');
                setTreatmentFilter('');
                fetchDoctors();
              }}
              className="btn-primary"
            >
              View All Doctors
            </button>
          </div>
        ) : (
          /* Doctor Cards Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDoctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Doctors;
