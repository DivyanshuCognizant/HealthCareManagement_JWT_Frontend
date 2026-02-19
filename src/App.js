import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// 1. IMPORT YOUR PAGES
import Register from './component/Register.js';
import Login from './component/Login.js';
import AdminDashboard from './pages/AdminDashboard.js';// New Import
// 1. Add these imports at the top of App.js
import DoctorAvailability from './pages/DoctorAvailability.js';
import DoctorDashboard from './pages/DoctorDashboard.js';
import Home from './pages/Home.js';
import ProfileSetup from './pages/ProfileSetup';
import ProtectedRoute from './component/ProtectedRoute';
import DoctorSearch from './pages/DoctorSearch.js';
import BookingPage from './pages/BookingPage.js';
import Changepassword from './pages/Changepassword.js'
import MySlots from './pages/Myslots.js';
import MYappointments from './pages/MyAppointments.js';
import DoctorAppointmentManagement from './pages/DoctorAppointmentManagement.js';
import MedicalHistory from './pages/MedicalHistory.js';

// 2. Add the routes inside your <Routes> block


function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Public Access */}
          <Route path="/register" element={<Register/>} />
          <Route path="/" element={<Login/>} />

          {/* 2. ADD THE PROTECTED ROUTES */}
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor-search" element={<DoctorSearch/>} />
          {/* Placeholder for the final piece */}
          <Route path="/doctor/availability" element={<DoctorAvailability/>} />
          <Route path="/booking" element={<BookingPage/>} />
          <Route path="/home" element={<Home/>} />
          <Route 
                    path="/profile-setup" 
                    element={
                        <ProtectedRoute>
                            <ProfileSetup />
                        </ProtectedRoute>
                    } 
                />
          <Route path="/profile-setup" element={<ProfileSetup />} />
          <Route path="/change-password" element={<Changepassword/>} />
          <Route path="/my-slots" element={<MySlots />} />
          <Route path="/my-appointments" element={<MYappointments />} />
          <Route path="/doctor-appointments" element={<DoctorAppointmentManagement />} />
          <Route path="/medical-history" element={<MedicalHistory />} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;