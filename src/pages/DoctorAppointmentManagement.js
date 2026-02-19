import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Calendar, Clock, User, XCircle, CheckCircle, ChevronLeft, AlertCircle, FileText, Stethoscope } from 'lucide-react';
import CompletionCard from '../component/CompletionCard';
import ConsultationForm from '../component/ConsultationForm';
import CancelConfirmModal from '../component/CancelConfirmModal';
import './DoctorAppointmentManagement.css';

const DoctorAppointmentManagement = () => {
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [consultationAppt, setConsultationAppt] = useState(null);
    const [cancelAppt, setCancelAppt] = useState(null);
    const [viewingHistory, setViewingHistory] = useState(null);
    const [patientHistory, setPatientHistory] = useState([]);

    useEffect(() => {
        fetchDoctorAppointments();
    }, []);

    const fetchDoctorAppointments = async () => {
        try {
            // Fetches data from the Doctor-specific schedule endpoint
            const response = await api.get('/api/appointments/my-appointments/doctor');
            setAppointments(response.data || []);
        } catch (err) {
            console.error("Error fetching doctor appointments:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (id, reason) => {
        try {
            await api.put(`/api/appointments/cancel/${id}`, null, { params: { reason } });
            alert("Appointment cancelled successfully.");
            setCancelAppt(null);
            fetchDoctorAppointments();
        } catch (err) {
            alert("Action failed: " + (err.response?.data?.message || "Server Error"));
        }
    };

    const handleComplete = async (id, diagnosis, treatment) => {
        try {
            await api.put(`/api/appointments/complete/${id}`, null, { 
                params: { diagnosis, treatment } 
            });
            alert("Appointment completed and medical history updated.");
            setSelectedAppointment(null);
            fetchDoctorAppointments();
        } catch (err) {
            alert("Error completing appointment.");
        }
    };

    const handleAddConsultation = async (apptId, notes, prescription) => {
        try {
            await api.post('/api/consultations/add', null, {
                params: { apptId, notes, rx: prescription }
            });
            alert("Consultation added successfully.");
            setConsultationAppt(null);
            fetchDoctorAppointments();
        } catch (err) {
            alert("Error adding consultation.");
        }
    };

    const handleViewHistory = async (patientId) => {
        try {
            const response = await api.get(`/api/appointments/history/${patientId}`);
            setPatientHistory(response.data || []);
            setViewingHistory(patientId);
        } catch (err) {
            alert("Failed to load patient history");
        }
    };

    if (loading) return <div className="loading-screen">Loading your schedule...</div>;

    return (
        <div className="mgmt-page-wrapper">
            <button className="back-link-btn" onClick={() => navigate(-1)}>
                <ChevronLeft size={20} /> Back to Dashboard
            </button>

            <div className="mgmt-main-card">
                <div className="mgmt-header-dark">
                    <div className="header-icon-box"><Calendar size={32} /></div>
                    <div className="header-text">
                        <h1>Manage Appointments</h1>
                        <p>Review and manage your daily patient schedule</p>
                    </div>
                </div>

                <div className="mgmt-body">
                    {appointments.length > 0 ? (
                        <div className="mgmt-list-grid">
                            {appointments.map((appt) => (
                                <div key={appt.id} className={`mgmt-item-card ${appt.status.toLowerCase()}`}>
                                    <div className="item-content-top">
                                        <div className="patient-profile">
                                            <div className="p-avatar"><User size={20} /></div>
                                            <div className="p-info">
                                                {/* SUCCESS: Now fetching real names because @JsonIgnore was removed */}
                                                <h4>{appt.patient?.name || "Patient Record"}</h4>
                                                <span>{appt.patient?.email || appt.comments}</span>
                                            </div>
                                        </div>
                                        <span className={`status-tag ${appt.status.toLowerCase()}`}>
                                            {appt.status}
                                        </span>
                                    </div>

                                    <div className="item-timing">
                                        <div className="timing-row">
                                            <Calendar size={14} /> {appt.availability?.availableDate}
                                        </div>
                                        <div className="timing-row">
                                            <Clock size={14} /> {appt.availability?.startTime?.slice(0,5)} — {appt.availability?.endTime?.slice(0,5)}
                                        </div>
                                    </div>

                                    <button className="btn-view-history" onClick={() => handleViewHistory(appt.patient?.id)}>
                                        <FileText size={14} /> View History
                                    </button>

                                    {appt.status === "Scheduled" && (
                                        <div className="item-footer-actions">
                                            <button className="btn-complete-green" onClick={() => setSelectedAppointment(appt)}>
                                                <CheckCircle size={16} /> Complete
                                            </button>
                                            <button className="btn-consultation" onClick={() => setConsultationAppt(appt)}>
                                                <Stethoscope size={16} /> Add Consultation
                                            </button>
                                            <button className="btn-cancel-outline" onClick={() => setCancelAppt(appt)}>
                                                <XCircle size={16} /> Cancel
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-schedule">
                            <AlertCircle size={40} />
                            <p>No appointments found in your schedule.</p>
                        </div>
                    )}
                </div>
            </div>
            {selectedAppointment && (
                <CompletionCard
                    appointment={selectedAppointment}
                    onComplete={handleComplete}
                    onClose={() => setSelectedAppointment(null)}
                />
            )}
            {consultationAppt && (
                <ConsultationForm
                    appointment={consultationAppt}
                    onSubmit={handleAddConsultation}
                    onClose={() => setConsultationAppt(null)}
                />
            )}
            {cancelAppt && (
                <CancelConfirmModal
                    appointment={cancelAppt}
                    onCancel={handleCancel}
                    onClose={() => setCancelAppt(null)}
                />
            )}
            {viewingHistory && (
                <div className="history-overlay">
                    <div className="history-modal">
                        <div className="history-modal-header">
                            <h2>Patient Medical History</h2>
                            <button onClick={() => setViewingHistory(null)}>✕</button>
                        </div>
                        <div className="history-modal-body">
                            {patientHistory.length > 0 ? (
                                patientHistory.map((record) => (
                                    <div key={record.historyId} className="history-record">
                                        <div className="record-date">{record.dateOfVisit}</div>
                                        <div className="record-field">
                                            <strong>Diagnosis:</strong> {record.diagnosis}
                                        </div>
                                        <div className="record-field">
                                            <strong>Treatment:</strong> {record.treatment}
                                        </div>
                                        <div className="record-doctor">Dr. {record.doctor?.name}</div>
                                    </div>
                                ))
                            ) : (
                                <p>No medical history found for this patient.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DoctorAppointmentManagement;