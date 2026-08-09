import { defineStore } from 'pinia';
import userApi from '@/api/user';
import { message } from 'ant-design-vue';

export const useUserStore = defineStore('user', {
    state: () => ({
        users: [],
        total: 0,
        loading: false,
        params: {
            page: 1,
            limit: 10,
            search: ''
        }
    }),
    actions: {
        async fetchUsers() {
            this.loading = true;
            try {
                const { data } = await userApi.listAdmin(this.params);
                this.users = data.data;
                this.total = data.pagination.total;
            } catch (err) {
                message.error('Không thể tải danh sách khách hàng');
            } finally {
                this.loading = false;
            }
        },
        async togglePayLater(user) {
            try {
                const newStatus = !user.is_pay_later_approved;
                await userApi.togglePayLater(user.user_id, newStatus);
                message.success(`Đã ${newStatus ? 'bật' : 'tắt'} Mua trả sau cho ${user.name}`);
                await this.fetchUsers();
            } catch (err) {
                message.error('Cập nhật thất bại');
            }
        },
        setPage(page) {
            this.params.page = page;
            this.fetchUsers();
        },
        setSearch(query) {
            this.params.search = query;
            this.params.page = 1;
            this.fetchUsers();
        },
        async toggleUserLock(user) {
            try {
                const newStatus = !user.is_locked;
                await userApi.toggleLock(user.user_id, newStatus);
                message.success(`Đã ${newStatus ? 'khóa' : 'mở khóa'} tài khoản`);
                await this.fetchUsers(); // Refresh the list
            } catch (err) {
                message.error('Không thể cập nhật trạng thái tài khoản');
            }
        },
    }
});
