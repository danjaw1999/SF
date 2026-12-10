<script setup>
import { iconClass, LAYOUT_V2 } from '../../shared/icons.js';
import { formatDateTime } from '../../shared/format.js';

defineProps({
    notes: { type: Array, required: true },
});
</script>

<template>
  <ul class="note-list">
    <li v-if="notes.length === 0" class="note-list-empty">Brak notatek.</li>
    <li v-for="note in notes" :key="note.id" class="note-list-item">
      <div class="note-list-item-meta">
        <span :class="iconClass('note', LAYOUT_V2)" aria-hidden="true"></span>
        {{ note.author }}, {{ formatDateTime(note.createdAt) }}
      </div>
      <div class="note-list-item-content">{{ note.content }}</div>
    </li>
  </ul>
</template>

<style lang="scss">
.note-list {
  display: grid;
  gap: var(--st-spacing-sm);
  margin: 0;
  padding: 0;
  list-style: none;

  &-empty {
    color: var(--st-font-color-secondary);
  }

  &-item {
    padding-bottom: var(--st-spacing-sm);
    border-bottom: 1px solid var(--st-border-color);

    &-meta {
      font-size: var(--st-font-size-sm);
      color: var(--st-font-color-secondary);
    }

    &-content {
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }
  }
}
</style>
