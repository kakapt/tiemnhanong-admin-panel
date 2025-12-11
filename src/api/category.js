import axios from './axios';

export default {
    // Fetch tree structure
    getTree() {
        return axios.get('/categories', { params: { view: 'tree' } });
    },
    // Create category
    create(data) {
        return axios.post('/categories', data);
    },
    // Update category
    update(id, data) {
        return axios.put(`/categories/${id}`, data);
    },
    // Delete category
    delete(id) {
        return axios.delete(`/categories/${id}`);
    }
};
