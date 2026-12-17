import type { ContentItem } from './ContentLibraryPage';

type ContentLibraryViewModel = {
    title: string;
    items: {
        id: string;
        title: string;
        excerpt: string;
        type: string;
        url: string;
        date: string;
    }[];
    filterOptions: string[];
};

export function createContentLibraryViewModel(
    items: ContentItem[],
    locale: string,
    filterValue?: string | null,
    searchValue?: string | null,
    sortValue?: string | null,
): ContentLibraryViewModel {
    const searchTerm = searchValue?.trim().toLowerCase() ?? '';

    const dateFormatter = new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    });

    return {
        title: 'Content Library',
        filterOptions: [...new Set(items.map((item) => item.type))],
        items: [...items]
            .filter((item) => (filterValue ? item.type === filterValue : true))
            .filter((item) =>
                searchTerm
                    ? item.title.toLowerCase().includes(searchTerm) ||
                      item.excerpt.toLowerCase().includes(searchTerm)
                    : true,
            )
            .sort((a, b) => {
                const order =
                    a.publishedAt < b.publishedAt
                        ? -1
                        : a.publishedAt > b.publishedAt
                          ? 1
                          : 0;
                return sortValue === 'oldest' ? order : -order;
            })
            .map((item) => ({
                id: item.id,
                title: item.title,
                excerpt: item.excerpt,
                type: item.type,
                url: item.url,
                date: dateFormatter.format(new Date(item.publishedAt)),
            })),
    };
}
