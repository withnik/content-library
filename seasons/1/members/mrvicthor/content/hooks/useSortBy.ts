import { useState } from 'react';
import type { SortOrder } from '../domain/ContentService';
export const useSortBy = () => {
    const [sortBy, setSortBy] = useState<SortOrder>(
        (new URLSearchParams(window.location.search).get(
            'sortBy',
        ) as SortOrder) || 'newest',
    );

    const handleSortBy = (value: SortOrder) => {
        setSortBy(value);
        const url = new URL(window.location.href);
        if (value.trim() === '') {
            url.searchParams.delete('sortBy');
        } else {
            url.searchParams.set('sortBy', value);
        }
        window.history.replaceState(null, '', url.toString());
    };

    return { sortBy, handleSortBy };
};
