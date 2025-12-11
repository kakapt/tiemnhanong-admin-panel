<template>
  <div class="category-manager">
    <a-card title="Category Management" :bordered="false">
      <template #extra>
        <a-button type="primary" @click="openCreateModal(null)">
          <plus-outlined /> Add Root Category
        </a-button>
      </template>

      <a-spin :spinning="categoryStore.loading">
        <a-tree
          v-if="categoryStore.treeData.length"
          :tree-data="categoryStore.treeData"
          show-line
          default-expand-all
          block-node
        >
          <template #title="node">
            <div class="tree-node-content">
              <span class="node-title">{{ node.title }}</span>

              <div class="node-actions">
                <a-tooltip title="Add Sub-category">
                  <a-button
                    type="text"
                    size="small"
                    @click.stop="openCreateModal(node)"
                  >
                    <plus-circle-outlined />
                  </a-button>
                </a-tooltip>

                <a-tooltip title="Rename">
                  <a-button
                    type="text"
                    size="small"
                    @click.stop="openEditModal(node)"
                  >
                    <edit-outlined />
                  </a-button>
                </a-tooltip>

                <a-popconfirm
                  title="Delete this category?"
                  description="This action cannot be undone."
                  @confirm="handleDelete(node.key)"
                  ok-text="Yes"
                  cancel-text="No"
                >
                  <a-button type="text" danger size="small" @click.stop>
                    <delete-outlined />
                  </a-button>
                </a-popconfirm>
              </div>
            </div>
          </template>
        </a-tree>

        <a-empty v-else description="No categories found" />
      </a-spin>
    </a-card>

    <a-modal
      v-model:open="modalVisible"
      :title="isEditMode ? 'Rename Category' : 'Create Category'"
      @ok="handleModalOk"
      :confirmLoading="submitting"
    >
      <a-form layout="vertical">
        <a-form-item label="Parent Category" v-if="!isEditMode && parentCategory">
          <a-input :value="parentCategory.title" disabled />
        </a-form-item>

        <a-form-item label="Category Name" required>
          <a-input
            v-model:value="formState.name"
            placeholder="e.g. Organic Fertilizers"
            @pressEnter="handleModalOk"
            ref="nameInput"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue';
import { useCategoryStore } from '@/stores/category';
import {
  PlusOutlined,
  PlusCircleOutlined,
  EditOutlined,
  DeleteOutlined
} from '@ant-design/icons-vue';

const categoryStore = useCategoryStore();

// --- Local State ---
const modalVisible = ref(false);
const submitting = ref(false);
const isEditMode = ref(false);
const parentCategory = ref(null); // The node we are adding a child to (null = root)
const currentEditId = ref(null);  // The ID of the category being edited
const nameInput = ref(null);      // Reference for auto-focus

const formState = reactive({
  name: ''
});

// --- Lifecycle ---
onMounted(() => {
  categoryStore.fetchTree();
});

// --- Actions ---

// Open Modal to Create (Root or Child)
const openCreateModal = (node = null) => {
  isEditMode.value = false;
  // If node is null, we are creating a root. If node exists, it's a child.
  parentCategory.value = node;
  currentEditId.value = null;
  formState.name = '';
  modalVisible.value = true;

  // Auto-focus the input field
  nextTick(() => nameInput.value?.focus());
};

// Open Modal to Edit (Rename)
const openEditModal = (node) => {
  isEditMode.value = true;
  parentCategory.value = null;
  currentEditId.value = node.key; // AntDV maps 'category_id' to 'key'
  formState.name = node.title;    // AntDV maps 'name' to 'title'
  modalVisible.value = true;

  nextTick(() => nameInput.value?.focus());
};

// Handle Submit (OK Button)
const handleModalOk = async () => {
  if (!formState.name.trim()) return;

  submitting.value = true;
  let success = false;

  if (isEditMode.value) {
    // Update Logic
    success = await categoryStore.updateCategory(currentEditId.value, formState.name);
  } else {
    // Create Logic
    // If parentCategory is set, use its key, otherwise null
    const parentId = parentCategory.value ? parentCategory.value.key : null;

    success = await categoryStore.createCategory({
      name: formState.name,
      parent_id: parentId
    });
  }

  submitting.value = false;
  if (success) {
    modalVisible.value = false;
  }
};

// Handle Delete
const handleDelete = async (id) => {
  await categoryStore.deleteCategory(id);
};
</script>

<style scoped>
/* Tree Node Styling */
.tree-node-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding-right: 8px;
}

.node-title {
  font-weight: 500;
  font-size: 14px;
}

/* Actions: Hidden by default, visible on hover */
.node-actions {
  opacity: 0;
  transition: opacity 0.2s;
  background-color: #fff; /* Ensure background covers tree lines if needed */
}

.tree-node-content:hover .node-actions {
  opacity: 1;
}

/* Ant Design Tree Override: Make node content take full width */
:deep(.ant-tree-node-content-wrapper) {
  width: 100%;
}
</style>
