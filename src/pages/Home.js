import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Menu, X, Calendar, Lock, User, LogOut, FileText } from 'lucide-react';
import NotificationBell from '../component/NotificationBell';
import api from '../services/api';
import './Home.css';

const Home = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [doctors, setDoctors] = useState([]);
    const [filteredDoctors, setFilteredDoctors] = useState([]);
    const [doctorSlots, setDoctorSlots] = useState({});
    const [selectedSpecialization, setSelectedSpecialization] = useState('all');
    const [sortBy, setSortBy] = useState('name');
    const [specializations, setSpecializations] = useState([]);
    useEffect(() => {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser && storedUser !== "undefined" && storedUser !== "null") {
            try {
                setUser(JSON.parse(storedUser));
            } catch (e) {
                console.error("Failed to parse user", e);
            }
        }
        fetchDoctors();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        setUser(null);
        navigate('/');
    };

    const fetchDoctors = async () => {
        try {
            const response = await api.get('/auth/doctors');
            const doctorsList = response.data.filter(d => d.enabled);
            setDoctors(doctorsList);
            setFilteredDoctors(doctorsList);
            
            // Extract unique specializations
            const specs = [...new Set(doctorsList.map(d => d.specialization).filter(Boolean))];
            setSpecializations(specs);

            // Fetch slot availability for each doctor
            const slotsData = {};
            for (const doc of doctorsList) {
                try {
                    const slotsRes = await api.get(`/api/availability/view/${doc.id}`);
                    slotsData[doc.id] = (slotsRes.data || []).filter(s => !s.booked).length;
                } catch (err) {
                    slotsData[doc.id] = 0;
                }
            }
            setDoctorSlots(slotsData);
        } catch (err) {
            console.error("Failed to fetch doctors:", err);
        }
    };

    useEffect(() => {
        let result = [...doctors];
        
        // Filter by specialization
        if (selectedSpecialization !== 'all') {
            result = result.filter(d => d.specialization === selectedSpecialization);
        }
        
        // Sort
        if (sortBy === 'experience') {
            result.sort((a, b) => (b.experienceYears || 0) - (a.experienceYears || 0));
        } else {
            result.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        }
        
        setFilteredDoctors(result);
    }, [selectedSpecialization, sortBy, doctors]);

    const handleSearch = (e) => {
        if (e.key === 'Enter' && searchQuery.trim() !== "") {
            navigate(`/doctor-search?query=${encodeURIComponent(searchQuery)}`);
        }
    };

    const navigateTo = (path) => {
        setIsMenuOpen(false);
        navigate(path);
    };



    return (
        <div className={`home-container ${isMenuOpen ? 'blur-active' : ''}`}>
            {/* --- 1. THE SIDEBAR DRAWER --- */}
            <div className={`sidebar-overlay ${isMenuOpen ? 'active' : ''}`} onClick={() => setIsMenuOpen(false)}></div>
            <div className={`sidebar-menu ${isMenuOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <h3>Menu</h3>
                    <button className="close-btn" onClick={() => setIsMenuOpen(false)}>
                        <X size={24} />
                    </button>
                </div>
                {user ? (
                    <div className="sidebar-content">
                        <div className="user-info-card">
                            {/* FIX: Added ?. to prevent charAt crash on null user */}
                            <div className="avatar-circle">{user?.name?.charAt(0) || "U"}</div>
                            <div>
                                {/* FIX: Added ?. for safe property access */}
                                <p className="user-name">{user?.name || "User"}</p>
                                <p className="user-role">{user?.role || "Patient"}</p>
                            </div>
                        </div>
                        <nav className="sidebar-links">
                            <button onClick={() => navigateTo(user?.role === 'DOCTOR' ? '/profile-setup' : '/profile-setup')} className="sidebar-item">
                                <User size={20} /> Update profile
                            </button>
                            <button onClick={() => navigateTo('/my-appointments')} className="sidebar-item">
                                <Calendar size={20} /> My Appointments
                            </button>
                            {user?.role === 'PATIENT' && (
                                <button onClick={() => navigateTo('/medical-history')} className="sidebar-item">
                                    <FileText size={20} /> Medical Records
                                </button>
                            )}
                            <button onClick={() => navigateTo('/change-password')} className="sidebar-item">
                                <Lock size={20} /> Change Password
                            </button>
                        </nav>
                        <button onClick={handleLogout} className="sidebar-logout">
                            <LogOut size={20} /> Logout
                        </button>
                    </div>
                ) : (
                    <div className="sidebar-content">
                        <p className="guest-msg">Please login to access menu.</p>
                        <Link to="/" className="sidebar-auth-btn">Login</Link>
                    </div>
                )}
            </div>
            {/* --- 2. NAVBAR WITH MENU ICON --- */}
            <nav className="navbar">
                <div className="nav-left-group">
                    <button className="menu-trigger-btn" onClick={() => setIsMenuOpen(true)}>
                        <Menu size={28} color="#0f172a" />
                    </button>
                    <div className="nav-logo" onClick={() => navigate('/home')}>
                        Pulse<span>Book</span>
                    </div>
                </div>
                <div className="nav-doctor-search">
                    <span className="search-icon-left">🔎︎</span>
                    <input type="text" placeholder="Search doctors..." className="doctor-search-input"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={handleSearch}
                    />
                </div>

                <div className="nav-auth-group">
                    {user ? (
                        <div className="user-profile-nav">
                            <NotificationBell />
                            <span className="user-name-text">Hi, {user?.name || "User"}</span>
                        </div>
                    ) : (
                        <>
                            <Link to="/" className="nav-btn login-link">Login</Link>

                            <Link to="/register" className="nav-btn register-link">Register</Link>

                        </>
                    )}
                </div>
            </nav>
            <main className="main-hero">
                <div className="hero-content">
                    <h1 className="hero-title">Your Health, <span className="text-gradient">Simplified.</span></h1>
                    <p className="hero-subtitle">Book appointments with top-rated verified doctors in seconds. Fast, secure, and reliable healthcare.</p>
                </div>
                <section className="bg-alt-section">
                    <div className="how-it-works">
                        <h2 className="section-heading">How it works</h2>
                        <div className="steps-container">
                            <div className="step">
                                <span className="step-num color-1">01</span>
                                <h4>Search</h4>
                                <p>Enter a name or medical specialty in the search bar above.</p>
                            </div>
                            <div className="step">
                                <span className="step-num color-2">02</span>
                                <h4>Select</h4>
                                <p>Browse verified profiles, read reviews, and check availability.</p>
                            </div>
                            <div className="step">
                                <span className="step-num color-3">03</span>
                                <h4>Book</h4>
                                <p>Schedule your visit instantly with a single click.</p>
                            </div>
                        </div>
                    </div>
                </section>
                <div className="content-container">
                    <div className="doctors-section">
                        <div className="section-header">
                            <h2>Our Verified Doctors</h2>
                            <div className="filters">
                                <select 
                                    value={selectedSpecialization} 
                                    onChange={(e) => setSelectedSpecialization(e.target.value)}
                                    className="filter-select"
                                >
                                    <option value="all">All Specializations</option>
                                    {specializations.map(spec => (
                                        <option key={spec} value={spec}>{spec}</option>
                                    ))}
                                </select>
                                <select 
                                    value={sortBy} 
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="filter-select"
                                >
                                    <option value="name">Sort by Name</option>
                                    <option value="experience">Sort by Experience</option>
                                </select>
                            </div>
                        </div>
                        <div className="doctors-grid">
                            {filteredDoctors.map(doctor => (
                                <div key={doctor.id} className="doctor-card">
                                    <div className="doctor-avatar">👨‍⚕️</div>
                                    <h3>Dr. {doctor.name}</h3>
                                    <p className="specialization">{doctor.specialization}</p>
                                    {doctor.experienceYears && (
                                        <p className="experience">{doctor.experienceYears} years experience</p>
                                    )}
                                    <button 
                                        className={`view-btn ${doctorSlots[doctor.id] === 0 ? 'disabled-btn' : ''}`}
                                        onClick={() => doctorSlots[doctor.id] > 0 && navigate(`/booking?doctorId=${doctor.id}`)}
                                        disabled={doctorSlots[doctor.id] === 0}
                                    >
                                        {doctorSlots[doctor.id] === 0 ? 'Not Available' : 'Book Appointment'}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="features-grid">
                        <div className="feature-card blue-tint">
                            <div className="icon-circle icon-blue">🛡️</div>
                            <h3>Secure Data</h3>
                            <p>Your privacy is our priority. All medical records are protected with industry-standard encryption.</p>
                        </div>
                        <div className="feature-card green-tint">
                            <div className="icon-circle icon-green">⚡</div>
                            <h3>Fast Booking</h3>
                            <p>Skip the waiting room. Access real-time calendars and book your visit in under a minute.</p>
                        </div>
                        <div className="feature-card amber-tint">
                            <div className="icon-circle icon-amber">👨‍⚕️</div>
                            <h3>Verified Experts</h3>
                            <p>We partner only with board-certified specialists to ensure you receive the highest care.</p>
                        </div>
                    </div>
                    <section className="info-section">
                        <div className="info-text-block">
                            <h3>Comprehensive Care at Your Fingertips</h3>
                            <p>
                                PulseBook bridges the gap between patients and healthcare providers.
                                From general check-ups to specialized neurological consultations, our platform
                                ensures you have the information you need to make the best health decisions.
                            </p>
                        </div>
                    </section>
                    <div className="trust-strip-container">
                        <div className="trust-strip">
                            <span>Verified Medical Care ✔ Every doctor is thoroughly vetted for your safety.</span>
                        </div>
                    </div>
                </div>
                <footer className="home-footer">
                    <div className="footer-inner">
                        <div className="footer-brand">
                            <h2 className="footer-logo">Pulse<span>Book</span></h2>
                            <p className="footer-tagline">Your trusted healthcare partner.</p>
                            </div>
                    <div className="footer-section">
                        <span className="footer-label">Technical Support:</span>
                        <a href="mailto:support@pulsebook.com" className="footer-link">support@pulsebook.com</a>
                        </div>
                    <div className="footer-section">
                        <span className="footer-label">Legal</span>
                        <div className="footer-legal-row">
                             <Link to="/terms">Terms of Service</Link>
                             <Link to="/privacy">Privacy Policy</Link>
                             </div>
                             </div>
                    <div className="footer-divider"></div>
                    <p className="footer-copyright">
                        © {new Date().getFullYear()} PulseBook. All rights reserved.</p>
                        </div>
                        </footer>
                        </main>
                        </div>

    );

};

export default Home;