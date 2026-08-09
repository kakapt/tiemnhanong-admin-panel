<template>
  <a-modal
    v-model:open="visible"
    title="Điều chỉnh tồn kho"
    @ok="handleOk"
    :confirm-loading="submitting"
    destroyOnClose
  >
    <div v-if="item" style="margin-bottom: 16px">
      <a-descriptions :column="1" size="small" bordered>
        <a-descriptions-item label="Sản phẩm/Biến thể">
          {{ item.product_name }} - {{ item.variant_name }}
        </a-descriptions-item>
        <a-descriptions-item label="Tồn kho hiện tại">
          <a-tag color="blue">{{ item.stock_quantity }} đơn vị</a-tag>
        </a-descriptions-item>
      </a-descriptions>
    </div>

    <a-form layout="vertical">
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="Loại thao tác">
            <a-select v-model:value="form.type">
              <a-select-option value="ADD">Nhập kho (+)</a-select-option>
              <a-select-option value="REMOVE">Xuất kho (-)</a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="Số lượng">
            <a-input-number v-model:value="form.amount" :min="1" style="width: 100%" />
          </a-form-item>
        </a-col>
      </a-row>

      <a-form-item label="Lý do điều chỉnh">
        <a-select v-model:value="form.reason">
          <a-select-option value="RESTOCK">Nhập hàng (Lô mới)</a-select-option>
          <a-select-option value="DAMAGE">Hư hỏng / Hết hạn</a-select-option>
          <a-select-option value="RETURN">Khách trả hàng</a-select-option>
          <a-select-option value="CORRECTION">Kiểm kê</a-select-option>
        </a-select>
      </a-form-item>

      <a-form-item label="Ghi chú nội bộ">
        <a-textarea v-model:value="form.notes" placeholder="Tùy chọn: Chi tiết hư hỏng, số PO, v.v." />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { message } from 'ant-design-vue';
import inventoryApi from '@/api/inventory';

const emit = defineEmits(['success']);

const visible = ref(false);
const submitting = ref(false);
const item = ref(null);

const form = reactive({
  type: 'ADD',
  amount: 1,
  reason: 'RESTOCK',
  notes: ''
});

// THIS IS THE CRITICAL FUNCTION CALLED BY THE PARENT
const show = (record) => {
  item.value = record; // Note: using .value for ref
  visible.value = true;
};

const handleOk = async () => {
  if (!form.amount || form.amount <= 0) {
    return message.warning('Vui lòng nhập số lượng hợp lệ');
  }

  submitting.value = true;
  try {
    const change_amount = form.type === 'ADD' ? form.amount : -form.amount;

    await inventoryApi.adjust({
      variant_id: item.value.variant_id,
      change_amount: change_amount,
      reason: form.reason,
      notes: form.notes
    });

    message.success('Đã cập nhật tồn kho');
    visible.value = false;
    emit('success');

    // Reset form for next use
    form.amount = 1;
    form.notes = '';
  } catch (err) {
    message.error(err.response?.data?.message || 'Không thể cập nhật tồn kho');
  } finally {
    submitting.value = false;
  }
};

// EXPOSE THE SHOW METHOD SO InventoryList.vue CAN SEE IT
defineExpose({ show });
</script>
