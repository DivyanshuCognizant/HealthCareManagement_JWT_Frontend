# PulseBook - Technical Application Workflow & Execution Flow

## 🚀 Application Startup Sequence

### **BACKEND (Spring Boot) Startup Flow**

#### **1. Application Initialization**
```
Step 1: JVM starts
    ↓
Step 2: Main method in HealthCareManagementApplication.java executes
    ↓
@SpringBootApplication annotation triggers:
    - @Configuration: Marks class as configuration source
    - @EnableAutoConfiguration: Auto-configures Spring based on dependencies
    - @ComponentScan: Scans packages for Spring components
    ↓
Step 3: Embedded Tomcat Server starts on port 8080
```

#### **2. Component Scanning Process**
```
@ComponentScan starts from base package:
com.example.HealthCareManagement
    ↓
Scans and registers:
    ├── @RestController (Controllers)
    │   ├── AuthController
    │   ├── AppointmentController
    │   ├── AvailabilityController
    │   ├── AdminController
    │   ├── NotificationController
    │   ├── ConsultationController
    │   └── DoctorSearchController
    │
    ├── @Service (Business Logic)
    │   ├── AuthService
    │   ├── AppointmentService
    │   ├── AvailabilityService
    │   ├── NotificationService
    │   ├── ConsultationService
    │   └── DoctorSearchService
    │
    ├── @Repository (Data Access)
    │   ├── UserRepository
    │   ├── AppointmentRepository
    │   ├── AvailabilityRepository
    │   ├── NotificationRepository
    │   ├── MedicalHistoryRepository
    │   └── ConsultationRepository
    │
    └── @Configuration (Config Classes)
        ├── SecurityConfig
        ├── JwtFilter
        └── DataSeeder
```

#### **3. Spring Context Initialization**
```
Spring IoC Container creates:
    ↓
1. Bean Definitions
    - Reads all @Component, @Service, @Repository, @Controller
    - Creates bean metadata
    ↓
2. Dependency Injection
    - Resolves constructor dependencies
    - Injects required beans
    Example: AppointmentService needs:
        - AppointmentRepository
        - AvailabilityRepository
        - UserRepository
        - MedicalHistoryRepository
        - NotificationService
    ↓
3. Bean Lifecycle
    - Instantiate beans
    - Populate properties
    - Call @PostConstruct methods
```

#### **4. Database Connection**
```
Hibernate/JPA initialization:
    ↓
1. Read application.properties:
    - spring.datasource.url
    - spring.datasource.username
    - spring.datasource.password
    ↓
2. Create DataSource connection pool
    ↓
3. Entity scanning:
    - @Entity classes discovered
    - User, Appointment, Availability, etc.
    ↓
4. Schema generation:
    - spring.jpa.hibernate.ddl-auto=update
    - Creates/updates tables based on entities
    ↓
5. Relationship mapping:
    - @ManyToOne, @OneToMany relationships established
    - Foreign keys created
```

#### **5. Security Configuration**
```
SecurityConfig.java executes:
    ↓
1. Configure SecurityFilterChain:
    - Disable CSRF for REST API
    - Configure CORS
    - Set session management to STATELESS
    ↓
2. Register JwtFilter:
    - Added before UsernamePasswordAuthenticationFilter
    - Intercepts all requests
    ↓
3. Configure public endpoints:
    - /auth/register - permitAll()
    - /auth/login - permitAll()
    - All other endpoints - authenticated()
    ↓
4. Password encoder bean created:
    - BCryptPasswordEncoder for password hashing
```

#### **6. Request Mapping Registration**
```
DispatcherServlet initialization:
    ↓
Scans all @RestController classes:
    ↓
Registers URL mappings:
    POST   /auth/register        → AuthController.register()
    POST   /auth/login           → AuthController.login()
    GET    /auth/me              → AuthController.getCurrentUser()
    POST   /api/appointments/book/{slotId} → AppointmentController.book()
    ... (all 29 endpoints registered)
    ↓
Creates HandlerMapping:
    - Maps HTTP method + URL → Controller method
    - Stores in memory for fast lookup
```

#### **7. Application Ready**
```
Console Output:
    ↓
"Started HealthCareManagementApplication in X seconds"
    ↓
Tomcat server listening on:
    - http://localhost:8080
    ↓
Ready to accept HTTP requests
```

