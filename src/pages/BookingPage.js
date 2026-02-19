import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Calendar, Clock, User, ChevronLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import './BookingPage.css';

const BookingPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const queryParams = new URLSearchParams(location.search);
    const doctorId = queryParams.get('doctorId');

    const [doctor, setDoctor] = useState(null);
    const [slots, setSlots] = useState([]);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isBooking, setIsBooking] = useState(false);
    const [error, setError] = useState('');
    const [hasExistingAppointment, setHasExistingAppointment] = useState(false);

    useEffect(() => {
        const fetchBookingData = async () => {
            if (!doctorId) {
                setError("No doctor selected.");
                setLoading(false);
                return;
            }

            try {
                // Fetch Doctor details
                const docRes = await api.get('/auth/doctors');
                const specificDoc = docRes.data.find(d => d.id === parseInt(doctorId));
                if (specificDoc) setDoctor(specificDoc);

                // Check for existing appointments with this doctor
                const myApptsRes = await api.get('/api/appointments/my-appointments/patient');
                const existingAppt = myApptsRes.data.find(appt => 
                    (appt.doctor?.id === parseInt(doctorId) || appt.availability?.doctor?.id === parseInt(doctorId)) &&
                    appt.status === 'Scheduled'
                );
                setHasExistingAppointment(!!existingAppt);

                // Fetch Availability
                const slotRes = await api.get(`/api/availability/view/${doctorId}`);
                const availableSlots = (slotRes.data || []).filter(s => s.booked === false);
                
                setSlots(availableSlots);
                setError(''); 
                setLoading(false);
            } catch (err) {
                console.error("Booking fetch error:", err);
                if (err.response?.status === 404) {
                    setSlots([]);
                    setError('');
                } else {
                    setError("Failed to load doctor schedule. Please try again.");
                }
                setLoading(false);
            }
        };

        fetchBookingData();
    }, [doctorId]);

    const handleConfirmBooking = async () => {
        if (!selectedSlot) return;
        if (hasExistingAppointment) {
            alert("You already have a scheduled appointment with this doctor. Please cancel or complete it first.");
            return;
        }
        setIsBooking(true);
        try {
            await api.post(`/api/appointments/book/${selectedSlot.id}`);
            alert("Success! Your appointment is confirmed.");
            navigate('/my-appointments');
        } catch (err) {
            alert(err.response?.data?.message || "Booking failed.");
        } finally {
            setIsBooking(false);
        }
    };

    if (loading) return <div className="loading-screen">Preparing schedule...</div>;

    if (error) return (
        <div className="error-container">
            <AlertCircle size={48} color="#ef4444" />
            <p>{error}</p>
            <button onClick={() => navigate(-1)}>Go Back</button>
        </div>
    );

    return (
        <div className="booking-page-wrapper">
            <button className="back-link" onClick={() => navigate(-1)}>
                <ChevronLeft size={20} /> Go Back
            </button>

            <div className="booking-main-card">
                {hasExistingAppointment && (
                    <div className="warning-banner">
                        <AlertCircle size={20} />
                        You already have a scheduled appointment with this doctor.
                    </div>
                )}
                <div className="booking-doc-header">
                    <div className="header-avatar"><User size={32} /></div>
                    <div className="header-details">
                        <h1>Dr. {doctor?.name || "Doctor"}</h1>
                        <p className="spec-tag">{doctor?.specialization}</p>
                        <p className="doc-email" style={{marginTop: '5px', opacity: 0.8}}>{doctor?.email}</p>
                    </div>
                </div>

                <div className="booking-body">
                    <div className="section-title">
                        <Calendar size={18} />
                        <h3>Available Time Slots</h3>
                    </div>

                    <div className="slots-grid">
                        {slots.length > 0 ? (
                            slots.map((slot) => (
                                <button
                                    key={slot.id}
                                    /* FIX: Conditional class 'active' vs 'unselected' to manage text color */
                                    className={`slot-item ${selectedSlot?.id === slot.id ? 'active' : 'unselected'}`}
                                    onClick={() => setSelectedSlot(slot)}
                                >
                                    <div className="slot-info-column">
                                        <span className="s-time">
                                            {slot.startTime?.slice(0, 5)} — {slot.endTime?.slice(0, 5)}
                                        </span>
                                        <span className="s-date-below">
                                            {slot.availableDate}
                                        </span>
                                    </div>
                                    {selectedSlot?.id === slot.id && <CheckCircle2 size={20} className="check-icon" />}
                                </button>
                            ))
                        ) : (
                            <div className="empty-slots-msg">
                                <AlertCircle size={24} />
                                <p>No slots currently available.</p>
                                <span>Please check back later.</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="booking-footer-actions">
                    <button
                        className="confirm-booking-btn"
                        disabled={!selectedSlot || isBooking}
                        onClick={handleConfirmBooking}
                    >
                        {isBooking ? "Confirming..." : "Confirm Appointment"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BookingPage;