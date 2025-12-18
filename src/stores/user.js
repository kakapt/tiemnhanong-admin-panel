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
                message.error('Failed to load customers');
            } finally {
                this.loading = false;
            }
        },
        async togglePayLater(user) {
            try {
                const newStatus = !user.is_pay_later_approved;
                await userApi.togglePayLater(user.user_id, newStatus);
                message.success(`Pay Later ${newStatus ? 'enabled' : 'disabled'} for ${user.name}`);
                await this.fetchUsers();
            } catch (err) {
                message.error('Update failed');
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
                message.success(`Account ${newStatus ? 'locked' : 'unlocked'} successfully`);
                await this.fetchUsers(); // Refresh the list
            } catch (err) {
                message.error('Failed to update account status');
            }
        },
    }
});
