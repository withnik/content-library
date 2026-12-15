import { describe, expect, it } from 'vitest';
import { anItem } from './ContentItemBuilder';
import { createContentDashboardViewModel } from '../src/ContentDashboardService';

describe('createContentDashboardViewModel', () => {
    it('is empty when there is no content', () => {
        const viewModel = createContentDashboardViewModel([], {
            locale: 'en-US',
        });

        expect(viewModel.isEmpty()).toBe(true);
    });

    it('sorts content newest first and formats publication dates', () => {
        const items = [
            anItem().with({ id: 'middle' }).publishedAt('2026-03-15').build(),
            anItem().with({ id: 'oldest' }).publishedAt('2026-01-01').build(),
            anItem().with({ id: 'newest' }).publishedAt('2026-06-30').build(),
        ];

        const viewModel = createContentDashboardViewModel(items, {
            locale: 'en-US',
        });

        expect(
            viewModel.items.map(({ id, publishedAtFormatted }) => ({
                id,
                publishedAtFormatted,
            })),
        ).toStrictEqual([
            { id: 'newest', publishedAtFormatted: 'Jun 30, 2026' },
            { id: 'middle', publishedAtFormatted: 'Mar 15, 2026' },
            { id: 'oldest', publishedAtFormatted: 'Jan 1, 2026' },
        ]);
    });

    it('sorts oldest first without mutating the input and preserves ties', () => {
        const items = Object.freeze([
            anItem().with({ id: 'newest' }).publishedAt('2026-06-30').build(),
            anItem().with({ id: 'oldest' }).publishedAt('2026-01-01').build(),
            anItem().with({ id: 'same-day' }).publishedAt('2026-01-01').build(),
        ]);

        const viewModel = createContentDashboardViewModel(items, {
            sortOrder: 'oldest',
        });

        expect(viewModel.items.map((item) => item.id)).toStrictEqual([
            'oldest',
            'same-day',
            'newest',
        ]);
        expect(items.map((item) => item.id)).toStrictEqual([
            'newest',
            'oldest',
            'same-day',
        ]);
    });

    it('derives types and filters the selected type before sorting', () => {
        const items = [
            anItem()
                .with({ id: 'old-recording' })
                .withType('recording')
                .build(),
            anItem().build(),
            anItem()
                .with({ id: 'new-recording' })
                .withType('recording')
                .publishedAt('2026-03-15')
                .build(),
        ];

        expect(
            createContentDashboardViewModel(items, {
                locale: 'en-US',
                selectedType: 'recording',
            }),
        ).toMatchObject({
            selectedType: 'recording',
            types: ['lesson', 'recording'],
            items: [
                { id: 'new-recording', type: 'recording' },
                { id: 'old-recording', type: 'recording' },
            ],
        });
    });

    it('keeps newest-first ordering after filtering', () => {
        const items = [
            anItem()
                .with({ id: 'old-recording' })
                .withType('recording')
                .build(),
            anItem().withType('lesson').build(),
            anItem()
                .with({ id: 'new-recording' })
                .withType('recording')
                .publishedAt('2026-03-15')
                .build(),
        ];

        expect(
            createContentDashboardViewModel(items, {
                locale: 'en-US',
                selectedType: 'recording',
            }).items.map((item) => item.id),
        ).toStrictEqual(['new-recording', 'old-recording']);
    });

    it('resets an unavailable selected type to all content', () => {
        const items = [
            anItem().withType('lesson').with({ id: 'lesson' }).build(),
        ];

        expect(
            createContentDashboardViewModel(items, {
                locale: 'en-US',
                selectedType: 'removed-type',
            }),
        ).toMatchObject({
            selectedType: null,
            items: [{ id: 'lesson' }],
        });
    });

    it.each([
        ['  RECORDING  ', ['recording']], // case insensitive
        ['rec', ['recording']], // substring match
        ['nonexistent', []],
        ['', ['recording', 'lesson']],
        ['   ', ['recording', 'lesson']], // whitespace trimming
    ])('searches titles with query "%s"', (searchQuery, expectedIds) => {
        const items = [
            anItem()
                .with({ id: 'recording' })
                .withType('recording')
                .entitled('A recording')
                .build(),
            anItem()
                .with({ id: 'lesson', excerpt: 'A lesson' })
                .withType('lesson')
                .entitled('A lesson')
                .build(),
        ];

        const viewModel = createContentDashboardViewModel(items, {
            locale: 'en-US',
            searchQuery,
        });

        expect(viewModel.items.map((item) => item.id)).toStrictEqual(
            expectedIds,
        );
        expect(viewModel.isEmpty()).toBe(expectedIds.length === 0);
    });

    // search also works by excerpt
    it.each([
        ['Office Hours', ['recording']], // case insensitive
        ['reac', ['lesson']], // substring match
        ['nonexistent', []],
        ['', ['recording', 'lesson']],
        ['   ', ['recording', 'lesson']], // whitespace trimming
    ])('searches excerpts with query "%s"', (searchQuery, expectedIds) => {
        const items = [
            anItem().with({ id: 'recording', excerpt: 'Office Hours' }).build(),
            anItem()
                .with({ id: 'lesson', excerpt: 'Use Cases in React' })
                .build(),
        ];

        const viewModel = createContentDashboardViewModel(items, {
            locale: 'en-US',
            searchQuery,
        });

        expect(viewModel.items.map((item) => item.id)).toStrictEqual(
            expectedIds,
        );
        expect(viewModel.isEmpty()).toBe(expectedIds.length === 0);
    });

    it('is empty when search and type filters have no shared matches', () => {
        const items = [
            anItem()
                .entitled('A recording')
                .withType('recording')
                .with({ excerpt: 'Recorded discussion' })
                .build(),
            anItem()
                .entitled('A lesson')
                .withType('lesson')
                .with({ excerpt: 'Learning material' })
                .build(),
        ];

        const viewModel = createContentDashboardViewModel(items, {
            locale: 'en-US',
            selectedType: 'recording',
            searchQuery: 'lesson',
        });

        expect(viewModel.isEmpty()).toBe(true);
    });

    it('combines title search with the type filter and keeps all types available', () => {
        const items = [
            anItem()
                .with({ id: 'recording' })
                .entitled('Testing recording')
                .withType('recording')
                .build(),
            anItem()
                .with({ id: 'lesson' })
                .entitled('Testing lesson')
                .withType('lesson')
                .build(),
            anItem()
                .with({ id: 'other-recording' })
                .entitled('Other recording')
                .withType('recording')
                .build(),
        ];

        expect(
            createContentDashboardViewModel(items, {
                locale: 'en-US',
                selectedType: 'recording',
                searchQuery: 'testing',
            }),
        ).toMatchObject({
            selectedType: 'recording',
            types: ['lesson', 'recording'],
            items: [{ id: 'recording' }],
        });
    });
});
