import React, { useState, useEffect, useRef } from 'react';
import { Bell, BellOff, X } from 'lucide-react';
import api from '../services/api';
import './NotificationBell.css';

const NotificationBell = () => {
    const [notifications, setNotifications] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [userId, setUserId] = useState(null);
    const dropdownRef = useRef(null);

    useEffect(() => {
        fetchUserId();
    }, []);

    useEffect(() => {
        if (userId) {
            fetchNotifications();
        }
    }, [userId]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchUserId = async () => {
        try {
            const response = await api.get('/auth/me');
            setUserId(response.data.id);
        } catch (err) {
            console.error("Failed to fetch user ID:", err);
        }
    };

    const fetchNotifications = async () => {
        try {
            const response = await api.get(`/api/notifications/${userId}`);
            setNotifications(response.data || []);
        } catch (err) {
            console.error("Failed to fetch notifications:", err);
        }
    };

    const handleDeleteNotification = async (notifId, e) => {
        e.stopPropagation();
        try {
            await api.delete(`/api/notifications/${notifId}`);
            setNotifications(notifications.filter(n => n.id !== notifId));
        } catch (err) {
            console.error("Failed to delete notification:", err);
        }
    };

    const formatTime = (timestamp) => {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        const now = new Date();
        const diff = Math.floor((now - date) / 1000);

        if (diff < 60) return 'Just now';
        if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
        if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
        return `${Math.floor(diff / 86400)}d ago`;
    };

    return (
        <div className="notification-bell" ref={dropdownRef}>
            <div onClick={() => setShowDropdown(!showDropdown)}>
                <Bell size={24} className="bell-icon" />
                {notifications.length > 0 && (
                    <span className="notification-badge">{notifications.length}</span>
                )}
            </div>

            {showDropdown && (
                <div className="notification-dropdown">
                    <div className="notification-header">
                        <h3>Notifications</h3>
                    </div>
                    <div className="notification-list">
                        {notifications.length > 0 ? (
                            notifications.map((notif) => (
                                <div key={notif.id} className="notification-item">
                                    <div className="notification-content">
                                        <div className="notification-message">{notif.message}</div>
                                        <div className="notification-time">{formatTime(notif.createdAt)}</div>
                                    </div>
                                    <button 
                                        className="delete-notif-btn"
                                        onClick={(e) => handleDeleteNotification(notif.id, e)}
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            ))
                        ) : (
                            <div className="no-notifications">
                                <BellOff size={40} />
                                <p>No notifications</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationBell;
