import axios from './axios';

export default {
    getTree() {
        return axios.get('/categories', { params: { view: 'tree' } });
    },
    create(data) {
        return axios.post('/categories', data);
    },
    update(id, data) {
        return axios.put(`/categories/${id}`, data);
    },
    delete(id) {
        return axios.delete(`/categories/${id}`);
    }
};
