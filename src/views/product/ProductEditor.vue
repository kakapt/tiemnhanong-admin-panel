<template>
  <div class="product-editor">
    <a-page-header
      :title="isEditMode ? 'Chỉnh sửa sản phẩm' : 'Sản phẩm mới'"
      @back="$router.push('/products')"
    >
      <template #extra>
        <template v-if="isEditMode">
          <a-popconfirm
            v-if="formState.is_active"
            title="Ngừng bán sản phẩm này?"
            ok-text="Ngừng bán"
            cancel-text="Hủy"
            @confirm="handleToggleStatus"
          >
            <a-button danger>Ngừng bán</a-button>
          </a-popconfirm>

          <a-button
            v-else
            type="primary"
            ghost
            @click="handleToggleStatus"
          >
            Kích hoạt sản phẩm
          </a-button>
        </template>

        <a-button @click="handleSaveGeneral" type="primary" :loading="saving">
          Lưu
        </a-button>
      </template>

      <template #tags>
        <template v-if="isEditMode">
          <a-tag v-if="formState.is_active" color="green">Đang bán</a-tag>
          <a-tag v-else color="red">Ngừng bán</a-tag>
        </template>
      </template>
    </a-page-header>

    <a-spin :spinning="productStore.loading">
      <a-tabs v-model:activeKey="activeTab">

        <a-tab-pane key="general" tab="Thông tin chung">
          <a-form layout="vertical" :model="formState">
            <a-row :gutter="16">
              <a-col :span="16">
                <a-form-item label="Tên sản phẩm" required>
                  <a-input v-model:value="formState.name" />
                </a-form-item>

                <a-form-item label="Mô tả">
                  <RichTextEditor v-model="formState.description" />
                </a-form-item>
              </a-col>

              <a-col :span="8">
                <a-form-item label="Thương hiệu">
                  <a-select v-model:value="formState.brand_id" placeholder="Chọn thương hiệu">
                  </a-select>
                </a-form-item>

                <a-form-item label="Danh mục">
                  <a-tree-select
                    v-model:value="formState.category_ids"
                    :tree-data="categoryStore.treeData"
                    multiple
                    tree-checkable
                    placeholder="Chọn danh mục"
                  />
                </a-form-item>

                <a-card
                  v-if="isEditMode && productStore.currentProduct"
                  title="Dòng thời gian sản phẩm"
                  :bordered="false"
                  class="mt-4 timeline-card"
                >
                  <p>
                    <strong>Ngày tạo:</strong><br />
                    {{ dateUtils.formatStandard(productStore.currentProduct.created_at) }}
                    <span class="text-secondary">({{ dateUtils.formatRelative(productStore.currentProduct.created_at) }})</span>
                  </p>
                  <p>
                    <strong>Chỉnh sửa lần cuối:</strong><br />
                    <a-tooltip :title="dateUtils.formatFull(productStore.currentProduct.updated_at)">
                      <span>{{ dateUtils.formatRelative(productStore.currentProduct.updated_at) }}</span>
                    </a-tooltip>
                  </p>
                </a-card>

                <a-divider />

                <a-form-item label="Loại sản phẩm">
                  <a-switch
                    v-model:checked="formState.has_variants"
                    checked-children="Có biến thể"
                    un-checked-children="Đơn giản"
                    :disabled="isEditMode"
                  />
                  <div class="tip">Không thể đổi loại sau khi tạo</div>
                </a-form-item>

                <div v-if="!formState.has_variants" class="simple-fields">
                  <a-form-item label="Giá" required>
                    <a-input-number v-model:value="formState.price" style="width: 100%" />
                  </a-form-item>
                  <a-form-item label="Tồn kho" required>
                    <a-input-number v-model:value="formState.stock_quantity" style="width: 100%" />
                  </a-form-item>
                  <a-form-item label="SKU">
                    <a-input v-model:value="formState.sku" />
                  </a-form-item>
                </div>
              </a-col>
            </a-row>
          </a-form>
        </a-tab-pane>

        <a-tab-pane key="variants" tab="Biến thể" :disabled="!isEditMode || !formState.has_variants">
          <div class="mb-4">
            <a-button type="dashed" block @click="openVariantModal(null)">
              <plus-outlined /> Thêm biến thể
            </a-button>
          </div>
          <a-table
            :columns="variantColumns"
            :data-source="productStore.currentProduct?.variants || []"
            row-key="variant_id"
            :pagination="false"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'is_active'">
                <a-tag :color="record.is_active ? 'green' : 'red'">
                  {{ record.is_active ? 'Hoạt động' : 'Ngừng hoạt động' }}
                </a-tag>
              </template>

              <template v-else-if="column.key === 'action'">
                <a-button type="link" @click="openVariantModal(record)">Sửa</a-button>

                <a-popconfirm
                  :title="`Bạn có chắc muốn ${record.is_active ? 'ngừng hoạt động' : 'kích hoạt'} ${record.name}?`"
                  :ok-text="record.is_active ? 'Ngừng hoạt động' : 'Kích hoạt'"
                  :ok-button-props="{ danger: record.is_active }"
                  @confirm="handleToggleVariantStatus(record)"
                >
                  <a-button type="link" :danger="record.is_active" size="small">
                    {{ record.is_active ? 'Ngừng hoạt động' : 'Kích hoạt' }}
                  </a-button>
                </a-popconfirm>

                <a-popconfirm title="Xóa?" @confirm="handleDeleteVariant(record.variant_id)">
                  <a-button type="link" danger size="small">Xóa</a-button>
                </a-popconfirm>
              </template>
            </template>
          </a-table>
        </a-tab-pane>

        <a-tab-pane key="images" tab="Hình ảnh" :disabled="!isEditMode">
          <div class="upload-area">
            <a-upload-dragger
              :customRequest="handleFileUpload"
              multiple
              :showUploadList="false"
            >
              <p class="ant-upload-drag-icon"><inbox-outlined /></p>
              <p class="ant-upload-text">Nhấp hoặc kéo thả tệp để tải lên</p>
            </a-upload-dragger>

            <div class="url-upload">
              <a-input-search
                v-model:value="urlInput"
                placeholder="Hoặc dán URL hình ảnh"
                enter-button="Thêm URL"
                @search="handleUrlUpload"
              />
            </div>
          </div>

          <draggable
            v-model="localImages"
            item-key="image_id"
            class="image-grid"
            ghost-class="ghost"
            @end="handleReorder"
          >
            <template #item="{ element }">
              <div class="image-card" :class="{ 'is-thumbnail': element.is_thumbnail }">

                <div class="img-wrapper">
                  <img :src="getImageUrl(element.image_url)" />
                </div>

                <div class="variant-select">
                  <a-select
                    v-model:value="element.variant_id"
                    placeholder="Tất cả biến thể"
                    size="small"
                    style="width: 100%"
                    allowClear
                    @change="(val) => handleAssignVariant(element.image_id, val)"
                  >
                    <a-select-option
                      v-for="v in productStore.currentProduct?.variants || []"
                      :key="v.variant_id"
                      :value="v.variant_id"
                    >
                      {{ v.sku }} - {{ v.name }}
                    </a-select-option>
                  </a-select>
                </div>

                <div class="actions">
                  <a-tooltip title="Đặt làm ảnh đại diện">
                    <star-filled v-if="element.is_thumbnail" class="star-icon active" />
                    <star-outlined v-else class="star-icon" @click="handleSetThumbnail(element.image_id)" />
                  </a-tooltip>
                  <delete-outlined class="delete-icon" @click="handleDeleteImage(element.image_id)" />
                </div>

              </div>
            </template>
          </draggable>
        </a-tab-pane>

      </a-tabs>
    </a-spin>

    <a-modal v-model:open="variantModalOpen" title="Quản lý biến thể" @ok="handleSaveVariant">
      <a-form layout="vertical">
        <a-form-item label="Tên biến thể (VD: Đỏ, XL)">
          <a-input v-model:value="variantForm.name" />
        </a-form-item>
        <a-form-item label="SKU">
          <a-input v-model:value="variantForm.sku" />
        </a-form-item>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="Giá">
              <a-input-number v-model:value="variantForm.price" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="Tồn kho">
              <a-input-number v-model:value="variantForm.stock_quantity" style="width: 100%" />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useProductStore } from '@/stores/product';
