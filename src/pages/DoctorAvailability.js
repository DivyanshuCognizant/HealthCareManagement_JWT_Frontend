import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Clock, Calendar, Trash2, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import './DoctorAvailability.css';

const DoctorAvailability = () => {
    const navigate = useNavigate();
    const [selectedDate, setSelectedDate] = useState('');
    const [slots, setSlots] = useState([{ startTime: '', endTime: '' }]);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [userRole, setUserRole] = useState('');

    useEffect(() => {
        const storedUser = JSON.parse(localStorage.getItem('currentUser'));
        if (storedUser?.role) {
            setUserRole(storedUser.role);
        }
    }, []);

    const addSlot = () => setSlots([...slots, { startTime: '', endTime: '' }]);

    const removeSlot = (index) => {
        const newSlots = slots.filter((_, i) => i !== index);
        setSlots(newSlots);
    };

    const handleTimeChange = (index, field, value) => {
        const newSlots = [...slots];
        newSlots[index][field] = value;
        setSlots(newSlots);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!selectedDate || slots.some(s => !s.startTime || !s.endTime)) {
            setMessage({ text: "Please fill in the date and all time slots.", type: 'error' });
            return;
        }

        const formattedPayload = slots.map(slot => ({
            availableDate: selectedDate,
            startTime: slot.startTime.length === 5 ? `${slot.startTime}:00` : slot.startTime,
            endTime: slot.endTime.length === 5 ? `${slot.endTime}:00` : slot.endTime
        }));

        try {
            await api.post('/api/availability/bulk-add', formattedPayload);
            setMessage({ text: "Availability saved successfully!", type: 'success' });
            setSlots([{ startTime: '', endTime: '' }]);
            setSelectedDate('');
        } catch (err) {
            const serverMessage = err.response?.data?.message || "Slot Overlap Detected.";
            setMessage({ text: serverMessage, type: 'error' });
        }
    };

    if (userRole !== 'DOCTOR' && userRole !== '') {
        return (
            <div className="unauthorized-msg">
                <AlertCircle color="red" size={48} />
                <h2>Access Denied</h2>
                <p>Only registered doctors can manage availability slots.</p>
                <button className="back-btn" onClick={() => navigate(-1)}>Go Back</button>
            </div>
        );
    }

    return (
        <div className="availability-page-wrapper">
            <div className="availability-card">
                <button className="back-btn-simple" onClick={() => navigate(-1)}>
                    <ArrowLeft size={18} /> Back
                </button>

                <h2><Calendar size={24} /> Manage Availability</h2>
                
                {message.text && (
                    <div className={`message-banner ${message.type}`}>
                        {message.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
                        {message.text}
                    </div>
                )}

                <div className="date-section">
                    <label>Select Work Date</label>
                    <input
                        type="date"
                        className="date-input-field"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                    />
                </div>

                <div className="slots-list">
                    {slots.map((slot, index) => (
                        <div key={index} className="slot-group-box">
                            <div className="time-grid-row">
                                <div className="form-group">
                                    <label>Start Time</label>
                                    <input
                                        type="time"
                                        className="time-input"
                                        value={slot.startTime}
                                        onChange={(e) => handleTimeChange(index, 'startTime', e.target.value)}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>End Time</label>
                                    <input
                                        type="time"
                                        className="time-input"
                                        value={slot.endTime}
                                        onChange={(e) => handleTimeChange(index, 'endTime', e.target.value)}
                                    />
                                </div>
                            </div>
                            {slots.length > 1 && (
                                <button type="button" className="btn-remove-text" onClick={() => removeSlot(index)}>
                                    <Trash2 size={16} /> Remove Slot
                                </button>
                            )}
                        </div>
                    ))}
                </div>

                <div className="action-buttons-group">
                    <button type="button" className="btn-add" onClick={addSlot}>+ Add More Slots</button>
                    <button type="button" className="btn-save-all" onClick={handleSave}>Save All Slots</button>
                </div>
            </div>
        </div>
    );
};

export default DoctorAvailability;