<template>
  <div class="product-editor">
    <a-page-header
      :title="isEditMode ? 'Edit Product' : 'New Product'"
      @back="$router.push('/products')"
    >
      <template #extra>
        <template v-if="isEditMode">
          <a-popconfirm
            v-if="formState.is_active"
            title="Stop selling this product?"
            ok-text="Deactivate"
            cancel-text="Cancel"
            @confirm="handleToggleStatus"
          >
            <a-button danger>Deactivate</a-button>
          </a-popconfirm>

          <a-button
            v-else
            type="primary"
            ghost
            @click="handleToggleStatus"
          >
            Activate Product
          </a-button>
        </template>

        <a-button @click="handleSaveGeneral" type="primary" :loading="saving">
          Save General Info
        </a-button>
      </template>

      <template #tags>
        <template v-if="isEditMode">
          <a-tag v-if="formState.is_active" color="green">Active</a-tag>
          <a-tag v-else color="red">Inactive</a-tag>
        </template>
      </template>
    </a-page-header>

    <a-spin :spinning="productStore.loading">
      <a-tabs v-model:activeKey="activeTab">

        <a-tab-pane key="general" tab="General Info">
          <a-form layout="vertical" :model="formState">
            <a-row :gutter="16">
              <a-col :span="16">
                <a-form-item label="Product Name" required>
                  <a-input v-model:value="formState.name" />
                </a-form-item>

                <a-form-item label="Description">
                  <RichTextEditor v-model="formState.description" />
                </a-form-item>
              </a-col>

              <a-col :span="8">
                <a-form-item label="Brand">
                  <a-select v-model:value="formState.brand_id" placeholder="Select Brand">
                  </a-select>
                </a-form-item>

                <a-form-item label="Category">
                  <a-tree-select
                    v-model:value="formState.category_ids"
                    :tree-data="categoryStore.treeData"
                    multiple
                    tree-checkable
                    placeholder="Select Categories"
                  />
                </a-form-item>

                <a-card
                  v-if="isEditMode && productStore.currentProduct"
                  title="Product Timeline"
                  :bordered="false"
                  class="mt-4 timeline-card"
                >
                  <p>
                    <strong>Created:</strong><br />
                    {{ dateUtils.formatStandard(productStore.currentProduct.created_at) }}
                    <span class="text-secondary">({{ dateUtils.formatRelative(productStore.currentProduct.created_at) }})</span>
                  </p>
                  <p>
                    <strong>Last Modified:</strong><br />
                    <a-tooltip :title="dateUtils.formatFull(productStore.currentProduct.updated_at)">
                      <span>{{ dateUtils.formatRelative(productStore.currentProduct.updated_at) }}</span>
                    </a-tooltip>
                  </p>
                </a-card>

                <a-divider />

                <a-form-item label="Product Type">
                  <a-switch
                    v-model:checked="formState.has_variants"
                    checked-children="Variants"
                    un-checked-children="Simple"
                    :disabled="isEditMode"
                  />
                  <div class="tip">Cannot change type after creation</div>
                </a-form-item>

                <div v-if="!formState.has_variants" class="simple-fields">
                  <a-form-item label="Price" required>
                    <a-input-number v-model:value="formState.price" style="width: 100%" />
                  </a-form-item>
                  <a-form-item label="Stock" required>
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

        <a-tab-pane key="variants" tab="Variants" :disabled="!isEditMode || !formState.has_variants">
          <div class="mb-4">
            <a-button type="dashed" block @click="openVariantModal(null)">
              <plus-outlined /> Add Variant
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
                  {{ record.is_active ? 'Active' : 'Inactive' }}
                </a-tag>
              </template>

              <template v-else-if="column.key === 'action'">
                <a-button type="link" @click="openVariantModal(record)">Edit</a-button>

                <a-popconfirm
                  :title="`Are you sure you want to ${record.is_active ? 'deactivate' : 'reactivate'} ${record.name}?`"
                  :ok-text="record.is_active ? 'Deactivate' : 'Activate'"
                  :ok-button-props="{ danger: record.is_active }"
                  @confirm="handleToggleVariantStatus(record)"
                >
                  <a-button type="link" :danger="record.is_active" size="small">
                    {{ record.is_active ? 'Deactivate' : 'Activate' }}
                  </a-button>
                </a-popconfirm>

                <a-popconfirm title="Delete?" @confirm="handleDeleteVariant(record.variant_id)">
                  <a-button type="link" danger size="small">Delete</a-button>
                </a-popconfirm>
              </template>
            </template>
          </a-table>
        </a-tab-pane>

        <a-tab-pane key="images" tab="Images" :disabled="!isEditMode">
          <div class="upload-area">
            <a-upload-dragger
              :customRequest="handleFileUpload"
              multiple
              :showUploadList="false"
            >
              <p class="ant-upload-drag-icon"><inbox-outlined /></p>
              <p class="ant-upload-text">Click or drag files to upload</p>
            </a-upload-dragger>

            <div class="url-upload">
              <a-input-search
                v-model:value="urlInput"
                placeholder="Or paste image URL"
                enter-button="Add URL"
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
                    placeholder="All Variants"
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
                  <a-tooltip title="Set as Thumbnail">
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

    <a-modal v-model:open="variantModalOpen" title="Manage Variant" @ok="handleSaveVariant">
      <a-form layout="vertical">
        <a-form-item label="Variant Name (e.g. Red, XL)">
          <a-input v-model:value="variantForm.name" />
        </a-form-item>
        <a-form-item label="SKU">
          <a-input v-model:value="variantForm.sku" />
        </a-form-item>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="Price">
              <a-input-number v-model:value="variantForm.price" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="Stock">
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
  { title: 'Name', dataIndex: 'name', key: 'name' },
  { title: 'Price', dataIndex: 'price', key: 'price' },
  { title: 'Stock', dataIndex: 'stock_quantity', key: 'stock_quantity' },
  { title: 'Status', dataIndex: 'is_active', key: 'is_active', width: 90 },
  { title: 'Action', key: 'action' }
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
      message.success('Product deactivated');
      formState.is_active = false;
    } else {
      await productApi.reactivateProduct(route.params.id);
      message.success('Product is now active');
      formState.is_active = true;
    }
    await productStore.fetchProductDetail(route.params.id);
  } catch (err) {
    message.error('Failed to change status');
  }
};

const handleToggleVariantStatus = async (record) => {
    const action = record.is_active
        ? productApi.deactivateVariant
        : productApi.reactivateVariant;

    try {
        await action(record.variant_id);
        message.success(`Variant ${record.is_active ? 'deactivated' : 'reactivated'}.`);
        await productStore.fetchProductDetail(route.params.id);
    } catch (e) {
        message.error('Failed to change variant status.');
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
    message.success('Variant saved');
    variantModalOpen.value = false;
    await productStore.fetchProductDetail(route.params.id);
  } catch(e) {
    message.error('Failed to save variant');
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
    message.success('Uploaded');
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

    message.success('Image added');
    urlInput.value = '';
    await productStore.refreshImages(route.params.id);
  } catch (err) {
    console.error(err);
    message.error('Invalid URL or Backend Error');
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
    message.success('Order saved');
  } catch (err) {
    message.error('Failed to reorder');
  }
};

const handleAssignVariant = async (imageId, variantId) => {
  try {
    await productApi.assignImageToVariant(route.params.id, imageId, variantId);
    message.success('Assigned to variant');
  } catch (err) {
    message.error('Failed to assign');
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
