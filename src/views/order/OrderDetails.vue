<template>
  <div class="order-details">
    <a-page-header
      v-if="order"
      :title="`Order #${order.order_number}`"
      @back="$router.push('/orders')"
    >
      <template #extra>
        <div class="status-controls">
          <span class="label">Delivery: </span>
          <a-select
            :value="order.delivery_status"
            style="width: 150px; margin-right: 16px"
            @change="val => handleUpdate({ delivery_status: val })"
          >
            <a-select-option value="PROCESSING">Processing</a-select-option>
            <a-select-option value="SHIPPING">Shipping</a-select-option>
            <a-select-option value="DELIVERED">Delivered</a-select-option>
            <a-select-option value="CANCELLED">Cancelled</a-select-option>
          </a-select>

          <span class="label">Payment: </span>
          <a-select
            :value="order.payment_status"
            style="width: 120px"
            @change="val => handleUpdate({ payment_status: val })"
          >
            <a-select-option value="PENDING">Pending</a-select-option>
            <a-select-option value="PAID">Paid</a-select-option>
          </a-select>
        </div>
      </template>
    </a-page-header>

    <a-spin :spinning="orderStore.loading">
      <div v-if="order" class="content">
        <a-row :gutter="24">
          <a-col :span="16">
            <a-card title="Order Items" :bordered="false">
              <a-table :columns="itemColumns" :data-source="order.items" :pagination="false">
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'image'">
                    <img :src="imageUtils.getImageUrl(record.image_url)" class="thumb" v-if="record.image_url" />
                  </template>
                  <template v-if="column.key === 'price'">
                    {{ formatCurrency(record.price) }}
                  </template>
                </template>
              </a-table>
              <div class="total-bar">
                Total: <strong>{{ formatCurrency(order.total_amount) }}</strong>
              </div>
            </a-card>
          </a-col>

          <a-col :span="8">
            <a-card title="Shipping Info" :bordered="false" class="info-card">
              <p><strong>Recipient:</strong> {{ order.shipping_name }}</p>
              <p><strong>Phone:</strong> {{ order.shipping_phone }}</p>
              <p><strong>Address:</strong> {{ order.shipping_address }}</p>
            </a-card>

            <a-card title="Order Timeline" :bordered="false" class="info-card mt-4">
              <p>
                <strong>Placed On:</strong><br />
                {{ dateUtils.formatStandard(order.created_at) }}
                <span class="text-secondary">({{ dateUtils.formatRelative(order.created_at) }})</span>
              </p>
              <p>
                <strong>Last Updated:</strong><br />
                <a-tooltip :title="dateUtils.formatFull(order.updated_at)">
                  {{ dateUtils.formatRelative(order.updated_at) }}
                </a-tooltip>
              </p>
            </a-card>
          </a-col>
        </a-row>
      </div>
    </a-spin>
  </div>
</template>

<script setup>
import { onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import { useOrderStore } from '@/stores/order';
import { dateUtils } from '@/utils/date'; // Import global date utility
import { imageUtils } from '@/utils/image';

const route = useRoute();
const orderStore = useOrderStore();
const order = computed(() => orderStore.currentOrder);

const itemColumns = [
  { title: '', key: 'image', width: 70 },
  { title: 'Item', dataIndex: 'name', key: 'name' },
  { title: 'Price', key: 'price', align: 'right' },
  { title: 'Qty', dataIndex: 'quantity', align: 'center' }
];

onMounted(() => orderStore.fetchOrderDetail(route.params.id));

const handleUpdate = (payload) => orderStore.updateOrderStatus(order.value.order_id, payload);

const formatCurrency = (val) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
</script>

<style scoped>
.thumb { width: 40px; height: 40px; object-fit: cover; border-radius: 4px; }
.total-bar { margin-top: 16px; text-align: right; font-size: 18px; }
.status-controls .label { font-weight: bold; margin-right: 4px; }
.info-card p { margin-bottom: 8px; }
.mt-4 { margin-top: 16px; }
.text-secondary { color: #8c8c8c; font-size: 12px; margin-left: 4px; }
</style>
