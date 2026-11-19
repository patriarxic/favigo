<script setup lang="ts">
import { computed, ref } from "vue";
import { acceptedAcceptAttribute } from "../lib/decode";

const props = defineProps<{
  modelValue: File | null;
  fileName: string;
  error: string;
  accept?: string;
}>();

const acceptAttribute = computed(() => props.accept ?? acceptedAcceptAttribute());

const emit = defineEmits<{
  "update:modelValue": [file: File | null];
  clear: [];
}>();

const fileInput = ref<HTMLInputElement | null>(null);
const dragging = ref(false);

function openPicker() {
  fileInput.value?.click();
}

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0] ?? null;
  emit("update:modelValue", file);
  if (input) input.value = "";
}

function onDrop(event: DragEvent) {
  dragging.value = false;
  const file = event.dataTransfer?.files?.[0] ?? null;
  if (file) emit("update:modelValue", file);
}

function handleClear() {
  emit("clear");
  if (fileInput.value) fileInput.value.value = "";
}
</script>

<template>
  <div
    class="file-container"
    :class="{ dragging }"
    @dragenter.prevent="dragging = true"
    @dragover.prevent="dragging = true"
    @dragleave.prevent="dragging = false"
    @drop.prevent="onDrop"
  >
    <div class="file-upload">
      <input
        class="file-upload-input"
        type="text"
        :value="fileName"
        placeholder="Drop your logo here, or click to browse"
        readonly
        aria-label="Selected logo file"
        @click="openPicker"
        @keydown.enter.prevent="openPicker"
        @keydown.space.prevent="openPicker"
      />

      <button
        v-if="modelValue"
        type="button"
        class="button clear-button"
        title="Clear logo"
        aria-label="Clear logo"
        @click="handleClear"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M16,8a1,1,0,0,0-1.414,0L12,10.586,9.414,8A1,1,0,0,0,8,9.414L10.586,12,8,14.586A1,1,0,0,0,9.414,16L12,13.414,14.586,16A1,1,0,0,0,16,14.586L13.414,12,16,9.414A1,1,0,0,0,16,8Z"
          />
          <path
            d="M12,0A12,12,0,1,0,24,12,12.013,12.013,0,0,0,12,0Zm0,22A10,10,0,1,1,22,12,10.011,10.011,0,0,1,12,22Z"
          />
        </svg>
      </button>

      <button
        type="button"
        class="button upload-button"
        aria-label="Add logo"
        @click="openPicker"
      >
        {{ modelValue ? "Change logo" : "Add logo" }}
      </button>

      <input
        ref="fileInput"
        type="file"
        :accept="acceptAttribute"
        class="hidden-input"
        @change="onFileChange"
      />
    </div>

    <p v-if="error" class="error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.file-container {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%;
}

.file-upload {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem;
  border-radius: 0.35rem;
  background: var(--page-bg);
  transition: box-shadow 0.2s ease;
}

.dragging .file-upload {
  box-shadow: 0 0 0 0.125rem color-mix(in srgb, var(--red-1) 35%, transparent);
}

.file-upload-input {
  height: 2.25rem;
  padding: 0 0.75rem;
  font-size: 0.95rem;
  flex-grow: 1;
  min-width: 0;
  cursor: pointer;
  color: var(--text-color);
  background: transparent;
  border: none;
  border-radius: 0.25rem;
}

.file-upload-input::placeholder {
  color: var(--placeholder-color);
}

.hidden-input {
  display: none;
}

.button {
  display: flex;
  align-items: center;
  cursor: pointer;
  border: none;
  border-radius: 0.25rem;
  padding: 0.5rem;
  margin: 0;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}

.button svg {
  width: 1rem;
  height: 1rem;
  fill: currentColor;
}

.upload-button {
  height: 2.25rem;
  background-color: var(--red-1);
  color: #f2f2f2;
  font-weight: 700;
  font-size: 0.825rem;
  padding: 0 0.75rem;
  white-space: nowrap;
}

.upload-button:hover {
  background-color: color-mix(in srgb, var(--red-1) 82%, var(--neutral-10));
  color: #f2f2f2;
}

.clear-button {
  width: 2.25rem;
  height: 2.25rem;
  justify-content: center;
  background-color: transparent;
  color: var(--text-color);
}

.clear-button:hover {
  background-color: var(--neutral-2);
}

.error {
  font-size: 0.8rem;
  color: var(--red-1);
}
</style>
