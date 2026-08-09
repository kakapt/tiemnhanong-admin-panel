import { defineStore } from 'pinia';
import categoryApi from '@/api/category';
import { message } from 'ant-design-vue';

export const useCategoryStore = defineStore('category', {
    state: () => ({
        treeData: [],
        loading: false,
    }),
    actions: {
        async fetchTree() {
            this.loading = true;
            try {
                const res = await categoryApi.getTree();
                // Convert API data to Ant Design Tree format
                // API: { category_id, name, children }
                // AntD: { key, title, children }
                const format = (nodes) => nodes.map(n => ({
                    ...n,
                    key: n.category_id,   // Used by Tree component for uniqueness
                    value: n.category_id, // <--- REQUIRED: Used by TreeSelect for the v-model value
                    title: n.name,        // Used for display label
                    children: n.children ? format(n.children) : []
                }));

                this.treeData = format(res.data);
            } catch (err) {
                console.error(err);
                message.error('Không thể tải danh mục');
            } finally {
                this.loading = false;
            }
        },
        async createCategory(payload) {
            try {
                await categoryApi.create(payload);
                message.success('Đã tạo thành công');
                await this.fetchTree(); // Reload tree
                return true;
            } catch (err) {
                message.error(err.response?.data?.message || 'Lỗi khi tạo danh mục');
                return false;
            }
        },
        async updateCategory(id, name) {
            try {
                await categoryApi.update(id, { name });
                message.success('Đã cập nhật thành công');
                await this.fetchTree();
                return true;
            } catch (err) {
                message.error('Lỗi khi cập nhật danh mục');
                return false;
            }
        },
        async deleteCategory(id) {
            try {
                await categoryApi.delete(id);
                message.success('Đã xóa thành công');
                await this.fetchTree();
            } catch (err) {
                message.error('Lỗi khi xóa danh mục');
            }
        }
    }
});
