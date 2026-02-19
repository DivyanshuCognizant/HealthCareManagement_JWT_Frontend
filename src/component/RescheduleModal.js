import React, { useState, useEffect } from 'react';
import { Calendar, X } from 'lucide-react';
import api from '../services/api';
import './RescheduleModal.css';

const RescheduleModal = ({ appointment, onReschedule, onClose }) => {
    const [availableSlots, setAvailableSlots] = useState([]);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [reason, setReason] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAvailableSlots();
    }, []);

    const fetchAvailableSlots = async () => {
        try {
            const doctorId = appointment.doctor?.id || appointment.availability?.doctor?.id;
            const response = await api.get(`/api/availability/view/${doctorId}`);
            setAvailableSlots(response.data || []);
        } catch (err) {
            console.error("Failed to fetch slots:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (selectedSlot && reason.trim()) {
            onReschedule(appointment.id, selectedSlot, reason);
        }
    };

    return (
        <div className="reschedule-overlay">
            <div className="reschedule-modal">
                <div className="reschedule-header">
                    <div className="header-content">
                        <Calendar size={24} />
                        <h2>Reschedule Appointment</h2>
                    </div>
                    <button className="close-btn" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <div className="reschedule-body">
                    <div className="current-slot">
                        <p><strong>Current:</strong> {appointment.availability?.availableDate} at {appointment.availability?.startTime?.slice(0,5)}</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Select New Slot</label>
                            {loading ? (
                                <p>Loading available slots...</p>
                            ) : availableSlots.length > 0 ? (
                                <div className="slots-grid">
                                    {availableSlots.map((slot) => (
                                        <div
                                            key={slot.id}
                                            className={`slot-card ${selectedSlot === slot.id ? 'selected' : ''}`}
                                            onClick={() => setSelectedSlot(slot.id)}
                                        >
                                            <div className="slot-date">{slot.availableDate}</div>
                                            <div className="slot-time">{slot.startTime?.slice(0,5)} - {slot.endTime?.slice(0,5)}</div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p>No available slots found</p>
                            )}
                        </div>

                        <div className="form-group">
                            <label>Reason for Rescheduling</label>
                            <textarea
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder="Enter reason..."
                                required
                            />
                        </div>

                        <div className="modal-actions">
                            <button type="button" className="btn-cancel" onClick={onClose}>
                                Cancel
                            </button>
                            <button type="submit" className="btn-submit" disabled={!selectedSlot}>
                                Reschedule
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default RescheduleModal;
