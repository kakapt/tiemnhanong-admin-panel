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
                message.error('Failed to load categories');
            } finally {
                this.loading = false;
            }
        },
        async createCategory(payload) {
            try {
                await categoryApi.create(payload);
                message.success('Created successfully');
                await this.fetchTree(); // Reload tree
                return true;
            } catch (err) {
                message.error(err.response?.data?.message || 'Error creating category');
                return false;
            }
        },
        async updateCategory(id, name) {
            try {
                await categoryApi.update(id, { name });
                message.success('Updated successfully');
                await this.fetchTree();
                return true;
            } catch (err) {
                message.error('Error updating category');
                return false;
            }
        },
        async deleteCategory(id) {
            try {
                await categoryApi.delete(id);
                message.success('Deleted successfully');
                await this.fetchTree();
            } catch (err) {
                message.error('Error deleting category');
            }
        }
    }
});