---

### **FRONTEND (React) Startup Flow**

#### **1. Development Server Start**
```
Command: npm start
    ↓
Webpack Dev Server starts:
    - Port: 3000
    - Hot Module Replacement enabled
    ↓
Compiles React code:
    - JSX → JavaScript
    - ES6+ → ES5 (Babel)
    - Bundles all modules
```

#### **2. Initial HTML Load**
```
Browser requests: http://localhost:3000
    ↓
Server returns: public/index.html
    ↓
HTML contains:
    <div id="root"></div>
    <script src="/static/js/bundle.js"></script>
```

#### **3. React Application Bootstrap**
```
src/index.js executes:
    ↓
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
    ↓
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
    ↓
React takes control of <div id="root">
```

#### **4. App Component Initialization**
```
App.js loads:
    ↓
import { BrowserRouter, Routes, Route } from 'react-router-dom';
    ↓
Router setup:
    <BrowserRouter>
        <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/home" element={<Home />} />
            <Route path="/booking" element={<BookingPage />} />
            ... (all routes registered)
        </Routes>
    </BrowserRouter>
    ↓
Initial route rendered based on URL
```

#### **5. Component Lifecycle**
```
Component mounts:
    ↓
1. Constructor/useState initialization
    - State variables created
    ↓
2. Render method executes
    - Virtual DOM created
    ↓
3. useEffect hooks run
    - Side effects executed
    - API calls made
    ↓
4. Component displayed in browser
```

---

## 🔄 Request-Response Flow (Complete Cycle)

### **Example: Patient Books Appointment**

#### **Frontend Flow**
```
1. User clicks "Book Appointment" button
    ↓
2. onClick handler triggered in BookingPage.js:
    handleConfirmBooking() function executes
    ↓
3. API call made:
    await api.post(`/api/appointments/book/${selectedSlot.id}`)
    ↓
4. Axios interceptor adds JWT token:
    headers: { Authorization: `Bearer ${token}` }
    ↓
5. HTTP POST request sent to:
    http://localhost:8080/api/appointments/book/123
```

#### **Backend Flow**

##### **Step 1: Request Reception**
```
Tomcat receives HTTP request:
    POST /api/appointments/book/123
    Headers: Authorization: Bearer eyJhbGc...
    ↓
DispatcherServlet intercepts request
```

##### **Step 2: Security Filter Chain**
```
JwtFilter.doFilterInternal() executes:
    ↓
1. Extract JWT token from Authorization header
    ↓
2. JwtUtil.validateToken(token):
    - Verify signature
    - Check expiration
    - Extract claims (email, role)
    ↓
3. If valid:
    - Create Authentication object
    - Set in SecurityContextHolder
    - User email stored in Principal
    ↓
4. Pass request to next filter
```

##### **Step 3: Controller Layer**
```
DispatcherServlet routes to:
    AppointmentController.book()
    ↓
@PostMapping("/book/{slotId}")
public ResponseEntity<Appointment> book(
    Principal principal,
    @PathVariable Long slotId,
    @RequestParam(required = false) String comment
) {
    ↓
Parameters resolved:
    - principal.getName() → "patient@email.com"
    - slotId → 123
    - comment → null
    ↓
Controller calls Service layer:
    return appointmentService.bookAppointmentByEmail(
        principal.getName(), 
        slotId, 
        comment
    );
}
```

##### **Step 4: Service Layer**
```
AppointmentService.bookAppointmentByEmail() executes:
    ↓
1. Find user by email:
    User patient = userRepo.findByEmail(email)
    ↓
2. Find availability slot:
    Availability slot = availabilityRepo.findById(slotId)
    ↓
3. Validate slot is not booked:
    if (slot.isBooked()) throw exception
    ↓
4. Create appointment:
    Appointment appointment = new Appointment();
    appointment.setPatient(patient);
    appointment.setDoctor(slot.getDoctor());
    appointment.setAvailability(slot);
    appointment.setStatus("Scheduled");
    ↓
5. Mark slot as booked:
    slot.setBooked(true);
    availabilityRepo.save(slot);
    ↓
6. Save appointment:
    Appointment saved = appointmentRepo.save(appointment);
    ↓
7. Send notifications:
    notificationService.createNotification(patient, "Booking confirmed...");
    notificationService.createNotification(doctor, "New booking...");
    ↓
8. Return saved appointment
```

