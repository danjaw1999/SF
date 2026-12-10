<script setup>
import { computed, ref, useId, watch } from 'vue';
import { createNote } from '../../shared/api.js';
import {
    NOTE_MAX_LENGTH,
    formatNoteCounter,
    normalizeNoteContent,
    resolveNoteSubmitError,
    validateNoteContent,
} from '../../shared/note-validation.js';

const props = defineProps({
    clientId: { type: Number, required: true },
});

const emit = defineEmits(['created']);

const fieldId = useId();
const counterId = `${fieldId}-counter`;
const errorId = `${fieldId}-error`;

const content = ref('');
const state = ref('idle');
const fieldError = ref('');
const formError = ref('');

const counterLimit = computed(() => (
    normalizeNoteContent(content.value).length > NOTE_MAX_LENGTH ? 'exceeded' : 'within'
));
const describedBy = computed(() => (fieldError.value ? `${counterId} ${errorId}` : counterId));

// Typing only clears an existing field error. New errors appear on submit.
watch(content, (value) => {
    if (fieldError.value === '' || validateNoteContent(value) !== '') {
        return;
    }

    fieldError.value = '';

    if (state.value === 'error' && formError.value === '') {
        state.value = 'idle';
    }
});

async function submit() {
    if (state.value === 'submitting') {
        return;
    }

    formError.value = '';
    fieldError.value = validateNoteContent(content.value);

    if (fieldError.value) {
        state.value = 'error';
        return;
    }

    state.value = 'submitting';

    try {
        const note = await createNote(props.clientId, normalizeNoteContent(content.value));

        content.value = '';
        state.value = 'idle';
        emit('created', note);
    } catch (error) {
        const resolved = resolveNoteSubmitError(error);

        fieldError.value = resolved.fieldError;
        formError.value = resolved.formError;
        state.value = 'error';
    }
}
</script>

<template>
  <form class="note-form" :data-state="state" novalidate @submit.prevent="submit">
    <label class="note-form-label" :for="fieldId">Treść notatki</label>
    <textarea
      :id="fieldId"
      v-model="content"
      class="note-form-field"
      rows="3"
      :readonly="state === 'submitting'"
      :aria-invalid="fieldError ? 'true' : 'false'"
      :aria-describedby="describedBy"
    ></textarea>
    <span :id="counterId" class="note-form-counter" :data-limit="counterLimit">{{ formatNoteCounter(content) }}</span>
    <p v-if="fieldError" :id="errorId" class="note-form-error" role="alert">{{ fieldError }}</p>
    <div class="note-form-actions">
      <button type="submit" class="btn" variant="primary" :disabled="state === 'submitting'">
        {{ state === 'submitting' ? 'Zapisywanie…' : 'Dodaj notatkę' }}
      </button>
    </div>
    <p v-if="formError" class="note-form-message" role="alert">{{ formError }}</p>
  </form>
</template>

<style lang="scss">
.note-form {
  display: grid;
  gap: var(--st-spacing-xs);
  margin-bottom: var(--st-spacing-md);

  &-label {
    font-weight: var(--st-font-weight-medium);
  }

  &-field {
    box-sizing: border-box;
    width: 100%;
    padding: var(--st-spacing-sm);
    font: inherit;
    border: 1px solid var(--st-border-color);
    border-radius: var(--st-border-radius-sm);
    color: var(--st-font-color-primary);
    background-color: var(--st-body-secondary);
    resize: vertical;

    &[aria-invalid="true"] {
      border-color: var(--st-danger);
    }
  }

  &-counter {
    font-size: var(--st-font-size-sm);
    color: var(--st-font-color-secondary);

    &[data-limit="exceeded"] {
      color: var(--st-danger);
    }
  }

  :where(#{&}-error, #{&}-message) {
    margin: 0;
    font-size: var(--st-font-size-sm);
    color: var(--st-danger);
  }

  &-actions {
    display: flex;
    gap: var(--st-spacing-sm);
    margin-top: var(--st-spacing-xs);
  }
}
</style>
