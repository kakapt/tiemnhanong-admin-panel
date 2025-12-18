import axios from './axios';

export default {
    listAdmin(params) {
        return axios.get('/admin/users', { params });
    },
    getDetails(id) {
        return axios.get(`/admin/users/${id}`);
    },
    togglePayLater(id, status) {
        return axios.patch(`/admin/users/${id}/pay-later`, { is_pay_later_approved: status });
    },
    adjustBalance(id, data) {
        return axios.post(`/admin/users/${id}/adjust-balance`, data);
    },
    toggleLock(id, status) {
        return axios.patch(`/admin/users/${id}/lock`, { is_locked: status });
    }
};
