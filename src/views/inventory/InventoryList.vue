<template>
  <div class="inventory-container">
    <a-card title="Inventory Management">
      <template #extra>
        <a-radio-group v-model:value="filter" @change="loadData">
          <a-radio-button value="all">All</a-radio-button>
          <a-radio-button value="low_stock">Low Stock</a-radio-button>
          <a-radio-button value="out_of_stock">Out of Stock</a-radio-button>
        </a-radio-group>
      </template>

      <a-table :columns="columns" :data-source="invStore.items" :loading="invStore.loading">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'stock'">
            <a-tag :color="record.stock_quantity <= 0 ? 'red' : (record.stock_quantity <= record.low_stock_threshold ? 'orange' : 'green')">
              {{ record.stock_quantity }} units
            </a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-button type="link" @click="openAdjustModal(record)">Adjust Stock</a-button>
          </template>
        </template>
      </a-table>
    </a-card>

    <StockAdjustmentModal ref="adjustModal" @success="loadData" />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useInventoryStore } from '@/stores/inventory';
// FIX: Import the modal component
import StockAdjustmentModal from './StockAdjustmentModal.vue';

const invStore = useInventoryStore();
const filter = ref('all');
// FIX: Create a ref for the modal instance
const adjustModal = ref(null);

const columns = [
  { title: 'Product', key: 'product', customRender: ({ record }) => `${record.product_name} - ${record.variant_name}` },
  { title: 'Current Stock', key: 'stock' },
  { title: 'Threshold', dataIndex: 'low_stock_threshold' },
  { title: 'Action', key: 'action' }
];

// FIX: Added the missing function that the template was calling
const openAdjustModal = (record) => {
  if (adjustModal.value) {
    adjustModal.value.show(record);
  }
};

const loadData = () => invStore.fetchInventory({ filter: filter.value });
onMounted(loadData);
</script>
