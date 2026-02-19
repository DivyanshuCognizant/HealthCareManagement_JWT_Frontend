import React, { useState } from 'react';
import { FileText, X } from 'lucide-react';
import './CompletionCard.css';

const CompletionCard = ({ appointment, onComplete, onClose }) => {
    const [diagnosis, setDiagnosis] = useState('');
    const [treatment, setTreatment] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (diagnosis.trim() && treatment.trim()) {
            onComplete(appointment.id, diagnosis, treatment);
        }
    };

    return (
        <div className="completion-overlay">
            <div className="completion-card">
                <div className="completion-header">
                    <div className="header-content">
                        <FileText size={24} />
                        <h2>Complete Appointment</h2>
                    </div>
                    <button className="close-btn" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <div className="patient-details">
                    <p><strong>Patient:</strong> {appointment.patient?.name}</p>
                    <p><strong>Date:</strong> {appointment.availability?.availableDate}</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Diagnosis</label>
                        <textarea
                            value={diagnosis}
                            onChange={(e) => setDiagnosis(e.target.value)}
                            placeholder="Enter diagnosis..."
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Treatment</label>
                        <textarea
                            value={treatment}
                            onChange={(e) => setTreatment(e.target.value)}
                            placeholder="Enter treatment plan..."
                            required
                        />
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn-cancel" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-submit">
                            Complete Appointment
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CompletionCard;
