import { describe, expect, it } from 'vitest';
import { ApiError } from '../src/shared/api.js';
import {
    NOTE_MAX_LENGTH,
    formatNoteCounter,
    normalizeNoteContent,
    resolveNoteSubmitError,
    validateNoteContent,
} from '../src/shared/note-validation.js';

const GENERIC_ERROR = { fieldError: '', formError: 'Nie udało się zapisać notatki. Spróbuj ponownie.' };

describe('NOTE_MAX_LENGTH', () => {
    it('is 1000', () => {
        expect(NOTE_MAX_LENGTH).toBe(1000);
    });
});

describe('normalizeNoteContent', () => {
    it('trims surrounding whitespace and keeps inner line breaks', () => {
        expect(normalizeNoteContent(' a\nb ')).toBe('a\nb');
    });

    it.each([null, undefined])('returns an empty string for %j', (value) => {
        expect(normalizeNoteContent(value)).toBe('');
    });
});

describe('validateNoteContent', () => {
    it.each(['', '   ', '\n\t ', null, undefined])('requires content for %j', (value) => {
        expect(validateNoteContent(value)).toBe('Treść notatki jest wymagana.');
    });

    it('accepts 1 and exactly 1000 characters', () => {
        expect(validateNoteContent('a')).toBe('');
        expect(validateNoteContent('a'.repeat(1000))).toBe('');
    });

    it('rejects 1001 characters', () => {
        expect(validateNoteContent('a'.repeat(1001))).toBe('Treść notatki może mieć najwyżej 1000 znaków.');
    });

    it('ignores surrounding whitespace like the server', () => {
        expect(validateNoteContent(`  ${'a'.repeat(1000)}\n`)).toBe('');
    });
});

describe('formatNoteCounter', () => {
    it('formats the trimmed length against the limit', () => {
        expect(formatNoteCounter('')).toBe('0 / 1000');
        expect(formatNoteCounter('a'.repeat(120))).toBe('120 / 1000');
        expect(formatNoteCounter(`  ${'a'.repeat(120)}\n`)).toBe('120 / 1000');
    });

    it('keeps counting above the limit', () => {
        expect(formatNoteCounter('a'.repeat(1001))).toBe('1001 / 1000');
    });
});

describe('resolveNoteSubmitError', () => {
    it('maps a 422 with errors.content to the field', () => {
        expect(resolveNoteSubmitError(new ApiError('x', 422, { content: 'X' }))).toEqual({
            fieldError: 'X',
            formError: '',
        });
    });

    it('falls back to the generic message for a 422 without errors.content', () => {
        expect(resolveNoteSubmitError(new ApiError('x', 422, {}))).toEqual(GENERIC_ERROR);
    });

    it('uses the generic message for a 500', () => {
        expect(resolveNoteSubmitError(new ApiError('Wewnętrzny błąd serwera.', 500))).toEqual(GENERIC_ERROR);
    });

    it('uses the generic message for a network failure', () => {
        expect(resolveNoteSubmitError(new TypeError('Failed to fetch'))).toEqual(GENERIC_ERROR);
    });
});
