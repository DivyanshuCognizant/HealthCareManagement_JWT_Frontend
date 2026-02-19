import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // 1. Import useNavigate
import { ArrowLeft } from 'lucide-react'; // Optional: for a nice icon
import api from '../services/api';
import './Myslots.css'; 

const MySlots = () => {
    const navigate = useNavigate(); // 2. Initialize navigate
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchSlots = async () => {
        try {
            const response = await api.get('/api/availability/my-slots');
            setSlots(response.data);
            setLoading(false);
        } catch (err) {
            console.error("Failed to fetch slots", err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSlots();
    }, []);

    return (
        <div className="myslots-container">
            <div className="myslots-card">
                {/* 3. Back Button Header */}
                <div className="card-header-actions">
                    <button className="back-btn" onClick={() => navigate(-1)}>
                        <ArrowLeft size={18} style={{ marginRight: '8px' }} />
                        Back
                    </button>
                </div>

                <header className="myslots-header">
                    <div>
                        <h2>My Published Availability</h2>
                        <p className="subtitle">Overview of your time slots currently visible to patients</p>
                    </div>
                </header>

                {loading ? (
                    <div className="loading-state">
                        <p>Syncing with your calendar...</p>
                    </div>
                ) : slots.length === 0 ? (
                    <div className="empty-state">
                        <p>No availability slots found in your records.</p>
                    </div>
                ) : (
                    <div className="slots-grid">
                        {slots.map((slot) => (
                            <div key={slot.id} className={`slot-item ${slot.booked ? 'is-booked' : 'is-available'}`}>
                                <div className="slot-header">
                                    <span className="slot-date">{slot.availableDate}</span>
                                    <span className={`status-pill ${slot.booked ? 'booked' : 'open'}`}>
                                        {slot.booked ? 'Booked' : 'Available'}
                                    </span>
                                </div>
                                
                                <div className="slot-body">
                                    <div className="time-display">
                                        <span className="time-range">
                                            {slot.startTime} — {slot.endTime}
                                        </span>
                                    </div>
                                </div>

                                <div className="slot-footer">
                                    <span className="footer-status">
                                        {slot.booked ? '✓ Appointment Confirmed' : '⌛ Open for Booking'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MySlots;