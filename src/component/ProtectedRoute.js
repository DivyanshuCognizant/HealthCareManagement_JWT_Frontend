import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const location = useLocation();

    // 1. If not logged in, go to Login
    if (!user) {
        return <Navigate to="/" replace />;
    }

    // 2. Check for Profile Completion (Avoid infinite loop if already on setup page)
    const isProfileIncomplete = !user.name || !user.phone;
    
    // Only redirect to profile-setup if we aren't ALREADY there
    if (isProfileIncomplete && location.pathname !== '/profile-setup') {
        return <Navigate to="/profile-setup" replace />;
    }

    // 3. Role Check
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/" replace />; // Or a "Not Authorized" page
    }

    // 4. If everything is fine, show the page
    return children;
};

export default ProtectedRoute;