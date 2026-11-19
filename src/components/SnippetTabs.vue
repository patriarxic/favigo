<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { SnippetTab } from "../lib/types";

const props = defineProps<{ tabs: SnippetTab[] }>();

const activeId = ref(props.tabs[0]?.id ?? "html");
const copied = ref(false);

const active = computed(
  () => props.tabs.find((tab) => tab.id === activeId.value) ?? props.tabs[0],
);

watch(
  () => props.tabs[0]?.id,
  (first) => {
    if (first && !props.tabs.some((tab) => tab.id === activeId.value)) {
      activeId.value = first;
    }
  },
);

async function copyActive() {
  const code = active.value?.code ?? "";
  if (!code) return;
  try {
    await navigator.clipboard.writeText(code);
  } catch {
    const area = document.createElement("textarea");
    area.value = code;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
  copied.value = true;
  window.setTimeout(() => {
    copied.value = false;
  }, 1800);
}
</script>

<template>
  <div v-if="active" class="snippets">
    <div class="tabs" role="tablist" aria-label="Framework">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        role="tab"
        class="tab-btn"
        :aria-selected="tab.id === active.id"
        @click="activeId = tab.id"
      >
        {{ tab.label }}
      </button>
    </div>

    <div class="code-head">
      <p class="note">{{ active.note }}</p>
      <button
        type="button"
        class="copy-btn"
        :class="{ done: copied }"
        @click="copyActive"
      >
        {{ copied ? "Copied" : "Copy" }}
      </button>
    </div>

    <div class="code-wrap">
      <pre class="code"><code>{{ active.code }}</code></pre>
    </div>
  </div>
</template>

<style scoped>
.snippets {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.tab-btn {
  padding: 0.35rem 0.7rem;
  border-radius: 0.3rem;
  font-size: 0.8rem;
  color: var(--neutral-6);
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.tab-btn:hover {
  color: var(--text-color);
  background: var(--neutral-2);
}

.tab-btn[aria-selected="true"] {
  background: var(--red-1);
  color: #f2f2f2;
  font-weight: 600;
}

.note {
  font-size: 0.75rem;
  color: var(--neutral-6);
}

.code-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.code-wrap {
  position: relative;
}

.code {
  margin: 0;
  padding: 0.85rem 0.9rem;
  border: 1px solid var(--border);
  border-radius: 0.4rem;
  background: var(--page-bg);
  overflow-x: auto;
  font-size: 0.72rem;
  line-height: 1.55;
  font-family: ui-monospace, SFMono-Regular, "Segoe UI Mono", monospace;
  white-space: pre;
}

.copy-btn {
  flex-shrink: 0;
  padding: 0.25rem 0.6rem;
  border: 1px solid var(--border);
  border-radius: 0.3rem;
  background: var(--surface);
  color: var(--text-color);
  font-size: 0.7rem;
  cursor: pointer;
}

.copy-btn:hover {
  background: var(--neutral-2);
}

.copy-btn.done {
  background: var(--red-1);
  border-color: var(--red-1);
  color: #f2f2f2;
}
</style>