##### **Step 5: Repository Layer**
```
appointmentRepo.save(appointment):
    ↓
JPA/Hibernate processes:
    ↓
1. Entity state management:
    - Detects new entity (no ID)
    - Marks for INSERT operation
    ↓
2. SQL generation:
    INSERT INTO appointments 
    (patient_id, doctor_id, availability_id, status, created_at)
    VALUES (?, ?, ?, ?, ?)
    ↓
3. Execute SQL:
    - JDBC sends query to database
    - Database executes INSERT
    - Returns generated ID
    ↓
4. Update entity:
    - Set generated ID on appointment object
    - Sync entity with persistence context
    ↓
5. Return managed entity
```

##### **Step 6: Response Serialization**
```
Controller returns ResponseEntity<Appointment>:
    ↓
1. Spring MVC processes return value:
    - Detects @RestController
    - Applies @ResponseBody automatically
    ↓
2. Jackson JSON converter:
    - Serializes Appointment object to JSON
    - Handles nested objects (patient, doctor, availability)
    - Applies @JsonIgnore annotations
    ↓
3. HTTP Response created:
    Status: 200 OK
    Content-Type: application/json
    Body: {
        "id": 456,
        "patient": {...},
        "doctor": {...},
        "status": "Scheduled",
        ...
    }
```

##### **Step 7: Response Sent**
```
Tomcat sends HTTP response:
    ↓
Response travels back through filter chain:
    - JwtFilter (no action on response)
    - CORS filter (adds CORS headers)
    ↓
Tomcat writes response to socket:
    - Serializes HTTP response
    - Sends over TCP connection
```

#### **Frontend Response Handling**
```
1. Axios receives response:
    response.status = 200
    response.data = { id: 456, ... }
    ↓
2. Promise resolves:
    const response = await api.post(...)
    ↓
3. Success handler executes:
    setBookingSuccess(true);
    setMessage('Appointment booked successfully!');
    ↓
4. React state update triggers re-render:
    - Virtual DOM updated
    - Real DOM patched
    - Success message displayed to user
```

---

## 🖥️ Embedded Tomcat Server Details

### **Tomcat Startup Process**

#### **1. Server Initialization**
```
Spring Boot auto-configuration:
    ↓
@EnableAutoConfiguration detects:
    - spring-boot-starter-web dependency
    - No external servlet container
    ↓
EmbeddedServletContainerAutoConfiguration triggers:
    ↓
TomcatServletWebServerFactory created:
    - Default port: 8080 (from application.properties)
    - Context path: / (root)
    - Session timeout: 30 minutes
```

#### **2. Tomcat Components Created**
```
Tomcat server = new Tomcat();
    ↓
Components initialized:
    ├── Server (top-level container)
    │   └── Service
    │       ├── Connector (HTTP/1.1 on port 8080)
    │       │   ├── Protocol Handler
    │       │   ├── Thread Pool (default: 200 threads)
    │       │   └── Socket Acceptor
    │       │
    │       └── Engine
    │           └── Host (localhost)
    │               └── Context (/ - your application)
    │                   ├── DispatcherServlet
    │                   ├── Filter Chain
    │                   └── Session Manager
```

#### **3. Thread Pool Configuration**
```
Tomcat Thread Pool:
    ↓
Default settings:
    - Min threads: 10
    - Max threads: 200
    - Max connections: 8192
    - Connection timeout: 20000ms
    ↓
Thread lifecycle:
    1. Acceptor thread listens on port 8080
    2. New connection → assigns worker thread
    3. Worker thread processes request
    4. Thread returns to pool after response
```

