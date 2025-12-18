<template>
  <div class="coupon-list">
    <a-card title="Promotion Management" :bordered="false">
      <template #extra>
        <a-button type="primary" @click="openModal()">
          <plus-outlined /> Create Coupon
        </a-button>
      </template>

      <a-table
        :columns="columns"
        :data-source="couponStore.coupons"
        :loading="couponStore.loading"
        row-key="coupon_id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.is_active && !record.is_expired ? 'green' : 'red'">
              {{ record.is_expired ? 'Expired' : (record.is_active ? 'Active' : 'Disabled') }}
            </a-tag>
          </template>

          <template v-if="column.key === 'discount'">
            <span v-if="record.discount_type === 'PERCENT'">{{ record.discount_value }}%</span>
            <span v-else>{{ formatCurrency(record.discount_value) }}</span>
          </template>

          <template v-if="column.key === 'expiration_date'">
            {{ dateUtils.formatDateOnly(record.expiration_date) }}
          </template>

          <template v-if="column.key === 'action'">
          <a-popconfirm
              :title="`Are you sure you want to ${record.is_active ? 'deactivate' : 'reactivate'} this coupon?`"
              :ok-text="record.is_active ? 'Deactivate' : 'Activate'"
              :ok-button-props="{ danger: record.is_active }"
              @confirm="couponStore.toggleCouponStatus(record)"
          >
              <a-button type="link" :danger="record.is_active" size="small">
              {{ record.is_active ? 'Deactivate' : 'Activate' }}
              </a-button>
          </a-popconfirm>

          <a-divider type="vertical" />

          <a-popconfirm 
              title="Are you sure you want to delete this coupon permanently?" 
              @confirm="couponStore.deleteCoupon(record.coupon_id)"
          >
              <a-button type="link" danger size="small">Delete</a-button>
          </a-popconfirm>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      v-model:open="modalVisible"
      title="Create New Coupon"
      @ok="handleCreate"
      :confirmLoading="submitting"
    >
      <a-form layout="vertical">
        <a-form-item label="Coupon Code" required>
          <a-input v-model:value="formState.code" placeholder="e.g., TET2026" />
        </a-form-item>

        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="Discount Type">
              <a-select v-model:value="formState.discount_type">
                <a-select-option value="PERCENT">Percentage (%)</a-select-option>
                <a-select-option value="FIXED">Fixed Amount (VND)</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="Value" required>
              <a-input-number v-model:value="formState.discount_value" style="width: 100%" :min="1" />
            </a-form-item>
          </a-col>
        </a-row>

        <a-form-item label="Min Purchase Amount">
          <a-input-number v-model:value="formState.min_purchase_amount" style="width: 100%" :min="0" />
        </a-form-item>

        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="Usage Limit (0 for unlimited)">
              <a-input-number v-model:value="formState.usage_limit" style="width: 100%" :min="0" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="Expiration Date" required>
              <a-date-picker v-model:value="formState.expiration_date" style="width: 100%" />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { onMounted, ref, reactive } from 'vue';
import { useCouponStore } from '@/stores/coupon';
import { dateUtils } from '@/utils/date';
import { PlusOutlined } from '@ant-design/icons-vue';
import { message } from 'ant-design-vue';
import couponApi from '@/api/coupon';

const couponStore = useCouponStore();
const modalVisible = ref(false);
const submitting = ref(false);

const columns = [
  { title: 'Code', dataIndex: 'code', key: 'code' },
  { title: 'Discount', key: 'discount' },
  { title: 'Min Purchase', dataIndex: 'min_purchase_amount', key: 'min_purchase' },
  { title: 'Usage', dataIndex: 'current_usage_count', key: 'usage' },
  { title: 'Expires', key: 'expiration_date' },
  { title: 'Status', key: 'status' },
  { title: 'Action', key: 'action' }
];

const formState = reactive({
  code: '',
  discount_type: 'PERCENT',
  discount_value: 0,
  min_purchase_amount: 0,
  usage_limit: 0,
  expiration_date: null
});

const openModal = () => {
  Object.assign(formState, {
    code: '',
    discount_type: 'PERCENT',
    discount_value: 0,
    min_purchase_amount: 0,
    usage_limit: 0,
    expiration_date: null
  });
  modalVisible.value = true;
};

const handleCreate = async () => {
  if (!formState.code || !formState.expiration_date) {
    return message.warning('Please fill in required fields');
  }

  submitting.value = true;
  try {
    const payload = {
      ...formState,
      // Convert dayjs object to ISO string for backend
      expiration_date: formState.expiration_date.toISOString()
    };
    await couponApi.create(payload);
    message.success('Coupon created successfully');
    modalVisible.value = false;
    await couponStore.fetchCoupons();
  } catch (err) {
    message.error(err.response?.data?.message || 'Failed to create coupon');
  } finally {
    submitting.value = false;
  }
};

const formatCurrency = (val) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

onMounted(() => couponStore.fetchCoupons());
</script>
