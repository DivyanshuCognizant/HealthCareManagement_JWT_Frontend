import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Calendar, FileText, ChevronLeft } from 'lucide-react';
import './MedicalHistory.css';

const MedicalHistory = () => {
    const navigate = useNavigate();
    const [history, setHistory] = useState([]);
    const [consultations, setConsultations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState(null);
    const [activeTab, setActiveTab] = useState('history');

    useEffect(() => {
        fetchUserId();
    }, []);

    useEffect(() => {
        if (userId) {
            fetchHistory();
            fetchConsultations();
        }
    }, [userId]);

    const fetchUserId = async () => {
        try {
            const response = await api.get('/auth/me');
            setUserId(response.data.id);
        } catch (err) {
            console.error("Failed to fetch user ID:", err);
        }
    };

    const fetchHistory = async () => {
        try {
            const response = await api.get(`/api/appointments/history/${userId}`);
            setHistory(response.data || []);
        } catch (err) {
            console.error("Error fetching medical history:", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchConsultations = async () => {
        try {
            const response = await api.get(`/api/consultations/history/${userId}`);
            setConsultations(response.data || []);
        } catch (err) {
            console.error("Error fetching consultations:", err);
        }
    };

    if (loading) return <div className="history-page">Loading medical history...</div>;

    return (
        <div className="history-page">
            <button className="back-btn" onClick={() => navigate('/home')}>
                <ChevronLeft size={20} /> Back to Home
            </button>
            <div className="history-header">
                <h1>Medical Records</h1>
                <p>Your complete medical history and consultations</p>
            </div>

            <div className="tabs">
                <button 
                    className={`tab ${activeTab === 'history' ? 'active' : ''}`}
                    onClick={() => setActiveTab('history')}
                >
                    Medical History
                </button>
                <button 
                    className={`tab ${activeTab === 'consultations' ? 'active' : ''}`}
                    onClick={() => setActiveTab('consultations')}
                >
                    Consultations
                </button>
            </div>

            {activeTab === 'history' ? (
                history.length > 0 ? (
                    <div className="history-grid">
                        {history.map((record) => (
                            <div key={record.historyId} className="history-card">
                                <div className="history-card-header">
                                    <div className="history-date">
                                        <Calendar size={16} />
                                        {record.dateOfVisit}
                                    </div>
                                    <div className="doctor-name">
                                        Dr. {record.doctor?.name || 'N/A'}
                                    </div>
                                </div>

                                <div className="history-content">
                                    <div className="history-field">
                                        <h4>Diagnosis</h4>
                                        <p>{record.diagnosis}</p>
                                    </div>

                                    <div className="history-field">
                                        <h4>Treatment</h4>
                                        <p>{record.treatment}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="no-history">
                        <FileText size={48} />
                        <p>No medical history records found.</p>
                    </div>
                )
            ) : (
                consultations.length > 0 ? (
                    <div className="history-grid">
                        {consultations.map((consult) => (
                            <div key={consult.id} className="history-card consultation">
                                <div className="history-card-header">
                                    <div className="history-date">
                                        <Calendar size={16} />
                                        Consultation #{consult.id}
                                    </div>
                                    <div className="doctor-name">
                                        Dr. {consult.appointment?.doctor?.name || 'N/A'}
                                    </div>
                                </div>

                                <div className="history-content">
                                    <div className="history-field">
                                        <h4>Notes</h4>
                                        <p>{consult.notes}</p>
                                    </div>

                                    <div className="history-field">
                                        <h4>Prescription</h4>
                                        <p>{consult.prescription}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="no-history">
                        <FileText size={48} />
                        <p>No consultation records found.</p>
                    </div>
                )
            )}
        </div>
    );
};

export default MedicalHistory;