import { useCategoryStore } from '@/stores/category';
import productApi from '@/api/product';
import { imageUtils } from '@/utils/image';
import { message } from 'ant-design-vue';
import {
  PlusOutlined, InboxOutlined, StarOutlined, StarFilled, DeleteOutlined
} from '@ant-design/icons-vue';
import RichTextEditor from '@/components/RichTextEditor.vue';
import draggable from 'vuedraggable';
import { dateUtils } from '@/utils/date'; // <--- ADDED: Global Date Utils

const route = useRoute();
const router = useRouter();
const productStore = useProductStore();
const categoryStore = useCategoryStore();

const isEditMode = computed(() => route.params.id !== 'new');
const activeTab = ref('general');
const saving = ref(false);
const urlInput = ref('');
const localImages = ref([]);

// Form State (General)
const formState = reactive({
  name: '',
  description: [],
  brand_id: null,
  category_ids: [],
  has_variants: false,
  price: 0,
  stock_quantity: 0,
  sku: '',
  is_active: true
});

// Variant Table & Modal
const variantModalOpen = ref(false);
const variantForm = reactive({ id: null, name: '', sku: '', price: 0, stock_quantity: 0 });
const variantColumns = [
  { title: 'SKU', dataIndex: 'sku', key: 'sku' },
  { title: 'Tên', dataIndex: 'name', key: 'name' },
  { title: 'Giá', dataIndex: 'price', key: 'price' },
  { title: 'Tồn kho', dataIndex: 'stock_quantity', key: 'stock_quantity' },
  { title: 'Trạng thái', dataIndex: 'is_active', key: 'is_active', width: 90 },
  { title: 'Thao tác', key: 'action' }
];

