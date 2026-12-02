import {
    createContentLibraryViewModel,
    type ContentItem,
    type ContentLibraryViewModel,
} from './ContentLibraryViewModelService.ts';
import { usePersistentValue } from './persistentStorage/index.ts';

export type LibraryContent = ContentLibraryViewModel & {
    selectType: (type: string) => void;
    search: (query: string) => void;
};

export function useLibraryContent(items: ContentItem[]): LibraryContent {
    const [selectedType, selectType] = usePersistentValue('type');
    const [searchQuery, search] = usePersistentValue('search');
    const model = createContentLibraryViewModel(items, navigator.language, {
        type: selectedType,
        search: searchQuery,
    });

    return { ...model, selectType, search };
}
