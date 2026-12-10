<script setup>
import { iconClass, LAYOUT_V2 } from '../../shared/icons.js';

defineProps({
    client: { type: Object, required: true },
});
</script>

<template>
  <header class="client-header" elevation="low">
    <div class="client-header-main">
      <h1 class="client-header-title">{{ client.name }}</h1>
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
.client-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--st-spacing-md);
  padding: var(--st-spacing-md) var(--st-spacing-lg);
  border-radius: var(--st-border-radius-md);
  background-color: var(--st-body-secondary);
  transition: all var(--st-timing-mild) ease;

  &-title {
    margin: 0;
    font-size: var(--st-font-size-xl);
    white-space: nowrap;
  }

  &-meta {
    display: flex;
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
