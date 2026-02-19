import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck, ChevronLeft } from 'lucide-react';
import api from '../services/api';
import '../component/Auth.css'; 

const ChangePassword = () => {
    const navigate = useNavigate();
    const [realUserId, setRealUserId] = useState(null);
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPass, setShowPass] = useState({ old: false, new: false });
    const [message, setMessage] = useState({ text: '', type: '' });
    const [loading, setLoading] = useState(false);

    // 1. Fetch the actual user ID from the backend on load
    useEffect(() => {
        const fetchUserData = async () => {
            try {
                // This calls your @GetMapping("/me") endpoint
                const response = await api.get('/auth/me');
                setRealUserId(response.data.id);
            } catch (err) {
                console.error("Failed to fetch user ID:", err);
                setMessage({ text: "Session error. Please login again.", type: 'error' });
            }
        };
        fetchUserData();
    }, []);

    const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Password validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(newPassword)) {
        setMessage({ 
            text: "Password must be at least 8 characters with uppercase, lowercase, number, and special character (@$!%*?&)", 
            type: 'error' 
        });
        return;
    }
    
    const payload = {
        oldPassword: oldPassword.trim(),
        newPassword: newPassword.trim()
    };

    try {
        const response = await api.put(`/auth/${realUserId}/change-password`, payload);
        setMessage({ text: "Success! Redirecting to login...", type: 'success' });
        setTimeout(() => {
            localStorage.clear();
            navigate('/');
        }, 2000);
    } catch (err) {
        const errorMsg = err.response?.data?.message || "Incorrect Password";
        setMessage({ text: errorMsg, type: 'error' });
    }
};
    return (
        <div className="auth-container">
            <button className="back-btn" onClick={() => navigate(-1)} style={{position: 'absolute', top: '20px', left: '20px'}}>
                <ChevronLeft size={20} /> Back
            </button>
            <div className="auth-card">
                <div className="brand-logo">🛡️</div>
                <h2>Security Update</h2>
                <p>Verify your identity to change password</p>

                {message.text && (
                    <div className={`message-box ${message.type}`}>
                        {message.text}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label>Current Password</label>
                        <div className="password-wrapper">
                            <input 
                                type={showPass.old ? "text" : "password"} 
                                value={oldPassword}
                                onChange={(e) => setOldPassword(e.target.value)}
                                required 
                            />
                            <button type="button" className="eye-btn" onClick={() => setShowPass({...showPass, old: !showPass.old})}>
                                {showPass.old ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <div className="input-group">
                        <label>New Password</label>
                        <div className="password-wrapper">
                            <input 
                                type={showPass.new ? "text" : "password"} 
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required 
                            />
                            <button type="button" className="eye-btn" onClick={() => setShowPass({...showPass, new: !showPass.new})}>
                                {showPass.new ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <div className="input-group">
                        <label>Confirm New Password</label>
                        <input 
                            type="password" 
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required 
                        />
                    </div>

                    <button type="submit" className="auth-btn" disabled={loading || !realUserId}>
                        {loading ? "Processing..." : "Update Password"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChangePassword;