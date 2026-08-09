import { defineStore } from 'pinia';
import orderApi from '@/api/order';
import { message } from 'ant-design-vue';

export const useOrderStore = defineStore('order', {
    state: () => ({
        orders: [],
        currentOrder: null, // Holds details for the OrderDetail view
        loading: false,
        pagination: {
            current: 1,
            pageSize: 20,
            total: 0
        }
    }),
    actions: {
        /**
         * Fetch orders for the list view with filtering and pagination.
         */
        async fetchOrders(params = {}) {
            this.loading = true;
            try {
                const { data } = await orderApi.listAdminOrders({
                    page: params.page || this.pagination.current,
                    limit: params.limit || this.pagination.pageSize,
                    ...params
                });

                this.orders = data.data;
                this.pagination.total = data.pagination.total;
                this.pagination.current = data.pagination.page;
            } catch (err) {
                console.error(err);
                message.error('Không thể tải danh sách đơn hàng');
            } finally {
                this.loading = false;
            }
        },

        /**
         * Fetch a single order's details.
         */
        async fetchOrderDetail(id) {
            this.loading = true;
            try {
                const { data } = await orderApi.getOrderDetail(id);
                this.currentOrder = data;
            } catch (err) {
                console.error(err);
                message.error('Không thể tải chi tiết đơn hàng');
            } finally {
                this.loading = false;
            }
        },

        /**
         * Update the status of an order and refresh the local data.
         */
        async updateOrderStatus(id, payload) {
            try {
                await orderApi.updateStatus(id, payload);
                message.success('Đã cập nhật trạng thái đơn hàng');

                // If we are currently viewing this order's details, refresh them
                if (this.currentOrder && (this.currentOrder.order_id === id || this.currentOrder.order_number.toString() === id)) {
                    await this.fetchOrderDetail(id);
                }

                // Refresh the list if it's currently loaded
                if (this.orders.length > 0) {
                    await this.fetchOrders();
                }
                return true;
            } catch (err) {
                console.error(err);
                message.error(err.response?.data?.message || 'Không thể cập nhật trạng thái');
                return false;
            }
        }
    }
});
