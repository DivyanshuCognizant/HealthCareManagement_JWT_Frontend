import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, X, Calendar, Lock, User, LogOut, Clock } from 'lucide-react';
import NotificationBell from '../component/NotificationBell';
import './Home.css';

const DoctorDashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    useEffect(() => {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser && storedUser !== "undefined") {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    const navigateTo = (path) => {
        setIsMenuOpen(false);
        navigate(path);
    };

    // Safe formatting for the avatar and name
    const displayName = user?.name || "Doctor";
    const userInitial = displayName.charAt(0).toUpperCase();

    return (
        <div className={`home-container ${isMenuOpen ? 'blur-active' : ''}`}>
            
            {/* --- 1. SIDEBAR --- */}
            <div className={`sidebar-overlay ${isMenuOpen ? 'active' : ''}`} onClick={() => setIsMenuOpen(false)}></div>
            
            <div className={`sidebar-menu ${isMenuOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <h3>Doctor Portal</h3>
                    <button className="close-btn" onClick={() => setIsMenuOpen(false)}>
                        <X size={24} />
                    </button>
                </div>

                <div className="sidebar-content">
                    <div className="user-info-card">
                        <div className="avatar-circle">{userInitial}</div>
                        <div>
                            <p className="user-name">Dr. {displayName}</p>
                            <p className="user-role">{user?.specialization || "Medical Specialist"}</p>
                        </div>
                    </div>

                    <nav className="sidebar-links">
                        <button onClick={() => navigateTo('/profile-setup')} className="sidebar-item">
                            <User size={20} /> Update profile
                        </button>
                        <button onClick={() => navigateTo('/doctor/availability')} className="sidebar-item">
                            <Clock size={20} /> Manage Slots
                        </button>
                        <button onClick={() => navigateTo('/doctor-appointments')} className="sidebar-item">
                            <Calendar size={20} /> My Appointments
                        </button>
                        <button onClick={() => navigateTo('/change-password')} className="sidebar-item">
                            <Lock size={20} /> Change Password
                        </button>
                    </nav>

                    <button onClick={handleLogout} className="sidebar-logout">
                        <LogOut size={20} /> Logout
                    </button>
                </div>
            </div>

            {/* --- 2. NAVBAR (Search Removed) --- */}
            <nav className="navbar">
                <div className="nav-left-group">
                    <button className="menu-trigger-btn" onClick={() => setIsMenuOpen(true)}>
                        <Menu size={28} color="#0f172a" />
                    </button>
                    <div className="nav-logo" onClick={() => navigate('/profile-setup')}>
                        Pulse<span>Book</span>
                    </div>
                </div>

                {/* Empty space where search used to be to keep logo left and profile right */}
                <div className="nav-spacer" style={{ flex: 1 }}></div>

                <div className="nav-auth-group">
                    <div className="user-profile-nav">
                        <NotificationBell />
                        <span className="user-name-text">Welcome, Dr. {displayName}</span>
                    </div>
                </div>
            </nav>

            {/* --- 3. MAIN CONTENT --- */}
            <main className="main-hero">
                <div className="hero-content">
                    <h1 className="hero-title">Doctor <span className="text-gradient">Update profile.</span></h1>
                    <p className="hero-subtitle">Manage your schedule, view upcoming appointments, and update your availability in real-time.</p>
                </div>

                <div className="content-container">
                    <div className="features-grid">
                        {/* New Availability Card */}
                        <div className="feature-card blue-tint" onClick={() => navigate('/doctor/availability')}>
                            <div className="icon-circle icon-blue">⏰</div>
                            <h3>Set Availability</h3>
                            <p>Open or close time slots for patient bookings and manage your weekly schedule.</p>
                        </div>
                        <div className="feature-card green-tint" onClick={() => navigate('/my-slots')}>
                            <div className="icon-circle icon-green">📅</div>
                            <h3>Your Slots</h3>
                            <p>My available consultation timings </p>
                        </div>
                        <div className="feature-card amber-tint" onClick={() => navigate('/profile-setup')}>
                            <div className="icon-circle icon-amber">🩺</div>
                            <h3>My Profile</h3>
                            <p>Update your bio, specialization, and professional consultation fees.</p>
                        </div>
                    </div>

                    <div className="trust-strip-container">
                        <div className="trust-strip">
                            <span>Manage your practice efficiently with PulseBook Provider Tools.</span>
                        </div>
                    </div>
                </div>
            </main>

            {/* --- 4. FULL WIDTH FOOTER (Stacked) --- */}
            <footer className="home-footer">
                <div className="footer-inner">
                    <div className="footer-brand">
                        <h2 className="footer-logo">Pulse<span>Book</span></h2>
                        <p className="footer-tagline">Your trusted healthcare partner.</p>
                    </div>
                    <div className="footer-stack" style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#3b82f6', fontWeight: 700 }}>Provider Support</span>
                        <a href="mailto:support@pulsebook.com" style={{ color: '#fff', textDecoration: 'none' }}>support@pulsebook.com</a>
                    </div>
                    <div style={{ width: '80%', height: '1px', background: 'rgba(148, 163, 184, 0.2)', margin: '20px 0' }}></div>
                    <p style={{ color: '#64748b', fontSize: '0.85rem' }}>© {new Date().getFullYear()} PulseBook. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
};

export default DoctorDashboard;