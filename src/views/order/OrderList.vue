<template>
  <div class="order-list">
    <a-card :bordered="false">
      <div class="header-actions">
        <h2>Order Management</h2>
      </div>

      <div class="filters">
        <a-input-search
          v-model:value="searchQuery"
          placeholder="Search Order # or Phone"
          style="width: 300px"
          @search="handleSearch"
          allow-clear
        />

        <a-select
          v-model:value="deliveryStatusFilter"
          placeholder="Delivery Status"
          style="width: 180px"
          allow-clear
          @change="handleSearch"
        >
          <a-select-option value="PROCESSING">Processing</a-select-option>
          <a-select-option value="SHIPPING">Shipping</a-select-option>
          <a-select-option value="DELIVERED">Delivered</a-select-option>
          <a-select-option value="CANCELLED">Cancelled</a-select-option>
        </a-select>

        <a-select
          v-model:value="paymentStatusFilter"
          placeholder="Payment Status"
          style="width: 180px"
          allow-clear
          @change="handleSearch"
        >
          <a-select-option value="PENDING">Pending</a-select-option>
          <a-select-option value="PAID">Paid</a-select-option>
        </a-select>
      </div>

      <a-table
        :columns="columns"
        :data-source="orderStore.orders"
        :pagination="pagination"
        :loading="orderStore.loading"
        @change="handleTableChange"
        row-key="order_id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'order_number'">
            <a @click="$router.push(`/orders/${record.order_id}`)">
              #{{ record.order_number }}
            </a>
          </template>

          <template v-if="column.key === 'total_amount'">
            {{ formatCurrency(record.total_amount) }}
          </template>

          <template v-if="column.key === 'delivery_status'">
            <a-tag :color="getDeliveryColor(record.delivery_status)">
              {{ record.delivery_status }}
            </a-tag>
          </template>

          <template v-if="column.key === 'created_at'">
            <a-tooltip :title="dateUtils.formatFull(record.created_at)">
              <span>{{ dateUtils.formatRelative(record.created_at) }}</span>
            </a-tooltip>
          </template>

          <template v-if="column.key === 'action'">
            <a-button type="link" @click="$router.push(`/orders/${record.order_id}`)">
              View
            </a-button>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useOrderStore } from '@/stores/order';
import { dateUtils } from '@/utils/date'; // Import your global utility

const orderStore = useOrderStore();
const searchQuery = ref('');
const deliveryStatusFilter = ref(null);
const paymentStatusFilter = ref(null);

const columns = [
  { title: 'Order #', key: 'order_number', width: 120 },
  { title: 'Customer', dataIndex: 'shipping_name', key: 'customer' },
  { title: 'Total', key: 'total_amount', align: 'right' },
  { title: 'Payment', dataIndex: 'payment_status', key: 'payment_status' },
  { title: 'Delivery', key: 'delivery_status', width: 140 },
  { title: 'Date', key: 'created_at', width: 160 }, // Changed key to ensure template matches
  { title: 'Action', key: 'action', width: 80 }
];

const pagination = computed(() => ({
  total: orderStore.pagination.total,
  current: orderStore.pagination.current,
  pageSize: orderStore.pagination.pageSize,
}));

const loadOrders = (page = orderStore.pagination.current) => {
  orderStore.fetchOrders({
    page,
    search: searchQuery.value,
    delivery_status: deliveryStatusFilter.value,
    payment_status: paymentStatusFilter.value
  });
};

onMounted(() => loadOrders());

const handleSearch = () => loadOrders(1);

const handleTableChange = (pag) => {
  orderStore.pagination.pageSize = pag.pageSize;
  loadOrders(pag.current);
};

// Local Formatting Helpers
const formatCurrency = (val) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

const getDeliveryColor = (status) => {
  const map = { PROCESSING: 'blue', SHIPPING: 'orange', DELIVERED: 'green', CANCELLED: 'red' };
  return map[status] || 'default';
};
</script>

<style scoped>
.filters { margin-bottom: 16px; display: flex; gap: 12px; align-items: center; }
</style>
