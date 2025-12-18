<template>
  <a-modal
    v-model:open="visible"
    title="Adjust Stock Levels"
    @ok="handleOk"
    :confirm-loading="submitting"
    destroyOnClose
  >
    <div v-if="item" style="margin-bottom: 16px">
      <a-descriptions :column="1" size="small" bordered>
        <a-descriptions-item label="Product/Variant">
          {{ item.product_name }} - {{ item.variant_name }}
        </a-descriptions-item>
        <a-descriptions-item label="Current Stock">
          <a-tag color="blue">{{ item.stock_quantity }} units</a-tag>
        </a-descriptions-item>
      </a-descriptions>
    </div>

    <a-form layout="vertical">
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="Action Type">
            <a-select v-model:value="form.type">
              <a-select-option value="ADD">Add Stock (+)</a-select-option>
              <a-select-option value="REMOVE">Remove Stock (-)</a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="Quantity">
            <a-input-number v-model:value="form.amount" :min="1" style="width: 100%" />
          </a-form-item>
        </a-col>
      </a-row>

      <a-form-item label="Reason for Adjustment">
        <a-select v-model:value="form.reason">
          <a-select-option value="RESTOCK">Restock (New Shipment)</a-select-option>
          <a-select-option value="DAMAGE">Damage / Expired</a-select-option>
          <a-select-option value="RETURN">Customer Return</a-select-option>
          <a-select-option value="CORRECTION">Inventory Correction</a-select-option>
        </a-select>
      </a-form-item>

      <a-form-item label="Internal Notes">
        <a-textarea v-model:value="form.notes" placeholder="Optional: Damage details, PO #, etc." />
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
    return message.warning('Please enter a valid quantity');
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

    message.success('Inventory updated successfully');
    visible.value = false;
    emit('success');

    // Reset form for next use
    form.amount = 1;
    form.notes = '';
  } catch (err) {
    message.error(err.response?.data?.message || 'Failed to update inventory');
  } finally {
    submitting.value = false;
  }
};

// EXPOSE THE SHOW METHOD SO InventoryList.vue CAN SEE IT
defineExpose({ show });
</script>
