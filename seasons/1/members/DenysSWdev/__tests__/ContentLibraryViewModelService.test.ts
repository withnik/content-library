import { describe, expect, it } from 'vitest';
import {
    ALL_TYPES,
    createContentLibraryViewModel,
} from '../src/ContentLibraryViewModelService.ts';
import { buildContentItem } from './builders/buildContentItem.ts';

const locale = 'en-US';

describe('content library ViewModel', () => {
    it('is empty when there is no content', () => {
        const model = createContentLibraryViewModel([], locale);

        expect(model.items).toEqual([]);
    });

    describe('filtering', () => {
        const items = [
            buildContentItem({
                id: '1',
                type: 'masterclass',
                title: 'React at scale',
                publishedAt: '2026-09-29',
            }),
            buildContentItem({
                id: '2',
                type: 'lesson',
                title: 'React hooks',
                publishedAt: '2026-05-19',
            }),
            buildContentItem({
                id: '3',
                type: 'lesson',
                title: 'Testing basics',
                publishedAt: '2026-06-24',
            }),
            buildContentItem({
                id: '4',
                type: 'lesson',
                excerpt: 'Build forms with React.',
                publishedAt: '2026-07-01',
            }),
        ];

        it('filters content by type', () => {
            const model = createContentLibraryViewModel(items, locale, {
                type: 'lesson',
            });

            expect(model.items.map((item) => item.id)).toEqual(['4', '3', '2']);
        });

        it('filters content by search query', () => {
            const model = createContentLibraryViewModel(items, locale, {
                search: '  ACT ',
            });

            expect(model.items.map((item) => item.id)).toEqual(['1', '4', '2']);
        });

        it('filters content by type and search query simultaneously if both are active', () => {
            const model = createContentLibraryViewModel(items, locale, {
                type: 'lesson',
                search: 'react',
            });

            expect(model.items.map((item) => item.id)).toEqual(['4', '2']);
        });

        it('does not filter by type when "All types" is selected', () => {
            const model = createContentLibraryViewModel(items, locale, {
                type: ALL_TYPES,
            });

            expect(model.items.map((item) => item.id)).toEqual([
                '1',
                '4',
                '3',
                '2',
            ]);
        });

        it('lists "All types" first, then each content type', () => {
            const model = createContentLibraryViewModel(items, locale, {
                type: 'lesson',
            });

            expect(model.types).toEqual([
                { value: ALL_TYPES, label: 'All types' },
                { value: 'lesson', label: 'lesson' },
                { value: 'masterclass', label: 'masterclass' },
            ]);
        });
    });

    describe('sorting', () => {
        const items = [
            buildContentItem({
                id: '1',
                type: 'lesson',
                title: 'React hooks',
                publishedAt: '2026-05-19',
            }),
            buildContentItem({
                id: '2',
                type: 'masterclass',
                title: 'React at scale',
                publishedAt: '2026-09-29',
            }),
            buildContentItem({
                id: '3',
                type: 'lesson',
                title: 'React testing',
                publishedAt: '2026-06-24',
            }),
            buildContentItem({
                id: '4',
                type: 'lesson',
                title: 'Shipping faster',
                publishedAt: '2026-07-01',
            }),
        ];

        it('sorts content newest first by default', () => {
            const model = createContentLibraryViewModel(items, locale);

            expect(model.items.map((item) => item.id)).toEqual([
                '2',
                '4',
                '3',
                '1',
            ]);
        });

        it('sorts content oldest first', () => {
            const model = createContentLibraryViewModel(items, locale, {
                sort: 'oldest',
            });

            expect(model.items.map((item) => item.id)).toEqual([
                '1',
                '3',
                '4',
                '2',
            ]);
        });

        it('sorts the content left after type filter and search', () => {
            const model = createContentLibraryViewModel(items, locale, {
                type: 'lesson',
                search: 'react',
                sort: 'oldest',
            });

            expect(model.items.map((item) => item.id)).toEqual(['1', '3']);
        });
    });
});
