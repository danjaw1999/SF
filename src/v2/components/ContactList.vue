<script setup>
import { iconClass, LAYOUT_V2 } from '../../shared/icons.js';
import { fullName } from '../../shared/format.js';

defineProps({
    contacts: { type: Array, required: true },
});

defineEmits(['toggle']);
</script>

<template>
  <ul class="contact-list">
    <li v-for="(contact, index) in contacts" :key="index" class="contact-list-item" :data-active="contact.active">
      <div class="contact-list-item-main">
        <strong>{{ fullName(contact) }}</strong>
        <span class="contact-list-item-position">{{ contact.position }}</span>
        <span>{{ contact.email }} · <span class="contact-list-item-phone">{{ contact.phone }}</span></span>
        <span v-if="contact.sharedWith.length > 0" class="contact-list-item-shared">
          <span :class="iconClass('shared', LAYOUT_V2)" aria-hidden="true"></span>
          Kontakt także u: {{ contact.sharedWith.map((item) => item.clientName).join(', ') }}
        </span>
      </div>
      <div class="contact-list-item-actions">
        <span class="badge" :tone="contact.active ? 'success' : 'muted'">
          {{ contact.active ? 'Aktywny' : 'Nieaktywny' }}
        </span>
        <a href="#" class="btn" @click="$emit('toggle', contact)">
          <span :class="iconClass('toggle', LAYOUT_V2)" aria-hidden="true"></span>
          {{ contact.active ? 'Dezaktywuj' : 'Aktywuj' }}
        </a>
      </div>
    </li>
  </ul>
</template>

<style lang="scss">
@use 'sass:map';
@use '../style/breakpoints' as bp;

.contact-list {
  display: grid;
  gap: var(--st-spacing-sm);
  margin: 0;
  padding: 0;
  list-style: none;
  container-type: inline-size;

  &-item {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--st-spacing-md);
    padding: var(--st-spacing-sm) 0;
    border-bottom: 1px solid var(--st-border-color);

    @container (min-width: #{map.get(bp.$container-breakpoints, cq-sm)}) {
      grid-template-columns: minmax(0, 1fr) auto;
    }

    &[data-active="false"] {
      color: var(--st-font-color-muted);
    }

    &-main {
      display: grid;
      gap: 2px;
      overflow-wrap: anywhere;
    }

    &-position {
      font-size: var(--st-font-size-sm);
      color: var(--st-font-color-secondary);
    }

    &-phone {
      white-space: nowrap;
    }

    &-shared {
      display: flex;
      align-items: baseline;
      gap: var(--st-spacing-sm);
      font-size: var(--st-font-size-sm);
      color: var(--st-warning);
    }

    &-actions {
      display: flex;
      align-items: flex-start;
      gap: var(--st-spacing-sm);
    }
  }
}
</style>
