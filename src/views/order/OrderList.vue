<template>
  <div class="order-list">
    <a-card :bordered="false">
      <div class="header-actions">
        <h2>Quản lý đơn hàng</h2>
      </div>

      <div class="filters">
        <a-input-search
          v-model:value="searchQuery"
          placeholder="Tìm theo mã đơn hoặc số điện thoại"
          style="width: 300px"
          @search="handleSearch"
          allow-clear
        />

        <a-select
          v-model:value="deliveryStatusFilter"
          placeholder="Trạng thái giao hàng"
          style="width: 180px"
          allow-clear
          @change="handleSearch"
        >
          <a-select-option value="PROCESSING">Đang xử lý</a-select-option>
          <a-select-option value="SHIPPING">Đang giao</a-select-option>
          <a-select-option value="DELIVERED">Đã giao</a-select-option>
          <a-select-option value="CANCELLED">Đã hủy</a-select-option>
        </a-select>

        <a-select
          v-model:value="paymentStatusFilter"
          placeholder="Trạng thái thanh toán"
          style="width: 180px"
          allow-clear
          @change="handleSearch"
        >
          <a-select-option value="PENDING">Chưa thanh toán</a-select-option>
          <a-select-option value="PAID">Đã thanh toán</a-select-option>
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
              {{ getDeliveryLabel(record.delivery_status) }}
            </a-tag>
          </template>

          <template v-if="column.key === 'payment_status'">
            {{ getPaymentLabel(record.payment_status) }}
          </template>

          <template v-if="column.key === 'created_at'">
            <a-tooltip :title="dateUtils.formatFull(record.created_at)">
              <span>{{ dateUtils.formatRelative(record.created_at) }}</span>
            </a-tooltip>
          </template>

          <template v-if="column.key === 'action'">
            <a-button type="link" @click="$router.push(`/orders/${record.order_id}`)">
              Xem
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
  { title: 'Mã đơn', key: 'order_number', width: 120 },
  { title: 'Khách hàng', dataIndex: 'shipping_name', key: 'customer' },
  { title: 'Tổng tiền', key: 'total_amount', align: 'right' },
  { title: 'Thanh toán', dataIndex: 'payment_status', key: 'payment_status' },
  { title: 'Giao hàng', key: 'delivery_status', width: 140 },
  { title: 'Ngày đặt', key: 'created_at', width: 160 }, // Changed key to ensure template matches
  { title: 'Thao tác', key: 'action', width: 80 }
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

const getDeliveryLabel = (status) => {
  const map = { PROCESSING: 'Đang xử lý', SHIPPING: 'Đang giao', DELIVERED: 'Đã giao', CANCELLED: 'Đã hủy' };
  return map[status] || status;
};

const getPaymentLabel = (status) => {
  const map = { PENDING: 'Chưa thanh toán', PAID: 'Đã thanh toán' };
  return map[status] || status;
};
</script>

<style scoped>
.filters { margin-bottom: 16px; display: flex; gap: 12px; align-items: center; }
</style>
