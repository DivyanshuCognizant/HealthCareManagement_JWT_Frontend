import React, { useState } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import './Auth.css';

const EyeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
);
const EyeOffIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
);

const Register = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [msg, setMsg] = useState({ text: '', type: '' });
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setMsg({ text: '', type: '' });

        if (password !== confirm) {
            setMsg({ text: "Passwords do not match", type: 'error' });
            return;
        }

        // Password validation
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRegex.test(password)) {
            setMsg({ 
                text: "Password must be at least 8 characters with uppercase, lowercase, number, and special character (@$!%*?&)", 
                type: 'error' 
            });
            return;
        }

        try {
            await api.post('/auth/register', { 
                email: email.trim().toLowerCase(), 
                password: password 
            });
            
            setMsg({ 
                text: "Registration successful! Check your status or login.", 
                type: 'success' 
            });
            
            setTimeout(() => navigate('/'), 3000);

        } catch (err) {
            setMsg({ 
                text: err.response?.data?.message || "Registration failed.", 
                type: 'error' 
            });
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1>Create Account</h1>
                <p>Register to PulseBook</p>
                
                {msg.text && (
                    <div className={msg.type === 'success' ? 'success-alert' : 'error-alert'}>
                        {msg.text}
                    </div>
                )}

                
                <form onSubmit={handleRegister}>
                    <div className="input-group">
                        <label>Email Address</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" required />
                    </div>

                    <div className="input-group">
                        <label>Password</label>
                        <div className="password-wrapper">
                            <input type={showPass ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
                            <button type="button" className="eye-btn" onClick={() => setShowPass(!showPass)}>
                                {showPass ? <EyeIcon /> : <EyeOffIcon />}
                            </button>
                        </div>
                    </div>

                    <div className="input-group">
                        <label>Confirm Password</label>
                        <div className="password-wrapper">
                            <input type={showConfirm ? "text" : "password"} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="••••••••" required />
                            <button type="button" className="eye-btn" onClick={() => setShowConfirm(!showConfirm)}>
                                {showConfirm ? <EyeIcon /> : <EyeOffIcon />}
                            </button>
                        </div>
                    </div>

                    <button type="submit" className="auth-btn">Register</button>
                </form>
                
                <div className="swap-text">
                    Already have an account? <span className="swap-link" onClick={() => navigate('/')}>Sign In</span>
                </div>
            </div>
        </div>
    );
};

export default Register;