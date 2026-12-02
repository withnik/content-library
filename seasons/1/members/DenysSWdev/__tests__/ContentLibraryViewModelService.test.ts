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

    it('sorts content in newest-first order', () => {
        const items = [
            buildContentItem({ id: '1', publishedAt: '2026-05-19' }),
            buildContentItem({ id: '2', publishedAt: '2026-09-29' }),
            buildContentItem({ id: '3', publishedAt: '2026-06-24' }),
        ];

        const model = createContentLibraryViewModel(items, locale);

        expect(model.items).toEqual([
            {
                id: '2',
                title: 'Title 2',
                type: 'lesson',
                url: 'https://xy.z/2',
                date: 'September 29, 2026',
                excerpt: 'Description 2',
            },
            {
                id: '3',
                title: 'Title 3',
                type: 'lesson',
                url: 'https://xy.z/3',
                date: 'June 24, 2026',
                excerpt: 'Description 3',
            },
            {
                id: '1',
                title: 'Title 1',
                type: 'lesson',
                url: 'https://xy.z/1',
                date: 'May 19, 2026',
                excerpt: 'Description 1',
            },
        ]);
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
});
