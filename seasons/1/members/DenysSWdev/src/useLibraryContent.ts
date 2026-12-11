import {
    createContentLibraryViewModel,
    isSortOrder,
    type ContentItem,
    type ContentLibraryViewModel,
} from './ContentLibraryViewModelService.ts';
import { usePersistentValue } from './persistentStorage/index.ts';

export type LibraryContent = ContentLibraryViewModel & {
    selectType: (type: string) => void;
    search: (query: string) => void;
    toggleSort: () => void;
};

export function useLibraryContent(items: ContentItem[]): LibraryContent {
    const [selectedType, selectType] = usePersistentValue('type');
    const [searchQuery, search] = usePersistentValue('search');
    const [storedSort, setSort] = usePersistentValue('sort');
    const model = createContentLibraryViewModel(items, navigator.language, {
        type: selectedType,
        search: searchQuery,
        sort: isSortOrder(storedSort) ? storedSort : undefined,
    });
    const toggleSort = () =>
        setSort(model.sortOrder === 'oldest' ? 'newest' : 'oldest');

    return { ...model, selectType, search, toggleSort };
}
