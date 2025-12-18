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