// Helper: Fill form
const populateForm = (p) => {
  if (!p) return;
  formState.name = p.name;
  formState.is_active = p.is_active;

  if (typeof p.description === 'string') {
     try {
       formState.description = JSON.parse(p.description);
     } catch (e) {
       formState.description = [{ type: 'paragraph', content: p.description }];
     }
  } else {
     formState.description = p.description || [];
  }

  formState.brand_id = p.brand?.brand_id;
  formState.category_ids = p.categories ? p.categories.map(c => c.category_id) : [];
  formState.has_variants = p.has_variants;

  if (!p.has_variants && p.variants && p.variants.length > 0) {
     const v = p.variants[0];
     formState.price = v.price;
     formState.stock_quantity = v.stock_quantity;
     formState.sku = v.sku;
  }
};

const handleToggleStatus = async () => {
  try {
    if (formState.is_active) {
      await productApi.deactivateProduct(route.params.id);
      message.success('Đã ngừng bán sản phẩm');
      formState.is_active = false;
    } else {
      await productApi.reactivateProduct(route.params.id);
      message.success('Sản phẩm đang được bán');
      formState.is_active = true;
    }
    await productStore.fetchProductDetail(route.params.id);
  } catch (err) {
    message.error('Không thể thay đổi trạng thái');
  }
};

const handleToggleVariantStatus = async (record) => {
    const action = record.is_active
        ? productApi.deactivateVariant
        : productApi.reactivateVariant;

    try {
        await action(record.variant_id);
        message.success(`Biến thể đã ${record.is_active ? 'ngừng hoạt động' : 'kích hoạt'}.`);
        await productStore.fetchProductDetail(route.params.id);
    } catch (e) {
        message.error('Không thể thay đổi trạng thái biến thể.');
    }
};

const resetForm = () => {
  formState.name = '';
  formState.description = [];
  formState.brand_id = null;
  formState.category_ids = [];
  formState.has_variants = false;
  formState.price = 0;
  formState.stock_quantity = 0;
  formState.sku = '';
  activeTab.value = 'general';
  productStore.currentProduct = null;
  localImages.value = [];
};

onMounted(async () => {
  await categoryStore.fetchTree();
  if (isEditMode.value) {
    await productStore.fetchProductDetail(route.params.id);
    populateForm(productStore.currentProduct);
  } else {
    resetForm();
  }
});

watch(
  () => route.params.id,
  async (newId) => {
    if (newId === 'new') {
      resetForm();
    } else if (newId) {
      if (productStore.currentProduct?.product_id !== newId) {
         await productStore.fetchProductDetail(newId);
      }
      populateForm(productStore.currentProduct);
    }
  }
);

watch(
  () => productStore.currentProduct?.images,
  (newImages) => {
    if (newImages) {
      localImages.value = JSON.parse(JSON.stringify(newImages));
    } else {
      localImages.value = [];
    }
  },
  { immediate: true, deep: true }
);

const handleSaveGeneral = async () => {
  saving.value = true;
  const payload = { ...formState };
  payload.description = formState.description;

  let resultId;
  if (isEditMode.value) {
     await productStore.updateProduct(route.params.id, payload);
     resultId = route.params.id;
  } else {
     resultId = await productStore.createProduct(payload);
     if (resultId) {
       router.replace(`/products/${resultId}`);
       await productStore.fetchProductDetail(resultId);
       activeTab.value = formState.has_variants ? 'variants' : 'images';
     }
  }
  saving.value = false;
};

