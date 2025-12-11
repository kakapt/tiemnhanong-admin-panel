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
            <a-button type="link" @click="$router.push(`/products/${record.product_id}`)">
              Edit
            </a-button>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue';
import { useProductStore } from '@/stores/product';
import { PlusOutlined } from '@ant-design/icons-vue';

const productStore = useProductStore();
const searchQuery = ref('');

const columns = [
  { title: 'Image', key: 'image', width: 80 },
  { title: 'Name', dataIndex: 'name', key: 'name' },
  { title: 'Price', dataIndex: 'price', key: 'price' },
  { title: 'Stock', dataIndex: 'stock', key: 'stock' },
  { title: 'Status', key: 'is_active', width: 100 },
  { title: 'Action', key: 'action', width: 100 }
];

// Computed pagination object for Ant Design Table
const pagination = computed(() => ({
  total: productStore.pagination.total,
  current: productStore.pagination.current,
  pageSize: productStore.pagination.pageSize,
}));

onMounted(() => {
  productStore.fetchProducts();
});

const handleSearch = () => {
  // Reset to page 1 when searching
  productStore.fetchProducts({ search: searchQuery.value, page: 1 });
};

const handleTableChange = (pag) => {
  productStore.fetchProducts({ page: pag.current, limit: pag.pageSize, search: searchQuery.value });
};

// Helper to handle relative vs absolute URLs
const getImageUrl = (url) => {
  if (url && url.startsWith('http')) return url;
  return `http://localhost:3000${url}`;
};
</script>

<style scoped>
.header-actions { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.filters { margin-bottom: 16px; }
.thumb { width: 40px; height: 40px; object-fit: cover; border-radius: 4px; border: 1px solid #eee; }
.no-thumb { width: 40px; height: 40px; background: #f5f5f5; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #999; border-radius: 4px;}
</style>
