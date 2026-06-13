import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, Users, Stethoscope, Lock, Clock, Award } from 'lucide-react';

const Home = () => {
  const features = [
    { icon: Users, title: 'Expert Doctors', desc: 'Find and consult with experienced healthcare professionals' },
    { icon: Stethoscope, title: 'Easy Booking', desc: 'Simple and quick appointment booking process' },
    { icon: Lock, title: 'Secure Records', desc: 'Your medical history is safe and confidential' },
    { icon: Clock, title: '24/7 Access', desc: 'Access your health records anytime, anywhere' },
    { icon: Award, title: 'Quality Care', desc: 'Top-rated doctors and verified healthcare providers' },
    { icon: CheckCircle, title: 'Verified Info', desc: 'All doctor credentials are verified and authentic' },
  ];

  const steps = [
    { num: '1', title: 'Create Account', desc: 'Sign up as a patient or doctor' },
    { num: '2', title: 'Search Doctors', desc: 'Find doctors by specialty or disease' },
    { num: '3', title: 'Book Appointment', desc: 'Select date and time that works for you' },
    { num: '4', title: 'Pay & Confirm', desc: 'Upload payment screenshot for verification' },
  ];

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white py-20">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                Your Health, <span className="text-cyan-200">Our Priority</span>
              </h1>
              <p className="text-xl text-cyan-100 mb-8">
                Connect with expert doctors, manage your medical records, and get quality healthcare from the comfort of your home.
              </p>
              <div className="flex space-x-4">
                <Link to="/doctors" className="bg-white text-cyan-600 px-8 py-3 rounded-lg font-bold hover:bg-cyan-50 transition">
                  Find Doctors
                </Link>
                <Link to="/register" className="border-2 border-white text-white px-8 py-3 rounded-lg font-bold hover:bg-white hover:text-cyan-600 transition">
                  Get Started
                </Link>
              </div>
            </div>
            <div className="text-center">
              <div className="text-9xl">🏥</div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white py-12">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <h3 className="text-4xl font-bold text-cyan-600 mb-2">500+</h3>
              <p className="text-gray-600">Expert Doctors</p>
            </div>
            <div>
              <h3 className="text-4xl font-bold text-cyan-600 mb-2">50K+</h3>
              <p className="text-gray-600">Happy Patients</p>
            </div>
            <div>
              <h3 className="text-4xl font-bold text-cyan-600 mb-2">100K+</h3>
              <p className="text-gray-600">Appointments Booked</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="container-custom">
          <div className="text-center mb-16">
            <h2 className="section-title">Why Choose Doctor Hub?</h2>
            <p className="section-subtitle">Experience healthcare like never before</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="card text-center">
                  <div className="w-16 h-16 bg-cyan-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon size={32} className="text-cyan-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="container-custom">
          <div className="text-center mb-16">
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">Four simple steps to get healthcare</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, index) => (
              <div key={index} className="card text-center">
                <div className="w-12 h-12 bg-cyan-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                  {step.num}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-600 text-sm">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-cyan-600 text-white py-16">
        <div className="container-custom text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Get Started?</h2>
          <p className="text-xl text-cyan-100 mb-8">
            Join thousands of patients getting quality healthcare online
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/register" className="bg-white text-cyan-600 px-8 py-3 rounded-lg font-bold hover:bg-cyan-50 transition">
              Register Now
            </Link>
            <Link to="/doctors" className="border-2 border-white text-white px-8 py-3 rounded-lg font-bold hover:bg-white hover:text-cyan-600 transition">
              Browse Doctors
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-white font-bold mb-4">Doctor Hub</h3>
              <p>Your trusted healthcare companion</p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/doctors" className="hover:text-white">Find Doctors</Link></li>
                <li><Link to="/login" className="hover:text-white">Login</Link></li>
                <li><Link to="/register" className="hover:text-white">Register</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">About Us</a></li>
                <li><a href="#" className="hover:text-white">Blog</a></li>
                <li><a href="#" className="hover:text-white">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white">Terms & Conditions</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>&copy; 2026 Doctor Hub. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
