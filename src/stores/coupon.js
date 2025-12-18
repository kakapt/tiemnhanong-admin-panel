import { defineStore } from 'pinia';
import couponApi from '@/api/coupon';
import { message } from 'ant-design-vue';

export const useCouponStore = defineStore('coupon', {
    state: () => ({
        coupons: [],
        loading: false
    }),
    actions: {
        async fetchCoupons() {
            this.loading = true;
            try {
                const { data } = await couponApi.listAdmin();
                this.coupons = data;
            } finally {
                this.loading = false;
            }
        },

        async toggleCouponStatus(record) {
            const newStatus = !record.is_active;
            try {
                await couponApi.update(record.coupon_id, { is_active: newStatus });
                message.success(`Coupon ${newStatus ? 'activated' : 'deactivated'} successfully`);
                await this.fetchCoupons(); // Refresh list
            } catch (err) {
                message.error('Failed to update coupon status');
            }
        },

        async deleteCoupon(id) {
            try {
                await couponApi.delete(id);
                message.success('Coupon removed');
                await this.fetchCoupons();
            } catch (err) {
                message.error('Failed to delete');
            }
        }
    }
});
