# Backend APIs Not Yet Implemented in Frontend

## ✅ Already Implemented APIs

### AuthController
- ✅ POST `/auth/register` - Register.js
- ✅ POST `/auth/login` - Login.js
- ✅ PUT `/auth/update-profile` - ProfileSetup.js (Doctor)
- ✅ PUT `/auth/update-patient` - ProfileSetup.js (Patient)
- ✅ PUT `/auth/{id}/change-password` - Changepassword.js
- ✅ GET `/auth/doctors` - (Used in various places)
- ✅ GET `/auth/me` - Changepassword.js

### AppointmentController
- ✅ POST `/api/appointments/book/{slotId}` - BookingPage.js
- ✅ PUT `/api/appointments/cancel/{appointmentId}` - MyAppointments.js, DoctorAppointmentManagement.js
- ✅ PUT `/api/appointments/complete/{appointmentId}` - DoctorAppointmentManagement.js
- ✅ GET `/api/appointments/my-appointments/patient` - MyAppointments.js
- ✅ GET `/api/appointments/my-appointments/doctor` - DoctorAppointmentManagement.js
- ✅ GET `/api/appointments/history` - MedicalHistory.js
- ✅ GET `/api/appointments/history/{patientId}` - DoctorAppointmentManagement.js

### AvailabilityController
- ✅ POST `/api/availability/bulk-add` - DoctorAvailability.js
- ✅ GET `/api/availability/my-slots` - Myslots.js
- ✅ GET `/api/availability/view/{doctorId}` - BookingPage.js
- ✅ GET `/api/availability/doctors` - DoctorSearch.js

### AdminController
- ✅ GET `/api/admin/pending-doctors` - AdminDashboard.js
- ✅ PUT `/api/admin/approve/{id}` - AdminDashboard.js
- ✅ GET `/api/admin/all-users` - AdminDashboard.js
- ✅ DELETE `/api/admin/delete-user/{userId}` - AdminDashboard.js

### DoctorSearchController
- ✅ GET `/api/search/specialty` - DoctorSearch.js
- ✅ GET `/api/search/slots/{doctorId}` - DoctorSearch.js

---

## ❌ NOT IMPLEMENTED - Missing Frontend Components

### 1. NotificationController
**Backend APIs:**
```java
GET /api/notifications/{userId}
```

**Status:** ❌ NOT IMPLEMENTED

**What it does:**
- Fetches all notifications for a specific user
- Returns list of notifications (booking confirmations, cancellations, etc.)

**Frontend Needed:**
- Notification bell/icon component
- Notification list/dropdown
- Real-time notification updates (optional)
- Mark as read functionality (if backend supports it)

**Suggested Implementation:**
- Create `Notifications.js` component
- Add notification icon to header/navbar
- Show unread count badge
- Display notification list in dropdown

---

### 2. ConsultationController
**Backend APIs:**
```java
POST /api/consultations/add?apptId={id}&notes={text}&rx={prescription}
GET  /api/consultations/history/{patientId}
```

**Status:** ❌ NOT IMPLEMENTED

**What it does:**
- Adds consultation notes and prescriptions after appointment
- Retrieves consultation history for a patient

**Note:** This seems to be a DUPLICATE of the Medical History feature!
- You already have `MedicalHistory` entity with diagnosis/treatment
- `Consultation` entity appears to do the same thing with notes/rx
- **Recommendation:** Either use one or the other, not both

**If you want to keep Consultations:**
- Create `ConsultationForm.js` for doctors to add notes
- Create `ConsultationHistory.js` to view past consultations
- Integrate into doctor appointment management

---

### 3. AppointmentController - Reschedule
**Backend API:**
```java
PUT /api/appointments/reschedule/{appointmentId}/{newSlotId}?reason={text}
```

**Status:** ❌ NOT IMPLEMENTED

**What it does:**
- Allows rescheduling an appointment to a different slot
- Frees old slot and books new slot

**Frontend Needed:**
- Add "Reschedule" button in MyAppointments.js
- Modal to select new date/time slot
- Reason input field
- Confirmation dialog

**Suggested Implementation:**
- Add reschedule button next to cancel button
- Show available slots modal
- Submit reschedule request with reason

---

## 📊 Summary

### Implemented: 24 APIs ✅
### Not Implemented: 4 APIs ❌

### Priority Recommendations:

**HIGH PRIORITY:**
1. **Reschedule Appointment** - Important user feature
   - Users often need to change appointment times
   - Backend already supports it

**MEDIUM PRIORITY:**
2. **Notifications** - Enhances user experience
   - Shows booking confirmations
   - Alerts for cancellations
   - Better user engagement

**LOW PRIORITY:**
3. **Consultations** - Duplicate functionality
   - Already have Medical History
   - Consider removing from backend OR
   - Merge with Medical History

---

## Recommended Next Steps

1. **Implement Reschedule Feature**
   - Add to MyAppointments.js
   - Create RescheduleModal.js component
   - Test with backend API

2. **Add Notifications**
   - Create Notifications.js component
   - Add to navbar/header
   - Fetch on user login
   - Show unread count

3. **Clean up Backend**
   - Decide: Keep Consultation OR Medical History (not both)
   - Remove duplicate functionality
   - Update documentation

---

## Files to Create

If implementing missing features:

```
src/component/NotificationBell.js
src/component/NotificationBell.css
src/component/RescheduleModal.js
src/component/RescheduleModal.css
src/pages/Notifications.js (optional full page view)
src/pages/Notifications.css
```

---

## API Endpoint Reference

### Missing Implementations:
```javascript
// Notifications
api.get(`/api/notifications/${userId}`)

// Reschedule
api.put(`/api/appointments/reschedule/${appointmentId}/${newSlotId}`, null, {
  params: { reason: "reason text" }
})

// Consultations (if keeping)
api.post('/api/consultations/add', null, {
  params: { apptId, notes, rx }
})
api.get(`/api/consultations/history/${patientId}`)
```
