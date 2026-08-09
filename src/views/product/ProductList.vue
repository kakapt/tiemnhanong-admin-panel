<template>
  <div class="product-list">
    <a-card :bordered="false">
      <div class="header-actions">
        <h2>Sản phẩm</h2>
        <a-button type="primary" @click="$router.push('/products/new')">
          <plus-outlined /> Sản phẩm mới
        </a-button>
      </div>

      <div class="filters">
        <a-radio-group v-model:value="statusFilter" style="margin-right: 20px;">
            <a-radio-button value="active">Đang bán</a-radio-button>
            <a-radio-button value="inactive">Ngừng bán</a-radio-button>
            <a-radio-button value="all">Tất cả sản phẩm</a-radio-button>
        </a-radio-group>

        <a-input-search
          v-model:value="searchQuery"
          placeholder="Tìm theo tên sản phẩm..."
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
            <div v-else class="no-thumb">Không có ảnh</div>
          </template>

          <template v-if="column.key === 'is_active'">
            <a-tag :color="record.is_active ? 'green' : 'red'">
              {{ record.is_active ? 'Đang bán' : 'Ngừng bán' }}
            </a-tag>
          </template>

          <template v-if="column.key === 'updated_at'">
            <a-tooltip :title="dateUtils.formatFull(record.updated_at)">
              <span>{{ dateUtils.formatRelative(record.updated_at) }}</span>
            </a-tooltip>
          </template>

          <template v-if="column.key === 'action'">
            <a-button type="link" @click="$router.push(`/products/${record.product_id}`)" size="small">
              Sửa
            </a-button>

            <a-popconfirm
                :title="`Bạn có chắc muốn ${record.is_active ? 'ngừng bán' : 'kích hoạt'} ${record.name}?`"
                :ok-text="record.is_active ? 'Ngừng bán' : 'Kích hoạt'"
                :ok-button-props="{ danger: record.is_active }"
                @confirm="handleToggleStatus(record)"
            >
                <a-button type="link" :danger="record.is_active" size="small">
                    {{ record.is_active ? 'Ngừng bán' : 'Kích hoạt' }}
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
import { message } from 'ant-design-vue';
import productApi from '@/api/product';
import { dateUtils } from '@/utils/date'; // Import the global utility
import { imageUtils } from '@/utils/image';

const productStore = useProductStore();
const searchQuery = ref('');
const statusFilter = ref('active');

const columns = [
  { title: 'Ảnh', key: 'image', width: 80 },
  { title: 'Tên', dataIndex: 'name', key: 'name' },
  { title: 'Giá', dataIndex: 'price', key: 'price' },
  { title: 'Tồn kho', dataIndex: 'stock', key: 'stock' },
  { title: 'Trạng thái', key: 'is_active', width: 100 },
  { title: 'Cập nhật', key: 'updated_at', width: 150 }, // Added Column
  { title: 'Thao tác', key: 'action', width: 150 }
];

const pagination = computed(() => ({
  total: productStore.pagination.total,
  current: productStore.pagination.current,
  pageSize: productStore.pagination.pageSize,
}));

const loadProducts = (page = productStore.pagination.current) => {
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
        is_active: isActiveFilter,
    });
};

onMounted(() => {
    // loadOrders(); // Assuming loadProducts() based on logic, fixed below
    loadProducts();
});

watch(statusFilter, () => {
    loadProducts(1);
});

const handleSearch = () => {
    loadProducts(1);
};

const handleTableChange = (pag) => {
    productStore.pagination.pageSize = pag.pageSize;
    loadProducts(pag.current);
};

const handleToggleStatus = async (record) => {
    const action = record.is_active
        ? productApi.deactivateProduct
        : productApi.reactivateProduct;

    try {
        await action(record.product_id);
        message.success(`Sản phẩm đã ${record.is_active ? 'ngừng bán' : 'kích hoạt'} thành công!`);
        loadProducts(productStore.pagination.current);
    } catch (e) {
        message.error('Không thể thay đổi trạng thái.');
    }
};

const getImageUrl = (url) => imageUtils.getImageUrl(url);

</script>

<style scoped>
.header-actions { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.filters { margin-bottom: 16px; display: flex; gap: 16px; align-items: center; }
.thumb { width: 40px; height: 40px; object-fit: cover; border-radius: 4px; border: 1px solid #eee; }
.no-thumb { width: 40px; height: 40px; background: #f5f5f5; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #999; border-radius: 4px;}
</style>
