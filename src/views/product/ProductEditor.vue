<template>
  <div class="product-editor">
    <a-page-header
      :title="isEditMode ? 'Edit Product' : 'New Product'"
      @back="$router.push('/products')"
    >
      <template #extra>
        <a-button @click="handleSaveGeneral" type="primary" :loading="saving">
          Save General Info
        </a-button>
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
                  <a-textarea v-model:value="formState.description" :rows="4" />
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
              <template v-if="column.key === 'action'">
                <a-button type="link" @click="openVariantModal(record)">Edit</a-button>
                <a-popconfirm title="Delete?" @confirm="handleDeleteVariant(record.variant_id)">
                   <a-button type="link" danger>Delete</a-button>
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

          <div class="image-grid">
            <div
              v-for="img in productStore.currentProduct?.images || []"
              :key="img.image_id"
              class="image-card"
              :class="{ 'is-thumbnail': img.is_thumbnail }"
            >
              <img :src="getImageUrl(img.url)" />
              <div class="actions">
                <star-filled v-if="img.is_thumbnail" class="star-icon active" />
                <star-outlined v-else class="star-icon" @click="handleSetThumbnail(img.image_id)" />
                <delete-outlined class="delete-icon" @click="handleDeleteImage(img.image_id)" />
              </div>
            </div>
          </div>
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
import { ref, reactive, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useProductStore } from '@/stores/product';
import { useCategoryStore } from '@/stores/category';
import productApi from '@/api/product';
import { message } from 'ant-design-vue';
import {
  PlusOutlined, InboxOutlined, StarOutlined, StarFilled, DeleteOutlined
} from '@ant-design/icons-vue';

const route = useRoute();
const router = useRouter();
const productStore = useProductStore();
const categoryStore = useCategoryStore();

const isEditMode = computed(() => route.params.id !== 'new');
const activeTab = ref('general');
const saving = ref(false);
const urlInput = ref('');

// Form State (General)
const formState = reactive({
  name: '',
  description: '',
  brand_id: null,
  category_ids: [],
  has_variants: false,
  price: 0,
  stock_quantity: 0,
  sku: ''
});

// Variant Table & Modal
const variantModalOpen = ref(false);
const variantForm = reactive({ id: null, name: '', sku: '', price: 0, stock_quantity: 0 });
const variantColumns = [
  { title: 'SKU', dataIndex: 'sku', key: 'sku' },
  { title: 'Name', dataIndex: 'name', key: 'name' },
  { title: 'Price', dataIndex: 'price', key: 'price' },
  { title: 'Stock', dataIndex: 'stock_quantity', key: 'stock_quantity' },
  { title: 'Action', key: 'action' }
];

// --- LIFECYCLE ---
onMounted(async () => {
  await categoryStore.fetchTree(); // Load categories for dropdown

  if (isEditMode.value) {
    await productStore.fetchProductDetail(route.params.id);
    const p = productStore.currentProduct;

    // Populate Form
    formState.name = p.name;
    // Handle JSON description if object, else string
    formState.description = typeof p.description === 'object' ? JSON.stringify(p.description) : p.description;
    formState.brand_id = p.brand?.brand_id;
    formState.category_ids = p.categories.map(c => c.category_id);
    formState.has_variants = p.has_variants;
  }
});

// --- GENERAL ACTIONS ---
const handleSaveGeneral = async () => {
  saving.value = true;

  const payload = { ...formState };
  // Ensure description is JSON if your backend expects it strictly,
  // currently backend handles stringifying, but let's be safe:
  payload.description = { text: formState.description };

  let resultId;
  if (isEditMode.value) {
     // Update
     await productStore.updateProduct(route.params.id, payload);
     resultId = route.params.id;
  } else {
     // Create
     resultId = await productStore.createProduct(payload);
     if (resultId) {
       router.replace(`/products/${resultId}`); // Switch to Edit Mode
       activeTab.value = 'images'; // Encourage adding images next
     }
  }
  saving.value = false;
};

// --- VARIANT ACTIONS ---
const openVariantModal = (record) => {
  if (record) {
    variantForm.id = record.variant_id;
    variantForm.name = record.name;
    variantForm.sku = record.sku;
    variantForm.price = record.price;
    variantForm.stock_quantity = record.stock_quantity;
  } else {
    variantForm.id = null;
    variantForm.name = '';
    variantForm.sku = '';
    variantForm.price = 0;
    variantForm.stock_quantity = 0;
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
    await productStore.fetchProductDetail(route.params.id); // Refresh table
  } catch(e) {
    message.error('Failed to save variant');
  }
};

const handleDeleteVariant = async (id) => {
  await productApi.deleteVariant(id);
  await productStore.fetchProductDetail(route.params.id);
};

// --- IMAGE ACTIONS ---
const getImageUrl = (url) => {
  // If absolute URL (CDN), return as is. If relative, prepend API_URL.
  if (url.startsWith('http')) return url;
  return `http://localhost:3000${url}`;
};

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
    await productApi.uploadImages(route.params.id, { urls: [urlInput.value] });
    message.success('Image added');
    urlInput.value = '';
    await productStore.refreshImages(route.params.id);
  } catch (err) {
    message.error('Invalid URL');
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
</script>

<style scoped>
.tip { color: #999; font-size: 12px; margin-top: 4px; }
.upload-area { margin-bottom: 20px; }
.url-upload { margin-top: 10px; }
.image-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 16px; }

.image-card {
  position: relative; border: 1px solid #eee; border-radius: 8px; overflow: hidden; height: 150px;
}
.image-card img { width: 100%; height: 100%; object-fit: cover; }
.image-card.is-thumbnail { border: 2px solid #1890ff; }

.actions {
  position: absolute; bottom: 0; left: 0; right: 0;
  background: rgba(0,0,0,0.6); display: flex; justify-content: space-around; padding: 4px;
}
.star-icon, .delete-icon { color: white; cursor: pointer; font-size: 16px; }
.star-icon.active { color: #1890ff; }
.delete-icon:hover { color: #ff4d4f; }
</style>
