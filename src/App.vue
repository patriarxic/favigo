<script setup lang="ts">
import FileUpload from "./components/FileUpload.vue";
import FaviconPreview from "./components/FaviconPreview.vue";
import PlatformPreviews from "./components/PlatformPreviews.vue";
import OptionsPanel from "./components/OptionsPanel.vue";
import DownloadCard from "./components/DownloadCard.vue";
import SnippetTabs from "./components/SnippetTabs.vue";
import { useFaviconPreview } from "./composables/useFaviconPreview";
import { useFaviconPack } from "./composables/useFaviconPack";
import { useTheme } from "./composables/useTheme";

const { isDark, toggleTheme } = useTheme();
const { selectedFile, source, decoding, fileMeta, error, setFile, clearFile } =
  useFaviconPreview();

const {
  options,
  extras,
  files,
  zipLabel,
  zipName,
  generating,
  packError,
  lastGenerated,
  previews,
  snippets,
  totalLabel,
  resetOptions,
  markNameEdited,
  downloadZip,
  downloadFile,
} = useFaviconPack(source, () => fileMeta.value?.suggestion ?? "");
</script>

<template>
  <main class="page">
    <div class="app-actions">
      <button
        type="button"
        class="action-btn"
        :title="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
        :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
        @click="toggleTheme"
      >
        <svg
          v-if="isDark"
          class="action-icon"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" fill="currentColor" />
          <path
            d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          />
        </svg>
        <svg v-else class="action-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M21 14.5A8.5 8.5 0 0 1 9.5 3 7 7 0 1 0 21 14.5z"
            fill="currentColor"
          />
        </svg>
      </button>
    </div>

    <div class="container">
      <header class="header">
        <h1>Favigo</h1>
        <p>
          Drop a logo and take a full favicon pack with you: every PNG size,
          an ICO, an SVG, the Apple touch icon, a web app manifest and the
          markup to paste.
        </p>
      </header>

      <FileUpload
        :model-value="selectedFile"
        :file-name="fileMeta?.name ?? ''"
        :error="error"
        @update:model-value="setFile"
        @clear="clearFile"
      />

      <p class="instructions">
        PNG, JPG, WebP, GIF, SVG and ICO up to 12 MB. Everything is generated in
        this tab — your logo is never uploaded anywhere.
      </p>

      <p v-if="decoding" class="status">Reading your logo…</p>

      <section v-if="source" class="card">
        <div class="card-head">
          <h2 class="card-title">Preview</h2>
          <span class="card-sub">Drawn from the files in the pack</span>
        </div>
        <FaviconPreview
          :previews="previews"
          :file-name="fileMeta?.suggestion ?? ''"
          :file-size="fileMeta?.size ?? ''"
        />
        <PlatformPreviews
          v-if="previews"
          :previews="previews"
          :app-name="options.name"
        />
        <p v-else class="instructions">
          This browser could not draw the file into a canvas — try uploading a
          PNG version of the logo.
        </p>
      </section>

      <section v-if="source" class="card">
        <div class="card-head">
          <h2 class="card-title">Customise</h2>
          <span class="card-sub">Changes rebuild the pack instantly</span>
        </div>
        <OptionsPanel
          :options="options"
          :extras="extras"
          @reset="resetOptions()"
          @name-edited="markNameEdited"
        />
      </section>

      <section v-if="source" class="card">
        <div class="card-head">
          <h2 class="card-title">Download</h2>
          <span class="card-sub">Unzip into the root of your site</span>
        </div>
        <DownloadCard
          :files="files"
          :generating="generating"
          :error="packError"
          :zip-label="zipLabel"
          :zip-name="zipName"
          :total-label="totalLabel"
          :last-generated="lastGenerated"
          @download-zip="downloadZip"
          @download-file="downloadFile"
        />
      </section>

      <section v-if="source" class="card">
        <div class="card-head">
          <h2 class="card-title">Add it to your site</h2>
          <span class="card-sub">Pick your framework, copy the lines</span>
        </div>
        <SnippetTabs :tabs="snippets" />
      </section>

      <footer v-if="source" class="footer">
        File names and the manifest follow the
        <a href="https://realfavicongenerator.net" target="_blank" rel="noreferrer"
          >realfavicongenerator</a
        >
        conventions, so existing guides apply as they are.
      </footer>

      <div class="guide guide-horizontal guide-top"></div>
      <div class="guide guide-horizontal guide-bottom"></div>
      <div class="guide guide-vertical guide-left"></div>
      <div class="guide guide-vertical guide-right"></div>
    </div>
  </main>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  min-height: 100vh;
  padding: 2rem 1rem;
}

.app-actions {
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.action-btn {
  width: 2.75rem;
  height: 2.75rem;
  min-width: 2.75rem;
  min-height: 2.75rem;
  border: none;
  border-radius: 50%;
  box-shadow: none;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-color);
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}

.action-btn:hover {
  background-color: var(--neutral-2);
}

.action-btn:focus-visible {
  outline: 2px solid var(--red-1);
  outline-offset: 2px;
}

.action-icon {
  width: 1.25rem;
  height: 1.25rem;
  display: block;
}

.container {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  width: 100%;
  max-width: 760px;
  margin: auto 0;
  padding: 2rem;
  gap: 1.25rem;
  background: var(--surface);
}

.header {
  display: flex;
  flex-direction: column;
  width: 100%;
  gap: 0.5rem;
}

.header h1 {
  font-size: 1.75rem;
  font-weight: 700;
}

.header p {
  color: var(--neutral-6);
  font-size: 0.95rem;
  max-width: 46rem;
}

.instructions,
.status {
  width: 100%;
  font-size: 0.8rem;
  color: var(--neutral-6);
}

.status {
  color: var(--red-1);
}

.footer {
  font-size: 0.75rem;
  color: var(--neutral-6);
}

.footer a {
  color: var(--red-1);
}

.guide {
  position: absolute;
  background: var(--border);
  pointer-events: none;
}

.guide-horizontal {
  height: 1px;
  width: 100vw;
  left: 50%;
  transform: translateX(-50%);
}

.guide-top {
  top: 0;
}

.guide-bottom {
  bottom: 0;
}

.guide-vertical {
  width: 1px;
  height: 100vh;
  top: 50%;
  transform: translateY(-50%);
}

.guide-left {
  left: 0;
}

.guide-right {
  right: 0;
}
</style>
