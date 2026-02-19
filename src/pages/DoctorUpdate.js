import React, { useState, useEffect } from 'react';
import api from '../services/api';
import './UpdateProfile.css';

const DoctorUpdate = () => {
    const [formData, setFormData] = useState({
        id: '',
        name: '',
        phone: '',
        email: '',
        specialization: '',
        experienceYears: '',
        bio: ''
    });

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('currentUser'));
        if (user) setFormData(user); // Pre-fill with existing Doctor data
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            // Using the same endpoint structure as the Patient update
            const response = await api.put(`/users/update/${formData.id}`, formData);
            localStorage.setItem('currentUser', JSON.stringify(response.data));
            alert("Doctor Professional Profile Updated!");
        } catch (err) {
            // Safe string extraction to prevent the "Objects are not valid" crash
            alert(err.response?.data?.message || "Update failed");
        }
    };
    
    return (
        <div className="profile-container"> {/* Centers the card */}
            <div className="profile-card">
                <h2>Doctor Professional Profile</h2>
                <form onSubmit={handleUpdate} className="profile-grid">
                    
                    {/* Row 1 */}
                    <div className="form-group">
                        <label>Full Name</label>
                        <input name="name" className="profile-input" value={formData.name || ''} onChange={handleChange} />
                    </div>

                    <div className="form-group">
                        <label>Specialization</label>
                        <input name="specialization" className="profile-input" value={formData.specialization || ''} onChange={handleChange} />
                    </div>

                    {/* Row 2 */}
                    <div className="form-group">
                        <label>Experience (Years)</label>
                        <input type="number" name="experienceYears" className="profile-input" value={formData.experienceYears || ''} onChange={handleChange} />
                    </div>

                    <div className="form-group">
                        <label>Contact Phone</label>
                        <input name="phone" className="profile-input" value={formData.phone || ''} onChange={handleChange} />
                    </div>

                    {/* Full Width Row */}
                    <div className="form-group full-width">
                        <label>Professional Biography</label>
                        <textarea 
                            name="bio" 
                            className="profile-input" 
                            rows="5" 
                            value={formData.bio || ''} 
                            onChange={handleChange} 
                        />
                    </div>

                    <button type="submit" className="save-button">Save Doctor Credentials</button>
                </form>
            </div>
        </div>
    );
};

export default DoctorUpdate;