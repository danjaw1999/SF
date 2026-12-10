export const NOTE_MAX_LENGTH = 1000;

const REQUIRED_MESSAGE = 'Treść notatki jest wymagana.';
const TOO_LONG_MESSAGE = `Treść notatki może mieć najwyżej ${NOTE_MAX_LENGTH} znaków.`;
const SUBMIT_FAILED_MESSAGE = 'Nie udało się zapisać notatki. Spróbuj ponownie.';

// The server trims the content before validating and saving it, so the client counts the same way.
export function normalizeNoteContent(content) {
    return String(content ?? '').trim();
}

export function validateNoteContent(content) {
    const { length } = normalizeNoteContent(content);

    if (length === 0) {
        return REQUIRED_MESSAGE;
    }

    if (length > NOTE_MAX_LENGTH) {
        return TOO_LONG_MESSAGE;
    }

    return '';
}

export function formatNoteCounter(content) {
    return `${normalizeNoteContent(content).length} / ${NOTE_MAX_LENGTH}`;
}

export function resolveNoteSubmitError(error) {
    const contentError = error && error.status === 422 && error.errors ? error.errors.content : '';

    if (typeof contentError === 'string' && contentError !== '') {
        return { fieldError: contentError, formError: '' };
    }

    return { fieldError: '', formError: SUBMIT_FAILED_MESSAGE };
}
