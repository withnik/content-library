import { SortAscIcon, SortDescIcon, type Icon } from '@primer/octicons-react';

export type ContentItem = {
    id: string;
    title: string;
    type: string;
    media?: string;
    durationSeconds: number | null;
    url: string;
    publishedAt: string;
    excerpt: string;
    thumbnailUrl: string | null;
};

/** No type filter. Matches how storage reads an absent key: as ''. */
export const ALL_TYPES = '';

const ALL_TYPES_LABEL = 'All types';

export type TypeOption = { value: string; label: string };

export type ContentLibraryViewModel = {
    title: string;
    types: TypeOption[];
    selectedType: string;
    selectedTypeLabel: string;
    searchQuery: string;
    sortOrder: SortOrder;
    sortLabel: string;
    sortIcon: Icon;
    items: {
        id: string;
        title: string;
        excerpt: string;
        type: string;
        url: string;
        date: string;
    }[];
};

export type SortOrder = 'newest' | 'oldest';

export const isSortOrder = (value: string): value is SortOrder =>
    value === 'newest' || value === 'oldest';

const DEFAULT_SORT_ORDER: SortOrder = 'newest';

type SortOption = { label: string; icon: Icon };

const SORT_OPTIONS: Record<SortOrder, SortOption> = {
    newest: { label: 'Sort: Newest first', icon: SortDescIcon },
    oldest: { label: 'Sort: Oldest first', icon: SortAscIcon },
};

export type Criteria = { type?: string; search?: string; sort?: SortOrder };

const matchesType = (item: ContentItem, { type }: Criteria) =>
    !type || item.type === type;

const matchesSearch = (item: ContentItem, { search }: Criteria) => {
    if (!search) return true;
    const query = search.trim().toLowerCase();
    return (
        item.title.toLowerCase().includes(query) ||
        item.excerpt.toLowerCase().includes(query)
    );
};

const filterItems = (items: ContentItem[], criteria: Criteria) =>
    items.filter(
        (item) => matchesType(item, criteria) && matchesSearch(item, criteria),
    );

const sortByOldest = (a: ContentItem, b: ContentItem) =>
    a.publishedAt < b.publishedAt ? -1 : a.publishedAt > b.publishedAt ? 1 : 0;

const sortByNewest = (a: ContentItem, b: ContentItem) => sortByOldest(b, a);

const sortByPublishDate = (items: ContentItem[], order: SortOrder) => {
    if (order === 'oldest') {
        return items.toSorted(sortByOldest);
    }

    return items.toSorted(sortByNewest);
};

const getTypeOptions = (items: ContentItem[], locale: string): TypeOption[] => {
    const types = Array.from(new Set(items.map((item) => item.type)));
    const options = types
        .map((type) => ({ value: type, label: type }))
        .sort((a, b) => a.label.localeCompare(b.label, locale));

    return [{ value: ALL_TYPES, label: ALL_TYPES_LABEL }, ...options];
};

export function createContentLibraryViewModel(
    items: ContentItem[],
    locale: string,
    criteria: Criteria = {},
): ContentLibraryViewModel {
    const dateFormatter = new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    });
    const sortOrder = criteria.sort ?? DEFAULT_SORT_ORDER;

    return {
        title: 'Content Library',
        types: getTypeOptions(items, locale),
        selectedType: criteria.type ?? ALL_TYPES,
        selectedTypeLabel: criteria.type || ALL_TYPES_LABEL,
        searchQuery: criteria.search ?? '',
        sortOrder,
        sortLabel: SORT_OPTIONS[sortOrder].label,
        sortIcon: SORT_OPTIONS[sortOrder].icon,
        items: sortByPublishDate(filterItems(items, criteria), sortOrder).map(
            (item) => ({
                id: item.id,
                title: item.title,
                excerpt: item.excerpt,
                type: item.type,
                url: item.url,
                date: dateFormatter.format(new Date(item.publishedAt)),
            }),
        ),
    };
}
