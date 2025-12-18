import axios from './axios';

export default {
    list(params) { return axios.get('/admin/inventory', { params }); },
    adjust(data) { return axios.post('/admin/inventory/adjust', data); }
};
