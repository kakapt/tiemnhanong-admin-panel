import { defineStore } from 'pinia';
import axios from '@/api/axios';
import { message } from 'ant-design-vue';

export const useAuthStore = defineStore('auth', {
    state: () => ({
        token: localStorage.getItem('token') || '',
        user: null,
    }),
    actions: {
        async login(email, password) {
            try {
                // Adjust endpoint based on your actual auth backend
                const res = await axios.post('/admin/auth/login', { email, password });

                this.token = res.data.accessToken;
                this.user = res.data.user;

                // Save to browser storage so refresh works
                localStorage.setItem('token', this.token);

                return true;
            } catch (error) {
                message.error(error.response?.data?.message || 'Đăng nhập thất bại');
                this.token = '';
                this.user = null;
                localStorage.removeItem('token');
                return false;
            }
        },
        logout() {
            this.token = '';
            this.user = null;
            localStorage.removeItem('token');
            // Redirect handled by router or component
        }
    }
});
