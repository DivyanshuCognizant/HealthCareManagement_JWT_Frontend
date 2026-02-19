import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import DeleteConfirmModal from '../component/DeleteConfirmModal';
import { LogOut } from 'lucide-react';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [pendingDoctors, setPendingDoctors] = useState([]);
    const [view, setView] = useState('dashboard'); 
    const [searchTerm, setSearchTerm] = useState('');
    const [message, setMessage] = useState('');
    const [userToDelete, setUserToDelete] = useState(null);

    const fetchData = async () => {
        try {
            const allUsersRes = await api.get('/api/admin/all-users');
            setUsers(allUsersRes.data);

            const pendingRes = await api.get('/api/admin/pending-doctors');
            setPendingDoctors(pendingRes.data);
        } catch (err) {
            console.error("Data fetch failed", err);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleApprove = async (userId) => {
        try {
            await api.put(`/api/admin/approve/${userId}`);
            setMessage(`Doctor #${userId} approved!`);
            fetchData(); 
            setTimeout(() => setMessage(''), 3000);
        } catch (err) {
            console.error("Approval failed", err);
        }
    };

    const handleDelete = async (userId) => {
        try {
            await api.delete(`/api/admin/delete-user/${userId}`);
            setMessage(`User #${userId} deleted successfully`);
            setUserToDelete(null);
            fetchData();
            setTimeout(() => setMessage(''), 3000);
        } catch (err) {
            console.error("Delete failed", err);
            alert("Failed to delete user");
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    const displayList = view === 'dashboard' ? users : pendingDoctors;
    const filteredData = displayList.filter(u => 
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="admin-page">
            <aside className="admin-sidebar">
                <h2>PulseBook</h2>
                <nav className="nav-menu">
                    <div 
                        className="nav-item" 
                        onClick={() => navigate('/home')}
                    >Home
                    </div>
                    <div 
                        className={`nav-item ${view === 'dashboard' ? 'active' : ''}`} 
                        onClick={() => setView('dashboard')}
                    >
                        User Management
                    </div>
                    <div 
                        className={`nav-item ${view === 'pending' ? 'active' : ''}`} 
                        onClick={() => setView('pending')}
                    >
                        Pending Actions 
                        {pendingDoctors.length > 0 && <span className="notif-badge">{pendingDoctors.length}</span>}
                    </div>
                </nav>
                <button onClick={handleLogout} className="logout-item">
                    <LogOut size={20} /> Logout
                </button>
            </aside>

            <main className="admin-main">
                <header className="main-header">
                    <h1>{view === 'dashboard' ? 'User Management' : 'Pending Approvals'}</h1>
                    <div className="header-actions">
                        <input 
                            type="text" 
                            placeholder="Search email..." 
                            className="search-bar"
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </header>

                {/* --- STATS SECTION (Now Global) --- */}
                <section className="stats-container">
                    <div className="stat-box">
                        <h4>{users.length}</h4>
                        <p>Total Users</p>
                    </div>
                    <div className="stat-box doctors">
                        <h4>{users.filter(u => u.role === 'DOCTOR').length}</h4>
                        <p>Doctors</p>
                    </div>
                    <div className="stat-box patients">
                        <h4>{users.filter(u => u.role === 'PATIENT').length}</h4>
                        <p>Patients</p>
                    </div>
                </section>

                {message && <div className="status-msg success-text">{message}</div>}

                <div className="table-wrapper">
                    <table className="modern-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredData.map(user => (
                                <tr key={user.id}>
                                    <td><strong>#{user.id}</strong></td>
                                    <td className="email-cell">{user.email}</td>
                                    <td><span className={`badge ${user.role}`}>{user.role}</span></td>
                                    <td>
                                        <span className={user.enabled ? 'text-green' : 'text-amber'}>
                                            {user.enabled ? "● Active" : "○ Pending"}
                                        </span>
                                    </td>
                                    <td>
                                        {!user.enabled && user.role === 'DOCTOR' && (
                                            <button className="promote-btn" onClick={() => handleApprove(user.id)}>
                                                Approve
                                            </button>
                                        )}
                                        <button className="delete-btn" onClick={() => setUserToDelete(user)}>Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredData.length === 0 && (
                        <div style={{padding: '40px', textAlign: 'center', color: '#718096'}}>
                            No {view === 'pending' ? 'pending approvals' : 'users'} found.
                        </div>
                    )}
                </div>
            </main>
            {userToDelete && (
                <DeleteConfirmModal
                    user={userToDelete}
                    onDelete={handleDelete}
                    onClose={() => setUserToDelete(null)}
                />
            )}
        </div>
    );
};

export default AdminDashboard;