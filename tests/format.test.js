import { describe, expect, it } from 'vitest';
import { formatDateTime, fullName } from '../src/shared/format.js';

describe('formatDateTime', () => {
    it('returns an empty string for an invalid date', () => {
        expect(formatDateTime('not-a-date')).toBe('');
    });

    it('formats a valid date as dd.mm.yyyy hh:mm', () => {
        expect(formatDateTime('2026-03-04T05:06:00')).toBe('04.03.2026 05:06');
    });
});

describe('fullName', () => {
    it('joins first and last name', () => {
        expect(fullName({ firstName: 'Anna', lastName: 'Nowak' })).toBe('Anna Nowak');
    });
});
