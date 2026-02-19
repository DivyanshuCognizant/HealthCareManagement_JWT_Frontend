import React, { useState } from 'react';
import { FileText, X } from 'lucide-react';
import './ConsultationForm.css';

const ConsultationForm = ({ appointment, onSubmit, onClose }) => {
    const [notes, setNotes] = useState('');
    const [prescription, setPrescription] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (notes.trim() && prescription.trim()) {
            onSubmit(appointment.id, notes, prescription);
        }
    };

    return (
        <div className="consultation-overlay">
            <div className="consultation-card">
                <div className="consultation-header">
                    <div className="header-content">
                        <FileText size={24} />
                        <h2>Add Consultation</h2>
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
                        <label>Consultation Notes</label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Enter consultation notes..."
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Prescription</label>
                        <textarea
                            value={prescription}
                            onChange={(e) => setPrescription(e.target.value)}
                            placeholder="Enter prescription details..."
                            required
                        />
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn-cancel" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-submit">
                            Save Consultation
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ConsultationForm;
