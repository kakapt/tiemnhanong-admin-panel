<template>
  <div class="inventory-container">
    <a-card title="Quản lý kho hàng">
      <template #extra>
        <a-radio-group v-model:value="filter" @change="loadData">
          <a-radio-button value="all">Tất cả</a-radio-button>
          <a-radio-button value="low_stock">Sắp hết hàng</a-radio-button>
          <a-radio-button value="out_of_stock">Hết hàng</a-radio-button>
        </a-radio-group>
      </template>

      <a-table :columns="columns" :data-source="invStore.items" :loading="invStore.loading">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'stock'">
            <a-tag :color="record.stock_quantity <= 0 ? 'red' : (record.stock_quantity <= record.low_stock_threshold ? 'orange' : 'green')">
              {{ record.stock_quantity }} đơn vị
            </a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-button type="link" @click="openAdjustModal(record)">Điều chỉnh tồn kho</a-button>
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
  { title: 'Sản phẩm', key: 'product', customRender: ({ record }) => `${record.product_name} - ${record.variant_name}` },
  { title: 'Tồn kho hiện tại', key: 'stock' },
  { title: 'Ngưỡng', dataIndex: 'low_stock_threshold' },
  { title: 'Thao tác', key: 'action' }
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
