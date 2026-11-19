<script setup lang="ts">
import type { PreviewSet } from "../composables/useFaviconPack";

defineProps<{
  previews: PreviewSet;
  appName: string;
}>();
</script>

<template>
  <div class="platforms">
    <section class="group">
      <h3 class="group-title">Search result</h3>
      <div class="serp-row">
        <div class="serp light">
          <div class="serp-top">
            <img :src="previews.manifest" alt="" width="18" height="18" />
            <div class="serp-site">
              <span class="serp-name">{{ appName || "My Web Site" }}</span>
              <span class="serp-url">https://example.com</span>
            </div>
          </div>
          <p class="serp-title">{{ appName || "My Web Site" }}</p>
          <p class="serp-text">
            Your page description shows up here, right under the icon.
          </p>
        </div>
        <div class="serp dark">
          <div class="serp-top">
            <img :src="previews.manifest" alt="" width="18" height="18" />
            <div class="serp-site">
              <span class="serp-name">{{ appName || "My Web Site" }}</span>
              <span class="serp-url">https://example.com</span>
            </div>
          </div>
          <p class="serp-title">{{ appName || "My Web Site" }}</p>
          <p class="serp-text">
            Your page description shows up here, right under the icon.
          </p>
        </div>
      </div>
    </section>

    <section class="group">
      <h3 class="group-title">Home screens</h3>
      <div class="home-row">
        <div class="home">
          <div class="ios-tile">
            <img :src="previews.apple" alt="Apple touch icon" />
          </div>
          <span class="home-label">iOS · 180 px</span>
        </div>

        <div class="home">
          <div class="adaptive">
            <img :src="previews.maskable" alt="Maskable icon" />
            <span class="safe-zone"></span>
          </div>
          <span class="home-label">Android · safe zone</span>
        </div>
      </div>
      <p class="group-hint">
        The dashed circle is the Android adaptive-icon safe zone — keep the art
        inside it and the launcher can crop a circle or squircle.
      </p>
    </section>
  </div>
</template>

<style scoped>
.platforms {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  width: 100%;
}

.group {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.group-title {
  font-size: 0.85rem;
  font-weight: 700;
}

.group-hint {
  font-size: 0.72rem;
  color: var(--neutral-6);
}

.serp-row,
.home-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.serp {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  width: 19rem;
  max-width: 100%;
  padding: 0.7rem 0.8rem;
  border: 1px solid var(--border);
  border-radius: 0.4rem;
}

.serp.light {
  background: #ffffff;
  border-color: #cccccc;
  color: #202124;
}

.serp.dark {
  background: #202124;
  border-color: #3c4043;
  color: #e8eaed;
}

.serp-top {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.serp-top img {
  width: 18px;
  height: 18px;
  border-radius: 4px;
  display: block;
}

.serp-site {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.serp-name {
  font-size: 0.72rem;
}

.serp-url {
  font-size: 0.65rem;
  opacity: 0.7;
}

.serp-title {
  font-size: 0.9rem;
  color: #1a0dab;
}

.serp.dark .serp-title {
  color: #8ab4f8;
}

.serp-text {
  font-size: 0.72rem;
  opacity: 0.8;
}

.home {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
}

.home-label {
  font-size: 0.7rem;
  color: var(--neutral-6);
}

.ios-tile {
  width: 4.5rem;
  height: 4.5rem;
  border-radius: 22%;
  overflow: hidden;
  background: #ededed;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
}

.ios-tile img {
  width: 100%;
  height: 100%;
  display: block;
}

.adaptive {
  position: relative;
  width: 4.5rem;
  height: 4.5rem;
  border-radius: 0.5rem;
  overflow: hidden;
  border: 1px solid var(--border);
}

.adaptive img {
  width: 100%;
  height: 100%;
  display: block;
}

.safe-zone {
  position: absolute;
  inset: 17%;
  border: 1px dashed color-mix(in srgb, var(--red-1) 75%, transparent);
  border-radius: 50%;
  pointer-events: none;
}
</style>
