import axios from './axios';

export default {
    listAdmin() { return axios.get('/admin/coupons'); },
    create(data) { return axios.post('/admin/coupons', data); },
    update(id, data) { return axios.patch(`/admin/coupons/${id}`, data); },
    delete(id) { return axios.delete(`/admin/coupons/${id}`); }
};
