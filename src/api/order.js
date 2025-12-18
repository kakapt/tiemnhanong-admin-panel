import axios from './axios';

export default {
    /**
     * Fetch a paginated list of all orders (Admin only).
     * @param {Object} params - Query filters (page, limit, search, status).
     */
    listAdminOrders(params) {
        return axios.get('/admin/orders', { params });
    },

    /**
     * Fetch full details of a specific order.
     * @param {string} id - UUID or Order Number.
     */
    getOrderDetail(id) {
        return axios.get(`/admin/orders/${id}`);
    },

    /**
     * Update order delivery or payment status.
     * @param {string} id - Order ID.
     * @param {Object} payload - { delivery_status, payment_status }
     */
    updateStatus(id, payload) {
        return axios.patch(`/admin/orders/${id}/status`, payload);
    }
};
