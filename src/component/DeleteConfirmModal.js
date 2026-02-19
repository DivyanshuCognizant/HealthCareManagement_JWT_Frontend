import React, { useState } from 'react';
import { Trash2, X, AlertTriangle } from 'lucide-react';
import './DeleteConfirmModal.css';

const DeleteConfirmModal = ({ user, onDelete, onClose }) => {
    const [confirmText, setConfirmText] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (confirmText === 'delete') {
            onDelete(user.id);
        }
    };

    return (
        <div className="delete-overlay">
            <div className="delete-modal">
                <div className="delete-header">
                    <div className="header-content">
                        <AlertTriangle size={24} color="#dc2626" />
                        <h2>Delete User</h2>
                    </div>
                    <button className="close-btn" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <div className="delete-body">
                    <p className="warning-text">
                        You are about to permanently delete:
                    </p>
                    <div className="user-info">
                        <p><strong>Email:</strong> {user.email}</p>
                        <p><strong>Role:</strong> {user.role}</p>
                        <p><strong>ID:</strong> #{user.id}</p>
                    </div>
                    <p className="confirm-instruction">
                        Type <strong>delete</strong> to confirm
                    </p>

                    <form onSubmit={handleSubmit}>
                        <input
                            type="text"
                            value={confirmText}
                            onChange={(e) => setConfirmText(e.target.value)}
                            placeholder="Type 'delete' here"
                            className="confirm-input"
                            autoFocus
                        />

                        <div className="modal-actions">
                            <button type="button" className="btn-cancel" onClick={onClose}>
                                Cancel
                            </button>
                            <button 
                                type="submit" 
                                className="btn-delete" 
                                disabled={confirmText !== 'delete'}
                            >
                                <Trash2 size={16} /> Delete User
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default DeleteConfirmModal;
