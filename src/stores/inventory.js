import { defineStore } from 'pinia';
import inventoryApi from '@/api/inventory';

export const useInventoryStore = defineStore('inventory', {
    state: () => ({
        items: [],
        loading: false,
    }),
    actions: {
        async fetchInventory(params) {
            this.loading = true;
            try {
                const { data } = await inventoryApi.list(params);
                this.items = data;
            } finally {
                this.loading = false;
            }
        }
    }
});
