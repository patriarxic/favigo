<script setup lang="ts">
import { computed } from "vue";
import type { PackOptions } from "../lib/types";
import type { PackExtras } from "../lib/pack";

const props = defineProps<{
  options: PackOptions;
  extras: PackExtras;
}>();

const emit = defineEmits<{ reset: []; "name-edited": [] }>();

const solidBackground = computed({
  get: () => props.options.background !== "transparent",
  set: (value: boolean) => {
    props.options.background = value ? "#ffffff" : "transparent";
  },
});

function setBackground(value: boolean) {
  solidBackground.value = value;
}
</script>

<template>
  <div class="fields">
    <div class="block">
      <span class="field-label">Icon background</span>
      <div class="inline">
        <div class="seg" role="group" aria-label="Icon background">
          <button
            type="button"
            class="seg-btn"
            :aria-pressed="!solidBackground"
            @click="setBackground(false)"
          >
            Transparent
          </button>
          <button
            type="button"
            class="seg-btn"
            :aria-pressed="solidBackground"
            @click="setBackground(true)"
          >
            Solid colour
          </button>
        </div>
        <label v-if="solidBackground" class="inline-swatch">
          <input v-model="options.background" type="color" class="input-color" />
          <span class="swatch-value">{{ options.background }}</span>
        </label>
      </div>
      <p class="field-hint">
        A plain plate is the safe choice when your logo has thin or white parts —
        tabs and dark themes eat transparent edges.
      </p>
    </div>

    <div class="field-row">
      <label class="field slider">
        <span class="field-label">Margins · {{ options.margin }}%</span>
        <input v-model.number="options.margin" type="range" min="0" max="25" step="1" />
        <span class="field-hint">Padding on every side.</span>
      </label>

      <label class="field slider">
        <span class="field-label">Brightness · {{ options.brightness > 0 ? "+" : "" }}{{ options.brightness }}%</span>
        <input
          v-model.number="options.brightness"
          type="range"
          min="-50"
          max="50"
          step="5"
        />
        <span class="field-hint">Lift a dark mark for dark mode.</span>
      </label>
    </div>

    <div class="block">
      <span class="field-label">Apple touch icon</span>
      <label class="check">
        <input v-model="options.appleOpaque" type="checkbox" />
        <span>Add an opaque background — iOS fills transparent pixels black.</span>
      </label>
      <label v-if="options.appleOpaque" class="inline-swatch">
        <input
          v-model="options.appleBackground"
          type="color"
          class="input-color"
        />
        <span class="swatch-value">{{ options.appleBackground }}</span>
      </label>
    </div>

    <div class="block">
      <span class="field-label">Web app manifest</span>
      <div class="grid">
        <label class="field">
          <span class="field-label">Name</span>
          <input
            v-model="options.name"
            class="input"
            type="text"
            placeholder="My Web Site"
            @input="emit('name-edited')"
          />
          <span class="field-hint">Shown when the site is installed as an app.</span>
        </label>

        <label class="field">
          <span class="field-label">Short name</span>
          <input
            v-model="options.shortName"
            class="input"
            type="text"
            placeholder="Optional — first word of the name"
          />
        </label>

        <label class="field">
          <span class="field-label">Theme colour</span>
          <input v-model="options.themeColor" class="input" type="color" />
        </label>

        <label class="field">
          <span class="field-label">Background colour</span>
          <input v-model="options.backgroundColor" class="input" type="color" />
        </label>
      </div>
    </div>

    <div class="block">
      <span class="field-label">Favicon path</span>
      <input
        v-model="options.path"
        class="input"
        type="text"
        placeholder="/"
        spellcheck="false"
      />
      <p class="field-hint">
        Relative to your site root. Use / if the files sit next to index.html;
        use /my-icons/ if you drop them in a folder.
      </p>
    </div>

    <div class="block">
      <span class="field-label">Optional extras</span>
      <label class="check">
        <input v-model="extras.android" type="checkbox" />
        <span>android-chrome-192 / 512 PNGs (older Android launchers)</span>
      </label>
      <label class="check">
        <input v-model="extras.mstile" type="checkbox" />
        <span>browserconfig.xml + mstile-150x150.png (legacy Windows tiles)</span>
      </label>
    </div>

    <div class="actions">
      <button type="button" class="btn btn-secondary" @click="emit('reset')">
        Reset options
      </button>
    </div>
  </div>
</template>

<style scoped>
.fields {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.block {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.inline,
.inline-swatch {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.inline-swatch {
  flex-wrap: wrap;
}

.swatch-value {
  font-size: 0.75rem;
  font-family: ui-monospace, SFMono-Regular, "Segoe UI Mono", monospace;
  color: var(--neutral-6);
}

.slider {
  flex: 1 1 12rem;
  max-width: 18rem;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
  gap: 0.75rem;
}

.actions {
  display: flex;
  justify-content: flex-end;
}
</style>
