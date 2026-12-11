import { buildContent } from '../builders/buildContent';
import { describe, expect, it } from 'vitest';
import { sortContent } from '../content/domain/sortContent';

const older = buildContent({
    title: 'Older lesson',
    type: 'lesson',
    publishedAt: '2025-01-01',
});
const newest = buildContent({
    title: 'Newest recording',
    type: 'recording',
    publishedAt: '2026-03-01',
});
const middle = buildContent({
    title: 'Middle gamework',
    type: 'gameworks',
    publishedAt: '2025-06-01',
});

const items = [older, newest, middle];

describe('sortContent', () => {
    it('sorts newest first', () => {
        const result = sortContent('newest', items);

        expect(result.map((item) => item.publishedAt)).toEqual([
            '2026-03-01',
            '2025-06-01',
            '2025-01-01',
        ]);
    });

    it('sorts oldest first', () => {
        const result = sortContent('oldest', items);

        expect(result.map((item) => item.publishedAt)).toEqual([
            '2025-01-01',
            '2025-06-01',
            '2026-03-01',
        ]);
    });
});
