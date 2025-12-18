import axios from 'axios';

const instance = axios.create({
    baseURL: 'http://localhost:3000/api/v1',
    timeout: 10000,
    withCredentials: true // <--- CRITICAL: Allows sending cookies (Refresh Token)
});

// Request Interceptor: Attach Access Token
instance.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response Interceptor: Handle 401 & Auto-Refresh
instance.interceptors.response.use(
    response => response,
    async error => {
        const originalRequest = error.config;

        // Check if error is 401 (Unauthorized) and we haven't retried yet
        if (error.response && error.response.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true; // Prevent infinite loops

            try {
                // 1. Call the Refresh Endpoint
                // We send NO data. The browser automatically includes the 'refreshToken' cookie.
                // Ensure this URL matches your backend route exactly!
                const { data } = await instance.post('/auth/refresh-token');

                // 2. Save the new Access Token from the response body
                const newAccessToken = data.accessToken;
                localStorage.setItem('token', newAccessToken);

                // 3. Update headers
                instance.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;
                originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;

                // 4. Retry the original request with the fresh token
                return instance(originalRequest);

            } catch (refreshError) {
                // 5. If Refresh fails (Cookie expired or invalid), Logout
                console.error("Session expired:", refreshError);
                localStorage.removeItem('token');
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default instance;
