<script setup lang="ts">
import type { PreviewSet } from "../composables/useFaviconPack";

defineProps<{
  previews: PreviewSet | null;
  fileName: string;
  fileSize: string;
}>();
</script>

<template>
  <div v-if="previews" class="preview" aria-label="Favicon preview">
    <div class="mocks">
      <div class="mock">
        <span class="mock-label">Light theme</span>
        <div class="tab-mock light">
          <div class="tab">
            <img :src="previews.tab" alt="" width="16" height="16" />
            <span class="tab-title">{{ fileName || "Your site" }}</span>
            <span class="tab-close">×</span>
          </div>
          <div class="tab-plus">+</div>
        </div>
      </div>

      <div class="mock">
        <span class="mock-label">Dark theme</span>
        <div class="tab-mock dark">
          <div class="tab">
            <img :src="previews.tab" alt="" width="16" height="16" />
            <span class="tab-title">{{ fileName || "Your site" }}</span>
            <span class="tab-close">×</span>
          </div>
          <div class="tab-plus">+</div>
        </div>
      </div>
    </div>

    <ul class="sizes">
      <li v-for="item in previews.sizes" :key="item.size" class="size-item">
        <div class="size-frame light">
          <img :src="item.url" :alt="`${item.size}px on light`" />
        </div>
        <div class="size-frame dark">
          <img :src="item.url" :alt="`${item.size}px on dark`" />
        </div>
        <span class="size-label">{{ item.size }}×{{ item.size }}</span>
      </li>
    </ul>
  </div>

  <p v-else class="empty">
    Upload a logo to see it in a browser tab and at the usual sizes.
  </p>
</template>

<style scoped>
.preview {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  width: 100%;
}

.mocks {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.mock {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}

.mock-label,
.size-label {
  font-size: 0.7rem;
  color: var(--neutral-6);
}

.tab-mock {
  display: flex;
  align-items: flex-end;
  gap: 0.4rem;
  padding: 0.4rem 0.5rem 0;
  border: 1px solid var(--border);
  border-radius: 0.4rem;
  width: 17rem;
  max-width: 100%;
}

/* Fixed contrast fixtures — deliberately theme-independent */
.tab-mock.light {
  background: #ffffff;
  border-color: #cccccc;
}

.tab-mock.dark {
  background: #1a1a1a;
  border-color: #333333;
}

.tab {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-width: 0;
  padding: 0.35rem 0.6rem;
  border-radius: 0.35rem 0.35rem 0 0;
  font-size: 0.72rem;
}

.tab-mock.light .tab {
  background: #f2f2f2;
  color: #333333;
}

.tab-mock.dark .tab {
  background: #333333;
  color: #e6e6e6;
}

.tab img {
  display: block;
  flex-shrink: 0;
  image-rendering: pixelated;
}

.tab-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tab-close {
  opacity: 0.6;
  font-size: 0.8rem;
}

.tab-plus {
  padding-bottom: 0.35rem;
  font-size: 0.85rem;
  opacity: 0.55;
}

.tab-mock.dark .tab-plus {
  color: #e6e6e6;
}

.sizes {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  list-style: none;
}

.size-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
}

.size-frame {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 4.25rem;
  height: 4.25rem;
  border: 1px solid var(--border);
  border-radius: 0.25rem;
}

.size-frame.light {
  background: #ffffff;
  border-color: #cccccc;
}

.size-frame.dark {
  background: #1a1a1a;
  border-color: #333333;
}

.size-frame img {
  display: block;
  image-rendering: pixelated;
}

.empty {
  font-size: 0.85rem;
  color: var(--neutral-6);
}
</style>
