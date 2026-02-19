import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import './ProfileSetup.css';

const ProfileSetup = () => {
    const navigate = useNavigate();

    // 1. ROBUST USER PARSING (Prevents crashes if local storage is empty)
    const user = JSON.parse(localStorage.getItem('currentUser')) || {};
    // Fallback: if role isn't inside user object, check 'role' key directly
    const role = user.role || localStorage.getItem('role'); 

    const [formData, setFormData] = useState({
        name: user.name || '', // Pre-fill name if available
        phone: user.phone || '',
        // Doctor specific
        specialization: '',
        experienceYears: '', 
        bio: '',
        // Patient specific
        bloodGroup: '',
        gender: '',
        medicalHistory: '',
        dateOfBirth: ''
    });

    const [msg, setMsg] = useState({ text: '', type: '' });

    useEffect(() => {
        fetchCurrentProfile();
    }, []);

    const fetchCurrentProfile = async () => {
        try {
            const response = await api.get('/auth/me');
            const userData = response.data;
            setFormData({
                name: userData.name || '',
                phone: userData.phone || '',
                specialization: userData.specialization || '',
                experienceYears: userData.experienceYears || '',
                bio: userData.bio || '',
                bloodGroup: userData.bloodGroup || '',
                gender: userData.gender || '',
                medicalHistory: userData.medicalHistory || '',
                dateOfBirth: userData.dateOfBirth || ''
            });
        } catch (err) {
            console.error("Failed to fetch profile:", err);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg({ text: 'Updating profile...', type: 'info' });

        // Phone validation
        const phoneRegex = /^[0-9]{10}$/;
        if (formData.phone && !phoneRegex.test(formData.phone.replace(/[^0-9]/g, ''))) {
            setMsg({ text: "Phone number must be 10 digits", type: 'error' });
            return;
        }

        try {
            const payload = {
                ...formData,
                experienceYears: formData.experienceYears ? parseInt(formData.experienceYears) : 0
            };

            const endpoint = role === 'DOCTOR' ? '/auth/update-profile' : '/auth/update-patient';
            
            const token = localStorage.getItem('token') || user.token;
            const response = await api.put(endpoint, payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            let updatedUser = { ...user };
            
            if (response.data && typeof response.data === 'object') {
                updatedUser = { ...user, ...response.data };
            } else {
                updatedUser = { ...user, ...formData };
            }

            localStorage.setItem('currentUser', JSON.stringify(updatedUser));
            setMsg({ text: "✨ Setup Complete! Redirecting...", type: 'success' });

            setTimeout(() => {
                if (role === 'DOCTOR') {
                    window.location.href = '/doctor-dashboard';
                } else {
                    window.location.href = '/home';
                }
            }, 1000);

        } catch (err) {
            console.error("Setup Error:", err);
            const errorMsg = err.response?.data?.message || "❌ Update failed. Please check your inputs.";
            setMsg({ text: errorMsg, type: 'error' });
        }
    };

    return (
        <div className="profile-setup-container">
            <div className="profile-setup-card">
                <div className="profile-header">
                    <h2>{role === 'DOCTOR' ? '👨‍⚕️ Professional Profile' : '👤 Personal Health Profile'}</h2>
                    <p>Please complete your details to continue</p>
                </div>

                <form className="profile-form-grid" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Full Name</label>
                        <input name="name" value={formData.name} onChange={handleChange} placeholder="John Doe" required />
                    </div>
                    
                    <div className="form-group">
                        <label>Phone Number</label>
                        <input name="phone" value={formData.phone} onChange={handleChange} placeholder="+91" required />
                    </div>

                    {/* Switch fields based on role */}
                    {role === 'DOCTOR' ? (
                        <>
                            <div className="form-group">
                                <label>Specialization</label>
                                <input name="specialization" value={formData.specialization} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Experience (Years)</label>
                                <input name="experienceYears" type="number" value={formData.experienceYears} onChange={handleChange} required />
                            </div>
                            <div className="form-group full-width">
                                <label>Professional Bio</label>
                                <textarea name="bio" rows="3" value={formData.bio} onChange={handleChange} />
                            </div>
                        </>
                    ) : (
                        <>  
                            <div className="form-group">
                                <label>Date of Birth</label>
                                <input type="date" name="dateOfBirth" className="profile-input" value={formData.dateOfBirth} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label>Blood Group</label>
                                <select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} required>
                                    <option value="">Select</option>
                                    <option>A+</option><option>O+</option><option>B+</option><option>AB+</option>
                                    <option>A-</option><option>O-</option><option>B-</option><option>AB-</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Gender</label>
                                <select name="gender" value={formData.gender} onChange={handleChange} required>
                                    <option value="">Select</option>
                                    <option>Male</option><option>Female</option><option>Other</option>
                                </select>
                            </div>
                            <div className="form-group full-width">
                                <label>Medical History</label>
                                <textarea name="medicalHistory" rows="3" value={formData.medicalHistory} placeholder="Past surgeries, allergies, etc." onChange={handleChange} />
                            </div>
                        </>
                    )}

                    {/* Show Message Box if there is a message */}
                    {msg.text && (
                        <div className={`message-box ${msg.type}`} style={{
                            padding: '10px', 
                            marginTop: '10px', 
                            borderRadius: '8px',
                            textAlign: 'center',
                            background: msg.type === 'error' ? '#fee2e2' : '#dcfce7',
                            color: msg.type === 'error' ? '#ef4444' : '#16a34a'
                        }}>
                            {msg.text}
                        </div>
                    )}

                    <button type="submit" className="submit-profile-btn">Complete Setup</button>
                </form>
            </div>
        </div>
    );
};

export default ProfileSetup;