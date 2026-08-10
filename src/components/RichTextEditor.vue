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

// Convert our block format to Tiptap
const toTiptap = (customBlocks) => {
  // Handle null/undefined or legacy string data
  if (!Array.isArray(customBlocks)) {
    if (typeof customBlocks === 'string' && customBlocks.trim() !== '') {
       return {
         type: 'doc',
         content: [{ type: 'paragraph', content: [{ type: 'text', text: customBlocks }] }]
       };
    }
    // Default to empty paragraph so the user can type immediately
    return {
      type: 'doc',
      content: [{ type: 'paragraph' }]
    };
  }

  if (customBlocks.length === 0) {
    return {
      type: 'doc',
      content: [{ type: 'paragraph' }]
    };
  }

  const content = [];
  let currentList = null;

  customBlocks.forEach((block) => {
    const createTextNode = (text) => {
      if (text && text.length > 0) {
        return [{ type: 'text', text: text }];
      }
      return []; // Empty array avoids a Tiptap crash on empty text
    };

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
    } else if (block.type === 'heading') {
      currentList = null;
      content.push({
        type: 'heading',
        attrs: { level: block.level || 2 },
        content: createTextNode(block.content)
      });
    } else if (block.type === 'paragraph') {
      currentList = null;
      content.push({
        type: 'paragraph',
        content: createTextNode(block.content)
      });
    } else if (block.type === 'divider') {
      currentList = null;
      content.push({ type: 'horizontalRule' });
    }
  });

  return { type: 'doc', content };
};

// Convert Tiptap JSON back to our block format
const fromTiptap = (tiptapJson) => {
  const customBlocks = [];

  tiptapJson.content.forEach((node) => {
    const getText = (n) => n.content ? n.content.map(c => c.text).join('') : '';

    if (node.type === 'heading') {
      customBlocks.push({
        type: 'heading',
        level: node.attrs.level,
        content: getText(node)
      });
    } else if (node.type === 'paragraph') {
      const text = getText(node);
      if (text || node.content) {
         customBlocks.push({ type: 'paragraph', content: text });
      }
    } else if (node.type === 'horizontalRule') {
      customBlocks.push({ type: 'divider' });
    } else if (node.type === 'bulletList') {
      // Flatten the list back to individual items
      if (node.content) {
        node.content.forEach((listItem) => {
          // listItems contain a paragraph, so extract the text from it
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

const editor = useEditor({
  content: toTiptap(props.modelValue),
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

// Only update when the editor is empty to avoid cursor jumping
watch(() => props.modelValue, (newValue) => {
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
  border: 1px solid #d9d9d9;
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

.editor-content {
  padding: 12px;
  min-height: 150px;
  flex-grow: 1;
}

/* Tiptap needs these to render lists/headings */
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
  font-size: 1.25em;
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
