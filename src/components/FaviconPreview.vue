<script setup lang="ts">
import { PREVIEW_SIZES } from "../composables/useFaviconPreview";

defineProps<{
  previewUrl: string | null;
  fileName: string;
  fileSize: string;
}>();
</script>

<template>
  <section v-if="previewUrl" class="preview" aria-label="Favicon preview">
    <div class="tab-mock" aria-hidden="true">
      <div class="tab">
        <img :src="previewUrl" alt="" width="16" height="16" />
        <span class="tab-title">{{ fileName || "Your site" }}</span>
      </div>
      <div class="tab-bar"></div>
    </div>

    <ul class="sizes">
      <li v-for="size in PREVIEW_SIZES" :key="size" class="size-item">
        <div class="size-frame light">
          <img
            :src="previewUrl"
            :alt="`${size}px on light`"
            :width="size"
            :height="size"
          />
        </div>
        <div class="size-frame dark">
          <img
            :src="previewUrl"
            :alt="`${size}px on dark`"
            :width="size"
            :height="size"
          />
        </div>
        <span class="size-label">{{ size }}×{{ size }}</span>
      </li>
    </ul>

    <p class="meta">{{ fileName }} · {{ fileSize }}</p>
  </section>
</template>

<style scoped>
.preview {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  width: 100%;
}

.tab-mock {
  border: 1px solid var(--border);
  border-radius: 0.5rem 0.5rem 0 0;
  background: var(--surface);
  overflow: hidden;
}

.tab {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  max-width: 14rem;
  margin: 0.5rem 0.5rem 0;
  padding: 0.4rem 0.75rem;
  border: 1px solid var(--border);
  border-bottom: none;
  border-radius: 0.25rem 0.25rem 0 0;
  background: var(--page-bg);
  font-size: 0.75rem;
  color: var(--text-color);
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

.tab-bar {
  height: 0.35rem;
  border-top: 1px solid var(--border);
  background: var(--page-bg);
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
  width: 4.5rem;
  height: 4.5rem;
  border: 1px solid var(--border);
  border-radius: 0.25rem;
}

/* Fixed contrast fixtures (theme-independent) — light surface / neutral-9 */
.size-frame.light {
  background: #ffffff;
}

.size-frame.dark {
  background: #1a1a1a;
}

.size-frame img {
  display: block;
  image-rendering: pixelated;
}

.size-label {
  font-size: 0.7rem;
  color: var(--neutral-6);
}

.meta {
  font-size: 0.75rem;
  color: var(--neutral-6);
}
</style>