const openVariantModal = (record) => {
  if (record) {
    Object.assign(variantForm, record, { id: record.variant_id });
  } else {
    Object.assign(variantForm, { id: null, name: '', sku: '', price: 0, stock_quantity: 0 });
  }
  variantModalOpen.value = true;
};

const handleSaveVariant = async () => {
  const payload = { ...variantForm };
  try {
    if (variantForm.id) {
       await productApi.updateVariant(variantForm.id, payload);
    } else {
       await productApi.createVariant(route.params.id, payload);
    }
    message.success('Đã lưu biến thể');
    variantModalOpen.value = false;
    await productStore.fetchProductDetail(route.params.id);
  } catch(e) {
    message.error('Không thể lưu biến thể');
  }
};

const handleDeleteVariant = async (id) => {
  await productApi.deleteVariant(id);
  await productStore.fetchProductDetail(route.params.id);
};

const getImageUrl = (url) => imageUtils.getImageUrl(url);

const handleFileUpload = async ({ file, onSuccess, onError }) => {
  const formData = new FormData();
  formData.append('images', file);
  try {
    await productApi.uploadImages(route.params.id, formData);
    message.success('Đã tải lên');
    await productStore.refreshImages(route.params.id);
    onSuccess("ok");
  } catch (err) {
    onError(err);
  }
};

const handleUrlUpload = async () => {
  if (!urlInput.value) return;
  try {
    await productApi.uploadImageUrl(route.params.id, urlInput.value);

    message.success('Đã thêm hình ảnh');
    urlInput.value = '';
    await productStore.refreshImages(route.params.id);
  } catch (err) {
    console.error(err);
    message.error('URL không hợp lệ hoặc lỗi máy chủ');
  }
};

const handleSetThumbnail = async (imageId) => {
  await productApi.setThumbnail(imageId);
  await productStore.refreshImages(route.params.id);
};

const handleDeleteImage = async (imageId) => {
  await productApi.deleteImage(imageId);
  await productStore.refreshImages(route.params.id);
};

const handleReorder = async () => {
  const imageIds = localImages.value.map(img => img.image_id);
  try {
    await productApi.reorderImages(route.params.id, imageIds);
    message.success('Đã lưu thứ tự');
  } catch (err) {
    message.error('Không thể sắp xếp lại');
  }
};

const handleAssignVariant = async (imageId, variantId) => {
  try {
    await productApi.assignImageToVariant(route.params.id, imageId, variantId);
    message.success('Đã gán cho biến thể');
  } catch (err) {
    message.error('Không thể gán');
  }
};
</script>

<style scoped>
.tip { color: #999; font-size: 12px; margin-top: 4px; }
.upload-area { margin-bottom: 20px; }
.url-upload { margin-top: 10px; }

/* DRAGGABLE GRID STYLES */
.image-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
}

.image-card {
  position: relative;
  border: 1px solid #eee;
  border-radius: 8px;
  overflow: hidden;
  height: 230px;
  display: flex;
  flex-direction: column;
  background: white;
  transition: box-shadow 0.2s;
}
.image-card:hover {
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}
.image-card.is-thumbnail { border: 2px solid #1890ff; }

.ghost {
  opacity: 0.5;
  background: #e6f7ff;
  border: 2px dashed #1890ff;
}

.img-wrapper {
  height: 140px;
  width: 100%;
  background: #f5f5f5;
}
.img-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.variant-select {
  padding: 8px;
  background: #fff;
  border-top: 1px solid #f0f0f0;
}

.actions {
  margin-top: auto;
  background: #fafafa;
  display: flex;
  justify-content: space-around;
  padding: 8px;
  border-top: 1px solid #eee;
}
.star-icon, .delete-icon {
  cursor: pointer;
  font-size: 16px;
  color: #888;
  transition: color 0.2s;
}
.star-icon:hover { color: #faad14; }
.star-icon.active { color: #faad14; }
.delete-icon:hover { color: #ff4d4f; }

/* ADDED FOR TIMELINE CARD */
.mt-4 { margin-top: 16px; }
.timeline-card p { margin-bottom: 8px; }
.timeline-card strong { color: #555; }
.text-secondary { color: #8c8c8c; font-size: 12px; margin-left: 4px; }
</style>
