import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, User, LogOut, Search, Bell } from 'lucide-react';
import NotificationBell from '../component/NotificationBell';
import './Home.css';
import './DoctorSearch.css';
 
const DoctorSearch = () => {
    const navigate = useNavigate();
    const location = useLocation();
   
    const [doctors, setDoctors] = useState([]);
    const [doctorSlots, setDoctorSlots] = useState({});
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
 
    useEffect(() => {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser && storedUser !== "undefined" && storedUser !== "null") {
            try {
                setCurrentUser(JSON.parse(storedUser));
            } catch (e) {
                console.error("Failed to parse user", e);
            }
        }
 
        const params = new URLSearchParams(location.search);
        const initialQuery = params.get('query') || "";
       
        setSearchTerm(initialQuery);
        fetchDoctors(initialQuery);
    }, [location.search]);
 
    const fetchDoctors = async (queryValue) => {
        if (!queryValue.trim()) {
            setDoctors([]);
            return;
        }
 
        setLoading(true);
        try {
            const response = await api.get(`/api/search/specialty?query=${queryValue}`);
            const doctorsList = response.data || [];
            setDoctors(doctorsList);
            
            // Fetch slots for each doctor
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
            console.error("Backend Retrieval Error:", err);
            setDoctors([]);
        } finally {
            setLoading(false);
        }
    };
 
    // Debounce search input
    useEffect(() => {
        const timer = setTimeout(() => {
            const currentUrlQuery = new URLSearchParams(location.search).get('query') || "";
            if (searchTerm !== currentUrlQuery && searchTerm.trim() !== "") {
                fetchDoctors(searchTerm);
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);
 
    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };
 
    return (
        <div className={`home-container ${isMenuOpen ? 'blur-active' : ''}`}>
           
            {/* --- SIDEBAR --- */}
            <div className={`sidebar-overlay ${isMenuOpen ? 'active' : ''}`} onClick={() => setIsMenuOpen(false)}></div>
            <div className={`sidebar-menu ${isMenuOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <h3>Menu</h3>
                    <button className="close-btn" onClick={() => setIsMenuOpen(false)}><X size={24} /></button>
                </div>
                {currentUser && (
                    <div className="sidebar-content">
                        <div className="user-info-card">
                            <div className="avatar-circle">{currentUser?.name?.charAt(0) || "U"}</div>
                            <div>
                                <p className="user-name">{currentUser.name || "User"}</p>
                                <p className="user-role">{currentUser.role || "Patient"}</p>
                            </div>
                        </div>
                        <nav className="sidebar-links">
                            <button onClick={() => navigate(currentUser.role === 'DOCTOR' ? '/doctor-dashboard' : '/home')} className="sidebar-item">
                                <User size={20} /> Dashboard
                            </button>
                        </nav>
                        <button onClick={handleLogout} className="sidebar-logout"><LogOut size={20} /> Logout</button>
                    </div>
                )}
            </div>
 
            {/* --- NAVBAR --- */}
            <nav className="navbar">
                <div className="nav-left-group">
                    <button className="menu-trigger-btn" onClick={() => setIsMenuOpen(true)}>
                        <Menu size={28} color="#0f172a" />
                    </button>
                    <div className="nav-logo" onClick={() => navigate('/home')}>Pulse<span>Book</span></div>
                </div>
                <div className="nav-auth-group">
                    {currentUser && (
                        <>
                            <NotificationBell />
                            <span className="user-name-text">Hi, {currentUser.name}</span>
                        </>
                    )}
                </div>
            </nav>
 
            {/* --- SEARCH UI --- */}
            <main className="main-hero">
                <div className="hero-content">
                    <h1 className="hero-title">Find Your <span className="text-gradient">Specialist.</span></h1>
                    <p className="hero-subtitle">Enter a specialty to see available doctors.</p>
                </div>
 
                <div className="search-section-ui">
                    <div className="doctor-search-input-wrapper">
                        <Search className="search-icon-inside" size={22} />
                        <input
                            type="text"
                            className="doctor-search-input"
                            placeholder="e.g. Cardiologist, Neurosurgeon..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
 
                    {loading ? (
                        <div style={{textAlign: 'center', marginTop: '40px'}}>
                            <p className="loader">Querying Database...</p>
                        </div>
                    ) : (
                        <div className="doctor-results-grid">
                            {doctors.length > 0 ? (
                                doctors.map(doc => (
                                    <div key={doc.id} className="doctor-card-item blue-tint">
                                        <div className="icon-circle icon-blue">👨‍⚕️</div>
                                        <h3>{doc.name || "Dr. Verified"}</h3>
                                        <span className="spec-badge">
                                            {doc.specialization || "General Medicine"}
                                        </span>
                                        <p className="email-text">{doc.email}</p>
                                       
                                        <button
                                            className={`nav-btn login-link ${doctorSlots[doc.id] === 0 ? 'disabled-btn' : ''}`}
                                            style={{width: '100%', marginTop: '15px'}}
                                            onClick={() => doctorSlots[doc.id] > 0 && navigate(`/booking?doctorId=${doc.id}`)}
                                            disabled={doctorSlots[doc.id] === 0}
                                        >
                                            {doctorSlots[doc.id] === 0 ? 'Not Available' : 'View Availability'}
                                        </button>
                                    </div>
                                ))
                            ) : (
                                <div className="no-results" style={{gridColumn: '1/-1', textAlign: 'center'}}>
                                    <p>{searchTerm ? `No results found for "${searchTerm}"` : "Search for a specialist above"}</p>
                                    {searchTerm && (
                                        <p style={{fontSize: '0.9rem', color: '#94a3b8', marginTop: '10px'}}>
                                            Note: Doctors not available.
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </main>
 
            <footer className="home-footer">
                <div className="footer-inner">
                    <div className="footer-brand">
                        <h2 className="footer-logo">Pulse<span>Book</span></h2>
                    </div>
                    <p style={{color: '#64748b', fontSize: '0.8rem'}}>
                        © {new Date().getFullYear()} PulseBook. All rights reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
};
 
export default DoctorSearch;