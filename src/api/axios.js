import axios from 'axios';

const instance = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: 10000,
    withCredentials: true
});

// Request Interceptor: Attach Access Token
instance.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Single-flight Refresh: Share one in-flight refresh across concurrent 401s so we
// don't spam the refresh-token endpoint.
let refreshPromise = null;

// Endpoints that must NEVER trigger a refresh:
// - /auth/login -> a 401 here means WRONG CREDENTIALS, not an expired session.
// - refresh-token itself -> a 401 here must not recursively refresh (infinite loop).
const isAuthEndpoint = url => {
    const path = url || '';
    return path.includes('/auth/login') || path.includes('refresh-token');
};

// Response Interceptor: Handle 401 & Auto-Refresh
instance.interceptors.response.use(
    response => response,
    async error => {
        const originalRequest = error.config;

        // Only handle 401 (Unauthorized) responses
        if (!error.response || error.response.status !== 401) {
            return Promise.reject(error);
        }

        // Never refresh for auth endpoints or retry a request more than once
        if (originalRequest._retry || isAuthEndpoint(originalRequest.url)) {
            return Promise.reject(error);
        }

        // If there is no access token there is nothing to refresh:
        // a tokenless 401 is simply a rejected call (e.g. bad login).
        if (!localStorage.getItem('token')) {
            return Promise.reject(error);
        }

        // Ensure exactly one refresh request runs at a time
        if (!refreshPromise) {
            refreshPromise = instance
                .post('/auth/refresh-token') // refreshToken cookie auto-sent via withCredentials
                .then(({ data }) => {
                    // Save the new Access Token from the response body
                    const newAccessToken = data.accessToken;
                    localStorage.setItem('token', newAccessToken);
                    return newAccessToken;
                })
                .catch(refreshError => {
                    // Refresh failed (cookie expired or invalid) -> logout
                    console.error('Session expired:', refreshError);
                    localStorage.removeItem('token');
                    if (window.location.pathname !== '/login') {
                        window.location.href = '/login';
                    }
                    throw refreshError;
                })
                .finally(() => {
                    refreshPromise = null;
                });
        }

        try {
            const newAccessToken = await refreshPromise;
            originalRequest._retry = true;
            originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
            return instance(originalRequest);
        } catch (refreshError) {
            return Promise.reject(refreshError);
        }
    }
);

export default instance;
