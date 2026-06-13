import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
  };

  const isActive = (path) => location.pathname === path ? 'text-cyan-600 border-b-2 border-cyan-600' : 'text-gray-700 hover:text-cyan-600';

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container-custom flex justify-between items-center py-4">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2 font-bold text-2xl text-cyan-600">
          <span>🏥</span>
          <span>Doctor Hub</span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center space-x-8">
          <Link to="/" className={`pb-2 transition ${isActive('/')}`}>Home</Link>
          <Link to="/doctors" className={`pb-2 transition ${isActive('/doctors')}`}>Doctors</Link>
          
          {isAuthenticated ? (
            <>
              {user?.role === 'patient' && (
                <>
                  <Link to="/appointments" className={`pb-2 transition ${isActive('/appointments')}`}>My Appointments</Link>
                  <Link to="/medical-history" className={`pb-2 transition ${isActive('/medical-history')}`}>My History</Link>
                </>
              )}
              
              {user?.role === 'doctor' && (
                <Link to="/doctor-dashboard" className={`pb-2 transition ${isActive('/doctor-dashboard')}`}>Dashboard</Link>
              )}
              
              {['assistant', 'admin'].includes(user?.role) && (
                <Link to="/admin-dashboard" className={`pb-2 transition ${isActive('/admin-dashboard')}`}>Dashboard</Link>
              )}
              
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-600">Hi, {user?.name?.split(' ')[0]}</span>
                <Link to="/profile" className="p-2 bg-cyan-100 rounded-full hover:bg-cyan-200 transition">
                  <User size={20} className="text-cyan-600" />
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 bg-red-100 rounded-full hover:bg-red-200 transition"
                  title="Logout"
                >
                  <LogOut size={20} className="text-red-600" />
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">Login</Link>
              <Link to="/register" className="btn-primary">Register</Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="text-gray-700 hover:text-cyan-600"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-gray-50 border-t">
          <div className="container-custom py-4 space-y-2">
            <Link to="/" className="block py-2 text-gray-700 hover:text-cyan-600" onClick={() => setIsOpen(false)}>
              Home
            </Link>
            <Link to="/doctors" className="block py-2 text-gray-700 hover:text-cyan-600" onClick={() => setIsOpen(false)}>
              Doctors
            </Link>
            
            {isAuthenticated ? (
              <>
                {user?.role === 'patient' && (
                  <>
                    <Link to="/appointments" className="block py-2 text-gray-700 hover:text-cyan-600" onClick={() => setIsOpen(false)}>
                      My Appointments
                    </Link>
                    <Link to="/medical-history" className="block py-2 text-gray-700 hover:text-cyan-600" onClick={() => setIsOpen(false)}>
                      My History
                    </Link>
                  </>
                )}
                
                {user?.role === 'doctor' && (
                  <Link to="/doctor-dashboard" className="block py-2 text-gray-700 hover:text-cyan-600" onClick={() => setIsOpen(false)}>
                    Dashboard
                  </Link>
                )}
                
                {['assistant', 'admin'].includes(user?.role) && (
                  <Link to="/admin-dashboard" className="block py-2 text-gray-700 hover:text-cyan-600" onClick={() => setIsOpen(false)}>
                    Dashboard
                  </Link>
                )}
                
                <Link to="/profile" className="block py-2 text-gray-700 hover:text-cyan-600" onClick={() => setIsOpen(false)}>
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-left py-2 text-red-600 hover:text-red-700"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="block py-2 text-cyan-600 font-semibold" onClick={() => setIsOpen(false)}>
                  Login
                </Link>
                <Link to="/register" className="block py-2 text-cyan-600 font-semibold" onClick={() => setIsOpen(false)}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
