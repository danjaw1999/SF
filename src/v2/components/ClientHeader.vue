<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { iconClass, LAYOUT_V2 } from '../../shared/icons.js';

defineProps({
    client: { type: Object, required: true },
});

const title = ref(null);
const titleState = ref('clamped');
const isTitleOverflowing = ref(false);

let resizeObserver = null;

// Overflow can be detected only while the clamp is applied.
function measureTitle() {
    if (!title.value || titleState.value !== 'clamped') {
        return;
    }
    isTitleOverflowing.value = title.value.scrollHeight > title.value.clientHeight;
}

async function toggleTitle() {
    if (titleState.value === 'clamped') {
        titleState.value = 'expanded';
        return;
    }
    titleState.value = 'clamped';
    await nextTick();
    measureTitle();
}

onMounted(() => {
    resizeObserver = new ResizeObserver(measureTitle);
    resizeObserver.observe(title.value);
});

onBeforeUnmount(() => {
    resizeObserver?.disconnect();
});
</script>

<template>
  <header class="client-header" elevation="low">
    <div class="client-header-main">
      <h1 id="client-header-title" ref="title" class="client-header-title" :data-title="titleState">{{ client.name }}</h1>
      <button
        v-if="isTitleOverflowing || titleState === 'expanded'"
        type="button"
        class="btn client-header-toggle"
        aria-controls="client-header-title"
        :aria-expanded="titleState === 'expanded' ? 'true' : 'false'"
        @click="toggleTitle"
      >
        {{ titleState === 'expanded' ? 'Zwiń' : 'Pokaż całą nazwę' }}
      </button>
      <div class="client-header-meta">
        <span>NIP {{ client.taxId }}</span>
        <span>{{ client.city }}</span>
        <span><span :class="iconClass('user', LAYOUT_V2)" aria-hidden="true"></span> {{ client.owner }}</span>
      </div>
    </div>
    <div class="client-header-actions">
      <span class="badge" :tone="client.status === 'active' ? 'success' : 'muted'">
        {{ client.status === 'active' ? 'Aktywny' : 'Nieaktywny' }}
      </span>
      <a class="btn" href="/">Zmień layout</a>
    </div>
  </header>
</template>

<style lang="scss">
@use 'sass:map';
@use '../style/breakpoints' as bp;

.client-header {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--st-spacing-md);
  padding: var(--st-spacing-md) var(--st-spacing-lg);
  border-radius: var(--st-border-radius-md);
  background-color: var(--st-body-secondary);

  @container (min-width: #{map.get(bp.$container-breakpoints, cq-md)}) {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
  }

  &-title {
    margin: 0;
    font-size: var(--st-font-size-xl);
    overflow-wrap: anywhere;

    &[data-title="clamped"] {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      overflow: hidden;
    }

    &[data-title="expanded"] {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: unset;
      line-clamp: unset;
    }
  }

  &-toggle {
    margin: var(--st-spacing-xs) 0;
  }

  &-meta {
    display: flex;
    flex-wrap: wrap;
    gap: var(--st-spacing-md);
    color: var(--st-font-color-secondary);
  }

  &-actions {
    display: flex;
    align-items: center;
    gap: var(--st-spacing-sm);
  }
}
</style>