#### **4. Request Processing Pipeline**
```
Client request arrives:
    ↓
1. Acceptor Thread:
    - Listens on ServerSocket (port 8080)
    - Accepts new TCP connection
    - Creates Socket object
    ↓
2. Worker Thread Assignment:
    - Gets thread from pool
    - Assigns socket to thread
    ↓
3. HTTP Parsing:
    - Reads bytes from socket
    - Parses HTTP request:
        * Request line (GET /api/appointments HTTP/1.1)
        * Headers (Authorization, Content-Type, etc.)
        * Body (JSON payload)
    ↓
4. Request Object Creation:
    - Creates HttpServletRequest
    - Creates HttpServletResponse
    ↓
5. Filter Chain Execution:
    - JwtFilter
    - CorsFilter
    - CharacterEncodingFilter
    ↓
6. DispatcherServlet:
    - Routes to controller
    - Executes business logic
    ↓
7. Response Writing:
    - Serializes response to bytes
    - Writes to socket output stream
    - Flushes and closes connection
    ↓
8. Thread Returns to Pool:
    - Ready for next request
```

### **Tomcat Server Lifecycle**

```
STARTING → STARTED → RUNNING → STOPPING → STOPPED
    ↓         ↓          ↓          ↓          ↓
  Init    Bind      Accept    Reject     Close
  beans   port      requests  requests   sockets
```

#### **Server States:**

**STARTING:**
- Loading configuration
- Initializing connectors
- Starting thread pools

**STARTED:**
- Port 8080 bound
- Listening for connections
- Application context loaded

**RUNNING:**
- Processing requests
- Managing sessions
- Handling concurrent connections

**STOPPING:**
- Rejecting new connections
- Completing active requests
- Shutting down gracefully

**STOPPED:**
- All connections closed
- Resources released
- JVM can exit

---

## 🔄 Complete Application Lifecycle

### **1. Application Start**
```
Terminal: mvn spring-boot:run (or java -jar app.jar)
    ↓
JVM starts → Main method executes
    ↓
Spring Boot initializes:
    ├── Load application.properties
    ├── Create ApplicationContext
    ├── Scan components
    ├── Initialize beans
    ├── Connect to database
    ├── Configure security
    └── Start Tomcat server
    ↓
Tomcat binds to port 8080
    ↓
Application ready: "Started HealthCareManagementApplication in 5.234 seconds"
```

### **2. Runtime Operation**
```
Tomcat continuously:
    ↓
1. Listens on port 8080
    ↓
2. Accepts incoming connections
    ↓
3. Assigns worker threads
    ↓
4. Processes requests through:
    - Security filters
    - Controllers
    - Services
    - Repositories
    ↓
5. Returns responses
    ↓
6. Manages sessions
    ↓
7. Handles errors/exceptions
```

### **3. Concurrent Request Handling**
```
Multiple users access simultaneously:
    ↓
Request 1: Patient books appointment
    Thread-1 → JwtFilter → AppointmentController → Service → DB
    ↓
Request 2: Doctor views schedule
    Thread-2 → JwtFilter → AvailabilityController → Service → DB
    ↓
Request 3: Admin views users
    Thread-3 → JwtFilter → AdminController → Service → DB
    ↓
All execute in parallel:
    - Separate threads
    - Separate database connections
    - Separate transaction contexts
    - Thread-safe Spring beans (singleton scope)
```

### **4. Database Transaction Management**
```
For each request:
    ↓
1. Service method starts:
    @Transactional annotation detected
    ↓
2. Transaction begins:
    - Get connection from pool
    - Set auto-commit = false
    - Begin transaction
    ↓
3. Execute operations:
    - Multiple repository calls
    - All in same transaction
    ↓
4. Method completes successfully:
    - Commit transaction
    - Release connection to pool
    ↓
5. Exception occurs:
    - Rollback transaction
    - Release connection
    - Throw exception to controller
```

### **5. Application Shutdown**
```
Shutdown signal received (Ctrl+C or kill):
    ↓
1. Spring Boot shutdown hook:
    - Stop accepting new requests
    ↓
2. Graceful shutdown:
    - Wait for active requests (max 30s)
    - Complete ongoing transactions
    ↓
3. Close resources:
    - Close database connections
    - Shutdown thread pools
    - Release file handles
    ↓
4. Stop Tomcat:
    - Unbind port 8080
    - Close server socket
    ↓
5. Destroy Spring context:
    - Call @PreDestroy methods
    - Destroy beans
    ↓
6. JVM exits
```

---

## 📊 Performance & Monitoring

### **Key Metrics**

**Tomcat Metrics:**
- Active threads: Current requests being processed
- Thread pool usage: % of max threads in use
- Request count: Total requests processed
- Error count: Failed requests
- Average response time: Performance indicator

