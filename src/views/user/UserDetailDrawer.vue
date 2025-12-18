<template>
  <a-drawer
    v-model:open="visible"
    title="Customer Details & Credit Management"
    width="640"
    @close="onClose"
  >
    <a-skeleton :loading="loading">
      <div v-if="userData">
        <a-descriptions title="General Information" :column="2" bordered>
          <a-descriptions-item label="Name">{{ userData.name }}</a-descriptions-item>
          <a-descriptions-item label="Phone">{{ userData.phone_number }}</a-descriptions-item>
          <a-descriptions-item label="Email" :span="2">{{ userData.email }}</a-descriptions-item>
          <a-descriptions-item label="Joined">
            {{ dateUtils.formatDateTime(userData.created_at) }}
          </a-descriptions-item>
          <a-descriptions-item label="Verified">
            <a-tag :color="userData.is_verified ? 'green' : 'orange'">
              {{ userData.is_verified ? 'Verified' : 'Pending' }}
            </a-tag>
          </a-descriptions-item>
        </a-descriptions>

        <a-divider />

        <div class="credit-section">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
            <h4 style="margin: 0">Credit Balance</h4>
            <a-tag color="blue" style="font-size: 16px; padding: 4px 12px;">
              {{ formatCurrency(userData.current_credit_balance) }}
            </a-tag>
          </div>

          <a-card size="small" title="Quick Balance Adjustment" :bordered="true" style="margin-bottom: 24px">
            <a-form layout="vertical">
              <a-row :gutter="16">
                <a-col :span="10">
                  <a-form-item label="Adjustment Type">
                    <a-select v-model:value="adjustmentForm.type">
                      <a-select-option value="TOPUP">Top-up (+)</a-select-option>
                      <a-select-option value="DEDUCTION">Deduction (-)</a-select-option>
                    </a-select>
                  </a-form-item>
                </a-col>
                <a-col :span="14">
                  <a-form-item label="Amount">
                    <a-input-number
                      v-model:value="adjustmentForm.amount"
                      style="width: 100%"
                      :min="1000"
                      :step="1000"
                      :formatter="value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')"
                    />
                  </a-form-item>
                </a-col>
              </a-row>
              <a-form-item label="Notes (Reason)">
                <a-input v-model:value="adjustmentForm.notes" placeholder="e.g., Refund for order #1002" />
              </a-form-item>
              <a-button
                type="primary"
                block
                :loading="submitting"
                @click="handleAdjustBalance"
              >
                Apply Adjustment
              </a-button>
            </a-form>
          </a-card>
        </div>

        <h4>Recent Transactions</h4>
        <a-table
          :columns="transColumns"
          :data-source="transactions"
          size="small"
          row-key="transaction_id"
          :pagination="false"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'amount'">
              <span :style="{ color: record.type === 'TOPUP' ? '#52c41a' : '#ff4d4f' }">
                {{ record.type === 'TOPUP' ? '+' : '-' }}{{ formatCurrency(record.amount) }}
              </span>
            </template>
            <template v-if="column.key === 'date'">
              {{ dateUtils.formatDateOnly(record.created_at) }}
            </template>
          </template>
        </a-table>
      </div>
    </a-skeleton>
  </a-drawer>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { message } from 'ant-design-vue';
import userApi from '@/api/user';
import { dateUtils } from '@/utils/date';

const emit = defineEmits(['updated']);

const visible = ref(false);
const loading = ref(false);
const submitting = ref(false);
const userId = ref(null);
const userData = ref(null);
const transactions = ref([]);

const adjustmentForm = reactive({
  type: 'TOPUP',
  amount: 0,
  notes: ''
});

const transColumns = [
  { title: 'Date', key: 'date' },
  { title: 'Type', dataIndex: 'type' },
  { title: 'Amount', key: 'amount' },
  { title: 'Note', dataIndex: 'notes', ellipsis: true }
];

const show = async (id) => {
  userId.value = id;
  visible.value = true;
  await fetchData();
};

const fetchData = async () => {
  loading.value = true;
  try {
    const { data } = await userApi.getDetails(userId.value);
    userData.value = data.user;
    transactions.value = data.recent_transactions;
  } catch (err) {
    message.error('Could not load user data');
  } finally {
    loading.value = false;
  }
};

const handleAdjustBalance = async () => {
  if (adjustmentForm.amount <= 0) return message.warning('Enter a valid amount');

  submitting.value = true;
  try {
    await userApi.adjustBalance(userId.value, { ...adjustmentForm });
    message.success('Balance adjusted successfully');

    // Reset form
    adjustmentForm.amount = 0;
    adjustmentForm.notes = '';

    await fetchData(); // Refresh drawer
    emit('updated'); // Refresh main table
  } catch (err) {
    message.error(err.response?.data?.message || 'Adjustment failed');
  } finally {
    submitting.value = false;
  }
};

const formatCurrency = (val) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

const onClose = () => {
  visible.value = false;
  userData.value = null;
};

defineExpose({ show });
</script>

<style scoped>
.credit-section {
  background: #fafafa;
  padding: 16px;
  border-radius: 8px;
}
</style>
