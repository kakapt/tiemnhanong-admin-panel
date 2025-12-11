import axios from 'axios';

const instance = axios.create({
    baseURL: 'http://localhost:3000/api/v1', // CHANGE THIS if your backend runs on a different port
    timeout: 10000,
});

// Request Interceptor: Attach Token
instance.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response Interceptor: Handle Errors
instance.interceptors.response.use(
    response => response,
    error => {
        if (error.response && error.response.status === 401) {
            // Token expired or invalid - logout user
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default instance;