**Database Metrics:**
- Connection pool size: Active DB connections
- Query execution time: Database performance
- Transaction count: DB operations

**JVM Metrics:**
- Heap memory usage: Application memory
- Garbage collection: Memory cleanup frequency
- CPU usage: Processing load

---

## 🎯 Summary

**Application Flow:**
1. **Start:** JVM → Spring Boot → Tomcat → Port 8080
2. **Request:** Client → Tomcat → Filters → Controller → Service → Repository → Database
3. **Response:** Database → Repository → Service → Controller → Tomcat → Client
4. **Concurrent:** Multiple threads handle multiple requests simultaneously
5. **Shutdown:** Graceful stop → Close resources → Exit

**Key Components:**
- **Tomcat:** Web server handling HTTP requests
- **Spring Boot:** Application framework managing beans
- **DispatcherServlet:** Routes requests to controllers
- **Security Filters:** JWT authentication
- **Thread Pool:** Concurrent request processing
- **Database Pool:** Efficient database connections
    - Set ID on appointment object
    - Return managed entity
```

##### **Step 6: Database Transaction**
```
@Transactional annotation ensures:
    ↓
1. Transaction begins
    ↓
2. All database operations execute:
    - Update availability (set isBooked = true)
    - Insert appointment
    - Insert notifications (2 records)
    ↓
3. If all succeed:
    - COMMIT transaction
    ↓
4. If any fails:
    - ROLLBACK all changes
    - Throw exception
```

##### **Step 7: Response Serialization**
```
Service returns Appointment object:
    ↓
Jackson JSON converter:
    ↓
1. Reads @JsonIgnore annotations
    - Skips circular references
    ↓
2. Converts Java object to JSON:
    {
        "id": 456,
        "patient": { "id": 1, "name": "John" },
        "doctor": { "id": 2, "name": "Dr. Smith" },
        "status": "Scheduled",
        "createdAt": "2024-01-15T10:30:00"
    }
    ↓
3. Sets response headers:
    Content-Type: application/json
    ↓
4. Writes JSON to response body
```

##### **Step 8: HTTP Response**
```
DispatcherServlet sends response:
    ↓
HTTP/1.1 200 OK
Content-Type: application/json
{
    "id": 456,
    "patient": {...},
    "doctor": {...},
    "status": "Scheduled"
}
```

#### **Frontend Response Handling**
```
Axios receives response:
    ↓
1. Promise resolves:
    const response = await api.post(...)
    ↓
2. Success handler:
    alert("Success! Your appointment is confirmed.");
    navigate('/my-appointments');
    ↓
3. React Router navigates:
    - URL changes to /my-appointments
    - MyAppointments component loads
    ↓
4. Component fetches updated data:
    useEffect(() => {
        fetchAppointments();
    }, []);
    ↓
5. New appointment displayed in list
```

---

## 🔐 Authentication Flow (Detailed)

### **Login Process**

#### **Frontend**
```
1. User enters email and password
    ↓
2. Form submission:
    handleLogin(e) {
        e.preventDefault();
        const response = await api.post('/auth/login', {
            email: email,
            password: password
        });
    }
    ↓
3. Request sent to backend
```

#### **Backend**
```
1. AuthController.login() receives request:
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginData)
    ↓
2. AuthService.login() validates:
    - Find user by email
    - BCrypt.matches(password, user.getPassword())
    - Check if user.isEnabled()
    ↓
3. If valid:
    - JwtUtil.generateToken(email, role)
    - Create JWT with claims:
        {
            "sub": "patient@email.com",
            "role": "PATIENT",
            "iat": 1234567890,
            "exp": 1234654290
        }
    - Sign with secret key
    ↓
4. Return response:
    {
        "token": "eyJhbGciOiJIUzI1NiIs...",
        "role": "PATIENT"
    }
```

#### **Frontend Storage**
```
Response received:
    ↓
1. Store in localStorage:
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('role', response.data.role);
    localStorage.setItem('currentUser', JSON.stringify(user));
    ↓
2. Axios interceptor configured:
    api.interceptors.request.use(config => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    });
    ↓
3. Navigate to home page
```

### **Subsequent Requests**
```
Every API call:
    ↓
1. Axios interceptor adds token automatically
    ↓
