import { defineStore } from 'pinia';
import productApi from '@/api/product';
import { message } from 'ant-design-vue';

export const useProductStore = defineStore('product', {
    state: () => ({
        products: [],
        currentProduct: null,
        loading: false,
        pagination: {
            current: 1,
            pageSize: 20,
            total: 0
        }
    }),
    actions: {
        async fetchProducts(params = {}) {
            this.loading = true;
            try {
                const { data } = await productApi.list({
                    page: params.page || this.pagination.current,
                    limit: params.limit || this.pagination.pageSize,
                    ...params
                });
                this.products = data.data;
                this.pagination.total = data.pagination.total;
                this.pagination.current = data.pagination.page;
            } catch (err) {
                message.error('Không thể tải sản phẩm');
            } finally {
                this.loading = false;
            }
        },

        async fetchProductDetail(id) {
            this.loading = true;
            try {
                const { data } = await productApi.get(id);
                this.currentProduct = data;
            } catch (err) {
                message.error('Không thể tải chi tiết');
            } finally {
                this.loading = false;
            }
        },

        async createProduct(payload) {
            try {
                const { data } = await productApi.create(payload);
                message.success('Đã tạo sản phẩm');
                return data.product_id;
            } catch (err) {
                message.error(err.response?.data?.message || 'Tạo sản phẩm thất bại');
                return null;
            }
        },

        async updateProduct(id, payload) {
            try {
                await productApi.update(id, payload);
                message.success('Đã cập nhật sản phẩm');
                await this.fetchProductDetail(id);
                return true;
            } catch (err) {
                message.error('Cập nhật thất bại');
                return false;
            }
        },

        async refreshImages(productId) {
            if (this.currentProduct && this.currentProduct.product_id === productId) {
                await this.fetchProductDetail(productId);
            }
        }
    }
});
