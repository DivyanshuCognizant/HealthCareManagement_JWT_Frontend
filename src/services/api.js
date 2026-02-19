import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8081', 
    headers: {
        'Content-Type': 'application/json'
    }
});

// --- ADD THIS INTERCEPTOR ---
api.interceptors.request.use(
    (config) => {
        // Retrieve the token saved during login
        const token = localStorage.getItem('token'); 
        
        if (token) {
            // Adds "Bearer <your_token>" to the Authorization header
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;