2. Backend JwtFilter validates token
    ↓
3. Principal object available in controllers:
    Principal principal → principal.getName() → email
    ↓
4. Service layer uses email to fetch user data
```

---

## 🔄 State Management Flow

### **React Component State**
```
Component loads:
    ↓
1. useState initialization:
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    ↓
2. useEffect triggers:
    useEffect(() => {
        fetchAppointments();
    }, []);
    ↓
3. API call:
    const fetchAppointments = async () => {
        setLoading(true);
        const response = await api.get('/api/appointments/...');
        setAppointments(response.data);
        setLoading(false);
    };
    ↓
4. State update triggers re-render:
    - Virtual DOM diff
    - Real DOM updated
    - UI reflects new data
```

### **Notification State Management**
```
NotificationBell component:
    ↓
1. Fetch user ID:
    useEffect(() => {
        const response = await api.get('/auth/me');
        setUserId(response.data.id);
    }, []);
    ↓
2. Fetch notifications when userId changes:
    useEffect(() => {
        if (userId) {
            fetchNotifications();
        }
    }, [userId]);
    ↓
3. Delete notification:
    handleDelete(notifId) {
        await api.delete(`/api/notifications/${notifId}`);
        setNotifications(notifications.filter(n => n.id !== notifId));
    }
    ↓
4. Count badge updates automatically:
    {notifications.length > 0 && (
        <span className="badge">{notifications.length}</span>
    )}
```

---

## 📊 Database Transaction Flow

### **Example: Cancel Appointment**
```
1. Service method annotated with @Transactional:
    @Transactional
    public void cancelAppointmentByEmail(...)
    ↓
2. Transaction begins (auto)
    ↓
3. Multiple database operations:
    a. Find appointment by ID
    b. Create notification for doctor
    c. Create notification for patient
    d. Delete appointment
    e. Update availability (set isBooked = false)
    ↓
4. All operations succeed:
    - Transaction COMMITS
    - Changes permanent
    ↓
5. If any operation fails:
    - Transaction ROLLBACKS
    - All changes reverted
    - Exception thrown
```

---

## 🎯 Complete Request Lifecycle Summary

```
1. User Action (Frontend)
    ↓
2. Event Handler Triggered
    ↓
3. API Call (Axios)
    ↓
4. HTTP Request Sent
    ↓
5. Tomcat Receives Request
    ↓
6. Security Filter (JWT Validation)
    ↓
7. DispatcherServlet Routes Request
    ↓
8. Controller Method Invoked
    ↓
9. Service Layer Business Logic
    ↓
10. Repository Layer Data Access
    ↓
11. JPA/Hibernate SQL Generation
    ↓
12. Database Query Execution
    ↓
13. Transaction Commit/Rollback
    ↓
14. Result Returned to Service
    ↓
15. Service Returns to Controller
    ↓
16. JSON Serialization
    ↓
17. HTTP Response Sent
    ↓
18. Axios Receives Response
    ↓
19. State Updated (React)
    ↓
20. Component Re-renders
    ↓
21. UI Updated (User Sees Result)
```

---

## 🚀 Application Shutdown

### **Backend Shutdown**
```
1. Shutdown signal received (Ctrl+C)
    ↓
2. Spring Context shutdown:
    - @PreDestroy methods called
    - Beans destroyed in reverse order
    ↓
3. Database connections closed:
    - Connection pool drained
    - Active transactions rolled back
    ↓
4. Tomcat server stops:
    - Active requests completed
    - Server socket closed
    ↓
5. JVM exits
```

### **Frontend Shutdown**
```
1. Browser tab closed or page refreshed
    ↓
2. React cleanup:
    - useEffect cleanup functions run
    - Event listeners removed
    - Timers cleared
    ↓
3. Memory released
```

---

## 📝 Key Takeaways

1. **Spring Boot** handles all infrastructure setup automatically
2. **Component Scanning** discovers and registers all beans
3. **Dependency Injection** wires components together
4. **JPA/Hibernate** manages database operations
5. **JWT Filter** secures all endpoints
6. **React** manages UI state and rendering
7. **Axios** handles HTTP communication
8. **Transactions** ensure data consistency

---

**This document explains the complete technical workflow from application startup to request processing and shutdown.**
