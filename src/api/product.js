import axios from './axios';

export default {
    // --- Products ---
    list(params) {
        return axios.get('/products', { params });
    },
    get(id) {
        return axios.get(`/products/${id}`);
    },
    create(data) {
        return axios.post('/products', data);
    },
    update(id, data) {
        return axios.put(`/products/${id}`, data);
    },

    // --- Variants ---
    createVariant(productId, data) {
        return axios.post(`/products/${productId}/variants`, data);
    },
    updateVariant(variantId, data) {
        return axios.put(`/product-variants/${variantId}`, data);
    },
    deleteVariant(variantId) {
        return axios.delete(`/product-variants/${variantId}`);
    },

    // --- Images ---
    // Supports File[] or { urls: string[] }
    uploadImages(productId, payload) {
        // Check if payload is FormData (files) or JSON (URLs)
        if (payload instanceof FormData) {
            return axios.post(`/products/${productId}/images`, payload, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
        } else {
            // JSON body for URLs
            return axios.post(`/products/${productId}/images`, payload);
        }
    },
    reorderImages(productId, imageIds) {
        return axios.put(`/products/${productId}/images/reorder`, { imageIds });
    },
    setThumbnail(imageId) {
        return axios.put(`/product-images/${imageId}`, { is_thumbnail: true });
    },
    deleteImage(imageId) {
        return axios.delete(`/product-images/${imageId}`);
    }
};
