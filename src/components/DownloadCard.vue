<script setup lang="ts">
import { computed } from "vue";
import type { PackFile, PackGroup } from "../lib/types";
import { formatBytes } from "../lib/format";

const props = defineProps<{
  files: PackFile[];
  generating: boolean;
  error: string;
  zipLabel: string;
  zipName: string;
  totalLabel: string;
  lastGenerated: Date | null;
}>();

const emit = defineEmits<{
  "download-zip": [];
  "download-file": [file: PackFile];
}>();

const GROUPS: { id: PackGroup; label: string }[] = [
  { id: "favicon", label: "Browser favicons" },
  { id: "apple", label: "Apple touch icon" },
  { id: "manifest", label: "Web app manifest" },
  { id: "markup", label: "Markup" },
  { id: "docs", label: "Legacy tiles" },
];

const groups = computed(() =>
  GROUPS.map((group) => ({
    ...group,
    items: props.files.filter((file) => file.group === group.id),
  })).filter((group) => group.items.length > 0),
);

const timeLabel = computed(() =>
  props.lastGenerated
    ? props.lastGenerated.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : "",
);
</script>

<template>
  <div class="download">
    <p v-if="error" class="error" role="alert">{{ error }}</p>

    <div v-if="files.length" class="summary">
      <span class="summary-item">{{ files.length }} files</span>
      <span class="summary-item">{{ totalLabel }} unpacked</span>
      <span v-if="zipLabel" class="summary-item">{{ zipLabel }} zip</span>
      <span v-if="timeLabel" class="summary-item">built {{ timeLabel }}</span>
      <span v-if="generating" class="summary-item busy">rebuilding…</span>
      <button
        type="button"
        class="btn btn-primary download-zip"
        :disabled="generating || !zipLabel"
        @click="emit('download-zip')"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M13 3h-2v8H7.4l4.6 4.6 4.6-4.6H13V3zM4 19h16v2H4z"
          />
        </svg>
        Download {{ zipName }}
      </button>
    </div>

    <div v-for="group in groups" :key="group.id" class="group">
      <h3 class="group-title">{{ group.label }}</h3>
      <ul class="files">
        <li v-for="file in group.items" :key="file.name" class="file">
          <div class="file-text">
            <span class="file-name">{{ file.name }}</span>
            <span class="file-note">{{ file.note }}</span>
          </div>
          <span class="file-size">{{ formatBytes(file.blob.size) }}</span>
          <button
            type="button"
            class="file-btn"
            :title="`Download ${file.name}`"
            :aria-label="`Download ${file.name}`"
            @click="emit('download-file', file)"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M13 3h-2v8H7.4l4.6 4.6 4.6-4.6H13V3zM4 19h16v2H4z" />
            </svg>
          </button>
        </li>
      </ul>
    </div>

    <p v-if="!files.length && !error" class="empty">
      The pack appears here as soon as a logo is uploaded — every file can also
      be downloaded on its own.
    </p>
  </div>
</template>

<style scoped>
.download {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.error {
  font-size: 0.8rem;
  color: var(--red-1);
}

.summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
}

.summary-item {
  font-size: 0.75rem;
  color: var(--neutral-6);
}

.busy {
  color: var(--red-1);
}

.download-zip {
  margin-left: auto;
  max-width: 100%;
  overflow-wrap: anywhere;
}

.group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.group-title {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--neutral-7);
}

.files {
  display: flex;
  flex-direction: column;
  list-style: none;
  border: 1px solid var(--border);
  border-radius: 0.4rem;
  overflow: hidden;
}

.file {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0.7rem;
  border-bottom: 1px solid var(--border);
  background: var(--page-bg);
}

.file:last-child {
  border-bottom: none;
}

.file-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1 1 auto;
}

.file-name {
  font-family: ui-monospace, SFMono-Regular, "Segoe UI Mono", monospace;
  font-size: 0.8rem;
  overflow-wrap: anywhere;
}

.file-note {
  font-size: 0.7rem;
  color: var(--neutral-6);
}

.file-size {
  font-size: 0.72rem;
  color: var(--neutral-6);
  white-space: nowrap;
}

.file-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.9rem;
  height: 1.9rem;
  border-radius: 0.3rem;
  color: var(--text-color);
  cursor: pointer;
  flex-shrink: 0;
}

.file-btn svg {
  width: 1rem;
  height: 1rem;
  fill: currentColor;
}

.file-btn:hover {
  background: var(--neutral-2);
}

.empty {
  font-size: 0.85rem;
  color: var(--neutral-6);
}
</style>
