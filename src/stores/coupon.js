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
                message.success(`Đã ${newStatus ? 'kích hoạt' : 'tắt'} mã giảm giá`);
                await this.fetchCoupons(); // Refresh list
            } catch (err) {
                message.error('Không thể cập nhật trạng thái mã giảm giá');
            }
        },

        async deleteCoupon(id) {
            try {
                await couponApi.delete(id);
                message.success('Đã xóa mã giảm giá');
                await this.fetchCoupons();
            } catch (err) {
                message.error('Không thể xóa');
            }
        }
    }
});
