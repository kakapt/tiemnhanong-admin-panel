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
        // Check if payload is FormData (files)
        if (payload instanceof FormData) {
            return axios.post(`/products/${productId}/images`, payload, {
                // FIX: Force 'Content-Type' to undefined.
                // This removes 'application/json' and lets the browser set
                // 'multipart/form-data; boundary=----...' automatically.
                headers: { 'Content-Type': undefined }
            });
        } else {
            // JSON body for URLs
            return axios.post(`/products/${productId}/images`, payload);
        }
    },

    // ADD THIS FUNCTION:
    uploadImageUrl(productId, url) {
        return axios.post(`/products/${productId}/images`, { urls: [url] });
    },

    reorderImages(productId, imageIds) {
        return axios.put(`/products/${productId}/images/reorder`, { imageIds });
    },
    setThumbnail(imageId) {
        return axios.put(`/product-images/${imageId}`, { is_thumbnail: true });
    },
    deleteImage(imageId) {
        return axios.delete(`/product-images/${imageId}`);
    },

    // Reorder Images (PUT)
    reorderImages(productId, imageIds) {
        return axios.put(`/products/${productId}/images/reorder`, { imageIds });
    },

    // Assign Image to Variant (PATCH)
    assignImageToVariant(productId, imageId, variantId) {
        return axios.patch(`/products/${productId}/images/${imageId}/assign`, {
            variant_id: variantId
        });
    },

    deactivateProduct(id) {
        return axios.put(`/products/${id}/deactivate`);
    },

    reactivateProduct(id) {
        return axios.put(`/products/${id}/reactivate`);
    },

    deactivateVariant(id) {
        return axios.put(`/product-variants/${id}/deactivate`);
    },

    reactivateVariant(id) {
        return axios.put(`/product-variants/${id}/reactivate`);
    }
};
