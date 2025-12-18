<template>
  <div class="product-list">
    <a-card :bordered="false">
      <div class="header-actions">
        <h2>Products</h2>
        <a-button type="primary" @click="$router.push('/products/new')">
          <plus-outlined /> New Product
        </a-button>
      </div>

      <div class="filters">
        <a-radio-group v-model:value="statusFilter" style="margin-right: 20px;">
            <a-radio-button value="active">Active</a-radio-button>
            <a-radio-button value="inactive">Inactive</a-radio-button>
            <a-radio-button value="all">All Products</a-radio-button>
        </a-radio-group>

        <a-input-search
          v-model:value="searchQuery"
          placeholder="Search product name..."
          style="width: 300px"
          @search="handleSearch"
          allow-clear
        />
      </div>

      <a-table
        :columns="columns"
        :data-source="productStore.products"
        :pagination="pagination"
        :loading="productStore.loading"
        @change="handleTableChange"
        row-key="product_id"
      >
        <template #bodyCell="{ column, record }">

          <template v-if="column.key === 'image'">
            <img
              v-if="record.thumbnail_url"
              :src="getImageUrl(record.thumbnail_url)"
              class="thumb"
            />
            <div v-else class="no-thumb">No Img</div>
          </template>

          <template v-if="column.key === 'is_active'">
            <a-tag :color="record.is_active ? 'green' : 'red'">
              {{ record.is_active ? 'Active' : 'Inactive' }}
            </a-tag>
          </template>

          <template v-if="column.key === 'action'">
            <a-button type="link" @click="$router.push(`/products/${record.product_id}`)" size="small">
              Edit
            </a-button>

            <a-popconfirm
                :title="`Are you sure you want to ${record.is_active ? 'deactivate' : 'reactivate'} ${record.name}?`"
                :ok-text="record.is_active ? 'Deactivate' : 'Activate'"
                :ok-button-props="{ danger: record.is_active }"
                @confirm="handleToggleStatus(record)"
            >
                <a-button type="link" :danger="record.is_active" size="small">
                    {{ record.is_active ? 'Deactivate' : 'Activate' }}
                </a-button>
            </a-popconfirm>

          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue';
import { useProductStore } from '@/stores/product';
import { PlusOutlined } from '@ant-design/icons-vue';
import { message } from 'ant-design-vue'; // Assuming Ant Design components are available
import productApi from '@/api/product'; // Assuming this provides the toggle methods

const productStore = useProductStore();
const searchQuery = ref('');
const statusFilter = ref('active'); // NEW: Initial filter state

const columns = [
  { title: 'Image', key: 'image', width: 80 },
  { title: 'Name', dataIndex: 'name', key: 'name' },
  { title: 'Price', dataIndex: 'price', key: 'price' },
  { title: 'Stock', dataIndex: 'stock', key: 'stock' },
  { title: 'Status', key: 'is_active', width: 100 },
  { title: 'Action', key: 'action', width: 150 }
];

// Computed pagination object for Ant Design Table
const pagination = computed(() => ({
  total: productStore.pagination.total,
  current: productStore.pagination.current,
  pageSize: productStore.pagination.pageSize,
}));

// --- CORE DATA LOADING FUNCTION (Unified) ---
const loadProducts = (page = productStore.pagination.current) => {
    // 1. Determine the status filter value
    let isActiveFilter = undefined;
    if (statusFilter.value === 'active') {
        isActiveFilter = true;
    } else if (statusFilter.value === 'inactive') {
        isActiveFilter = false;
    }

    productStore.fetchProducts({
        page: page,
        limit: productStore.pagination.pageSize,
        search: searchQuery.value,
        is_active: isActiveFilter, // NEW FILTER PARAMETER
    });
};

onMounted(() => {
    loadProducts();
});

// Watch status filter change to reset pagination and reload
watch(statusFilter, () => {
    loadProducts(1);
});

const handleSearch = () => {
    loadProducts(1); // Reset to page 1 when searching
};

const handleTableChange = (pag) => {
    productStore.pagination.pageSize = pag.pageSize;
    loadProducts(pag.current);
};

// --- NEW: TOGGLE STATUS ACTION ---
const handleToggleStatus = async (record) => {
    const action = record.is_active
        ? productApi.deactivateProduct
        : productApi.reactivateProduct;

    try {
        await action(record.product_id);
        message.success(`Product ${record.is_active ? 'deactivated' : 'reactivated'} successfully!`);
        // Refresh the current page to update the list
        loadProducts(productStore.pagination.current);
    } catch (e) {
        message.error('Failed to change status.');
    }
};

// Helper to handle relative vs absolute URLs
const getImageUrl = (url) => {
  if (url && url.startsWith('http')) return url;
  return `http://localhost:3000${url}`;
};
</script>

<style scoped>
.header-actions { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.filters { margin-bottom: 16px; display: flex; gap: 16px; align-items: center; } /* Adjusted filters style */
.thumb { width: 40px; height: 40px; object-fit: cover; border-radius: 4px; border: 1px solid #eee; }
.no-thumb { width: 40px; height: 40px; background: #f5f5f5; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #999; border-radius: 4px;}
</style>
