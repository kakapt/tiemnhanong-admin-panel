<template>
    <div class="editor-wrapper" @click="focusEditor">
    <div class="editor-toolbar" v-if="editor">
      <button
        @click.stop="editor.chain().focus().toggleHeading({ level: 2 }).run()"
        :class="{ 'is-active': editor.isActive('heading', { level: 2 }) }"
      >
        H2
      </button>

      <button
        @click.stop="editor.chain().focus().toggleHeading({ level: 3 }).run()"
        :class="{ 'is-active': editor.isActive('heading', { level: 3 }) }"
      >
        H3
      </button>

      <button
        @click.stop="editor.chain().focus().toggleBulletList().run()"
        :class="{ 'is-active': editor.isActive('bulletList') }"
      >
        Danh sách
      </button>
      <button @click.stop="editor.chain().focus().setHorizontalRule().run()">
        Phân cách
      </button>
      <button @click.stop="editor.chain().focus().unsetAllMarks().clearNodes().run()">
        Xóa định dạng
      </button>
    </div>

    <editor-content
        :editor="editor"
        class="editor-content"
        style="cursor: text"
    />
  </div>
</template>

<script setup>
import { useEditor, EditorContent } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import { watch, onBeforeUnmount } from 'vue';

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['update:modelValue']);

// --- 1. CONVERT YOUR JSON TO TIPTAP FORMAT ---
const toTiptap = (customBlocks) => {
  // SAFETY: Handle null/undefined/string legacy data
  if (!Array.isArray(customBlocks)) {
    // Legacy string support
    if (typeof customBlocks === 'string' && customBlocks.trim() !== '') {
       return {
         type: 'doc',
         content: [{ type: 'paragraph', content: [{ type: 'text', text: customBlocks }] }]
       };
    }
    // Default to empty paragraph so user can type immediately
    return {
      type: 'doc',
      content: [{ type: 'paragraph' }]
    };
  }

  // 2. Empty Array Check (New Product)
  if (customBlocks.length === 0) {
    return {
      type: 'doc',
      content: [{ type: 'paragraph' }]
    };
  }

  const content = [];
  let currentList = null;

  customBlocks.forEach((block) => {
    // Helper to generate text node ONLY if text exists
    const createTextNode = (text) => {
      if (text && text.length > 0) {
        return [{ type: 'text', text: text }];
      }
      return []; // Return empty array if no text (avoids the crash)
    };

    // --- A. List Items ---
    if (block.type === 'list_item') {
      if (!currentList) {
        currentList = { type: 'bulletList', content: [] };
        content.push(currentList);
      }

      currentList.content.push({
        type: 'listItem',
        content: [{
            type: 'paragraph',
            content: createTextNode(block.content)
        }]
      });
    }
    // --- B. Headings ---
    else if (block.type === 'heading') {
      currentList = null; // Break list
      content.push({
        type: 'heading',
        attrs: { level: block.level || 2 }, // Default to H2 if missing
        content: createTextNode(block.content)
      });
    }
    // --- C. Paragraphs ---
    else if (block.type === 'paragraph') {
      currentList = null; // Break list
      content.push({
        type: 'paragraph',
        content: createTextNode(block.content)
      });
    }
    // --- D. Divider ---
    else if (block.type === 'divider') {
      currentList = null; // Break list
      content.push({ type: 'horizontalRule' });
    }
  });

  return { type: 'doc', content };
};

// --- 2. CONVERT TIPTAP JSON TO YOUR FORMAT ---
const fromTiptap = (tiptapJson) => {
  const customBlocks = [];

  tiptapJson.content.forEach((node) => {
    // Helper to get text content safely
    const getText = (n) => n.content ? n.content.map(c => c.text).join('') : '';

    if (node.type === 'heading') {
      customBlocks.push({
        type: 'heading',
        level: node.attrs.level,
        content: getText(node)
      });
    } else if (node.type === 'paragraph') {
      const text = getText(node);
      // Only push if not empty (optional)
      if (text || node.content) {
         customBlocks.push({ type: 'paragraph', content: text });
      }
    } else if (node.type === 'horizontalRule') {
      customBlocks.push({ type: 'divider' });
    } else if (node.type === 'bulletList') {
      // Flatten the list back to individual items
      if (node.content) {
        node.content.forEach((listItem) => {
          // listItems usually contain a paragraph, so we extract text from that
          const p = listItem.content[0];
          customBlocks.push({
            type: 'list_item',
            content: getText(p)
          });
        });
      }
    }
  });

  return customBlocks;
};

// --- 3. EDITOR SETUP ---
const editor = useEditor({
  content: toTiptap(props.modelValue), // Load initial data
  extensions: [StarterKit],
  editorProps: {
    attributes: {
      class: 'prose prose-sm sm:prose lg:prose-lg m-5 focus:outline-none',
    },
  },
  onUpdate: ({ editor }) => {
    const json = editor.getJSON();
    const converted = fromTiptap(json);
    emit('update:modelValue', converted);
  },
});

// Watch for external changes (optional, if you load data async)
watch(() => props.modelValue, (newValue) => {
  // Only update if editor is empty or content is drastically different
  // to avoid cursor jumping
  if (editor.value && editor.value.isEmpty && newValue.length > 0) {
      editor.value.commands.setContent(toTiptap(newValue));
  }
});

onBeforeUnmount(() => {
  editor.value.destroy();
});

const focusEditor = () => {
  if (editor.value) {
    editor.value.chain().focus().run();
  }
};
</script>

<style scoped>
.editor-wrapper {
  border: 1px solid #d9d9d9; /* Ant Design border color */
  border-radius: 6px;
  background: white;
  display: flex;
  flex-direction: column;
}

.editor-toolbar {
  border-bottom: 1px solid #f0f0f0;
  padding: 8px;
  background: #fafafa;
  display: flex;
  gap: 8px;
}

/* Ensure the content area has height and styles */
.editor-content {
  padding: 12px;
  min-height: 150px; /* Gives it height even when empty */
  flex-grow: 1;
}

/* TIPTAP INTERNAL STYLES (Crucial for lists/headings to show up) */
:deep(.ProseMirror) {
  outline: none;
  min-height: 100px;
}
:deep(.ProseMirror p) {
  margin: 0 0 10px 0;
}
:deep(.ProseMirror ul) {
  padding-left: 20px;
  list-style-type: disc;
}
:deep(.ProseMirror h2) {
  font-size: 1.5em;
  font-weight: bold;
  margin: 15px 0 10px;
}

:deep(.ProseMirror h3) {
  font-size: 1.25em; /* Slightly smaller than H2 */
  font-weight: bold;
  margin: 12px 0 8px;
  color: #444;
}

:deep(.ProseMirror hr) {
  border: none;
  border-top: 1px solid #eee;
  margin: 20px 0;
}
</style>
