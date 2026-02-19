import React, { useState } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import './Auth.css';

// SVG Icons for Password Toggle
const EyeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
);
const EyeOffIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
);

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [msg, setMsg] = useState({ text: '', type: '' });
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setMsg({ text: '', type: '' });

        try {
            // 1. Authenticate and get Token
            const loginRes = await api.post('/auth/login', { 
                email: email.trim().toLowerCase(), 
                password: password 
            });

            // We extract token and check BOTH 'roleName' and 'role' to be safe
            const token = loginRes.data?.token;
            const backendRole = loginRes.data?.roleName || loginRes.data?.role;

            if (!token) throw new Error("Token missing from server response");

            localStorage.setItem('token', token);
            setMsg({ text: "🔑 Authenticated! Verifying profile...", type: 'success' });

            // 2. Fetch Full Profile using the new endpoint we created
            const profileRes = await api.get('/auth/me', {
                headers: { Authorization: `Bearer ${token}` }
            });

            const fullUser = profileRes.data;
            const finalRole = (fullUser?.role || backendRole || "").toUpperCase();

            // Store everything for the rest of the app to use
            localStorage.setItem('role', finalRole);
            localStorage.setItem('currentUser', JSON.stringify(fullUser));

            // 3. Smart Redirect Logic
            setTimeout(() => {
                const isFilled = (val) => val && val !== "null" && String(val).trim() !== "";

                if (finalRole === 'ADMIN') {
                    navigate('/admin-dashboard');
                } else if (finalRole === 'DOCTOR') {
                    // Check if they finished the ProfileSetup by checking specialization
                    if (isFilled(fullUser.specialization)) {
                        navigate('/doctor-dashboard');
                    } else {
                        navigate('/profile-setup');
                    }
                } else if (finalRole === 'PATIENT') {
                    // Check if they finished setup by checking gender
                    if (isFilled(fullUser.gender)) {
                        navigate('/home');
                    } else {
                        navigate('/profile-setup');
                    }
                } else {
                    // If all else fails, default to home
                    navigate('/home');
                }
            }, 1000);

        } catch (err) {
            console.error("Login Crash:", err);
            const errorMsg = err.response?.data?.message || err.message || "Invalid credentials.";
            setMsg({ text: `❌ ${errorMsg}`, type: 'error' });
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1>Welcome Back</h1>
                <p>Login to PulseBook</p>

                {msg.text && <div className={`message-box ${msg.type}`}>{msg.text}</div>}

                <form onSubmit={handleLogin}>
                    <div className="input-group">
                        <label>Email Address</label>
                        <input 
                            type="email" 
                            value={email} 
                            onChange={(e) => setEmail(e.target.value)} 
                            placeholder="yourname@example.com" 
                            required 
                        />
                    </div>

                    <div className="input-group">
                        <label>Password</label>
                        <div className="password-wrapper">
                            <input 
                                type={showPass ? "text" : "password"} 
                                value={password} 
                                onChange={(e) => setPassword(e.target.value)} 
                                required 
                            />
                            <button type="button" className="eye-btn" onClick={() => setShowPass(!showPass)}>
                                {showPass ? <EyeIcon /> : <EyeOffIcon />}
                            </button>
                        </div>
                    </div>

                    <button type="submit" className="auth-btn">Sign In</button>
                </form>

                <div className="swap-text">
                    New here? <span className="swap-link" onClick={() => navigate('/register')}>Register</span>
                </div>
            </div>
        </div>
    );
};

export default Login;