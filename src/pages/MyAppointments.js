import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Calendar, Clock, User, XCircle, CheckCircle, AlertCircle, RefreshCw, ChevronLeft } from 'lucide-react';
import RescheduleModal from '../component/RescheduleModal';
import CancelConfirmModal from '../component/CancelConfirmModal';
import './MyAppointments.css';

const MyAppointments = () => {
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [rescheduleAppt, setRescheduleAppt] = useState(null);
    const [cancelAppt, setCancelAppt] = useState(null);

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        try {
            const response = await api.get('/api/appointments/my-appointments/patient');
            setAppointments(response.data || []);
        } catch (err) {
            console.error("Error fetching appointments:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (appointmentId, reason) => {
        try {
            await api.put(`/api/appointments/cancel/${appointmentId}`, null, {
                params: { reason }
            });
            alert("Appointment cancelled successfully.");
            setCancelAppt(null);
            fetchAppointments(); 
        } catch (err) {
            alert(err.response?.data?.message || "Cancellation failed.");
        }
    };

    const handleReschedule = async (appointmentId, newSlotId, reason) => {
        try {
            await api.put(`/api/appointments/reschedule/${appointmentId}/${newSlotId}`, null, {
                params: { reason }
            });
            alert("Appointment rescheduled successfully.");
            setRescheduleAppt(null);
            fetchAppointments();
        } catch (err) {
            alert(err.response?.data?.message || "Reschedule failed.");
        }
    };

    if (loading) return <div className="loading-container">Loading your health schedule...</div>;

    return (
        <div className="appt-page-container">
            <button className="back-btn" onClick={() => navigate('/home')}>
                <ChevronLeft size={20} /> Back to Home
            </button>
            <h1 className="page-header">My Medical Appointments</h1>
            
            <div className="appt-grid">
                {appointments.length > 0 ? (
                    appointments.map((appt) => (
                        <div key={appt.id} className={`appt-card ${appt.status.toLowerCase()}`}>
                            <div className="appt-status-row">
                                <span className={`status-label ${appt.status.toLowerCase()}`}>
                                    {appt.status}
                                </span>
                                <span className="appt-id-tag">REF: #{appt.id}</span>
                            </div>

                            <div className="appt-main-content">
                                <div className="doc-profile-section">
                                    <div className="doc-avatar-box">
                                        <User size={22} />
                                    </div>
                                    <div className="doc-name-details">
                                        {/* FIX: Use availability.doctor because the direct appt.doctor 
                                            field is blocked by @JsonIgnore in your Java entity.
                                        */}
                                        <h3>
                                            Dr. {appt.availability?.doctor?.name || appt.doctor?.name || "Information Unavailable"}
                                        </h3>
                                        <p>
                                            {appt.availability?.doctor?.specialization || appt.doctor?.specialization || "General Medicine"}
                                        </p>
                                    </div>
                                </div>

                                <div className="appt-divider"></div>

                                <div className="appt-timing-box">
                                    <div className="timing-item">
                                        <Calendar size={16} />
                                        <span>{appt.availability?.availableDate}</span>
                                    </div>
                                    <div className="timing-item">
                                        <Clock size={16} />
                                        <span className="full-time-range">
                                            {appt.availability?.startTime?.slice(0, 5)} — {appt.availability?.endTime?.slice(0, 5)}
                                        </span>
                                    </div>
                                </div>

                                {appt.status === "Cancelled" && appt.comments && (
                                    <div className="reason-note">
                                        <AlertCircle size={14} />
                                        <p>{appt.comments}</p>
                                    </div>
                                )}
                            </div>

                            <div className="appt-card-footer">
                                {appt.status === "Scheduled" && (
                                    <>
                                        <button 
                                            className="reschedule-btn" 
                                            onClick={() => setRescheduleAppt(appt)}
                                        >
                                            <RefreshCw size={18} /> Reschedule
                                        </button>
                                        <button 
                                            className="cancel-btn-primary" 
                                            onClick={() => setCancelAppt(appt)}
                                        >
                                            <XCircle size={18} /> Cancel
                                        </button>
                                    </>
                                )}
                                
                                {appt.status === "Completed" && (
                                    <div className="completed-status-tag">
                                        <CheckCircle size={18} /> Visit Successful
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="no-appts-state">
                        <Calendar size={50} />
                        <p>No medical appointments scheduled yet.</p>
                    </div>
                )}
            </div>
            {rescheduleAppt && (
                <RescheduleModal
                    appointment={rescheduleAppt}
                    onReschedule={handleReschedule}
                    onClose={() => setRescheduleAppt(null)}
                />
            )}
            {cancelAppt && (
                <CancelConfirmModal
                    appointment={cancelAppt}
                    onCancel={handleCancel}
                    onClose={() => setCancelAppt(null)}
                />
            )}
        </div>
    );
};

export default MyAppointments;