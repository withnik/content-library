import { type Content, type SortOrder } from './ContentService';

export const sortContent = (sortBy: SortOrder, items: Content[]) => {
    const direction = sortBy === 'newest' ? -1 : 1;
    return [...items].sort(
        (a, b) => direction * a.publishedAt.localeCompare(b.publishedAt),
    );
};
