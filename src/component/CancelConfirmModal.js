import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import './CancelConfirmModal.css';

const CancelConfirmModal = ({ appointment, onCancel, onClose }) => {
    const [reason, setReason] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (reason.trim()) {
            onCancel(appointment.id, reason);
        }
    };

    return (
        <div className="cancel-overlay">
            <div className="cancel-modal">
                <div className="cancel-header">
                    <div className="header-content">
                        <AlertTriangle size={24} color="#dc2626" />
                        <h2>Cancel Appointment</h2>
                    </div>
                    <button className="close-btn" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <div className="cancel-body">
                    <p className="warning-text">
                        Are you sure you want to cancel this appointment?
                    </p>
                    <div className="appt-info">
                        <p><strong>Date:</strong> {appointment.availability?.availableDate}</p>
                        <p><strong>Time:</strong> {appointment.availability?.startTime?.slice(0,5)}</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Reason for Cancellation</label>
                            <textarea
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder="Please provide a reason..."
                                required
                            />
                        </div>

                        <div className="modal-actions">
                            <button type="button" className="btn-back" onClick={onClose}>
                                Go Back
                            </button>
                            <button type="submit" className="btn-cancel-confirm">
                                Confirm Cancellation
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CancelConfirmModal;
