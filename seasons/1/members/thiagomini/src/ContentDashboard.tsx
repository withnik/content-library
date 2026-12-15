import {
    Button,
    FormControl,
    Heading,
    IconButton,
    Label,
    Link,
    Select,
    Text,
    TextInput,
} from '@primer/react';
import { SortAscIcon, SortDescIcon } from '@primer/octicons-react';
import { parseAsString, parseAsStringLiteral, useQueryState } from 'nuqs';
import {
    createContentDashboardViewModel,
    sortOrders,
    type ContentItem,
    type SortOrder,
} from './ContentDashboardService';

function SortButton({
    sortOrder,
    onChange,
}: {
    sortOrder: SortOrder;
    onChange: (sortOrder: SortOrder) => void;
}) {
    return (
        <IconButton
            icon={sortOrder === 'newest' ? SortDescIcon : SortAscIcon}
            aria-label={`Sort: ${sortOrder === 'newest' ? 'Newest' : 'Oldest'} first`}
            aria-description={`Activate to switch to ${sortOrder === 'newest' ? 'oldest' : 'newest'} first`}
            onClick={() =>
                onChange(sortOrder === 'newest' ? 'oldest' : 'newest')
            }
        />
    );
}

interface ContentDashboardProps {
    items: readonly ContentItem[];
    locale: string;
}

export function ContentDashboard({ items, locale }: ContentDashboardProps) {
    const [typeFilter, setTypeFilter] = useQueryState('type', parseAsString);
    const [searchQuery, setSearchQuery] = useQueryState(
        'search',
        parseAsString,
    );
    const [sortOrder, setSortOrder] = useQueryState(
        'sort',
        parseAsStringLiteral(sortOrders).withDefault('newest'),
    );
    const viewModel = createContentDashboardViewModel(items, {
        locale,
        selectedType: typeFilter,
        searchQuery,
        sortOrder,
    });

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4 sm:flex-row">
                <FormControl className="min-w-0 flex-1">
                    <FormControl.Label visuallyHidden>
                        Search content by title
                    </FormControl.Label>
                    <TextInput
                        block
                        placeholder="Type to search"
                        value={searchQuery ?? ''}
                        onChange={(event) => setSearchQuery(event.target.value)}
                    />
                </FormControl>
                <FormControl className="sm:w-48 sm:shrink-0">
                    <FormControl.Label visuallyHidden>
                        Filter content by type
                    </FormControl.Label>
                    <Select
                        block
                        value={viewModel.selectedType ?? ''}
                        onChange={(event) =>
                            setTypeFilter(event.target.value || null)
                        }
                    >
                        <option value="">All</option>
                        {viewModel.types.map((type) => (
                            <option key={type} value={type}>
                                {type}
                            </option>
                        ))}
                    </Select>
                </FormControl>
                <SortButton sortOrder={sortOrder} onChange={setSortOrder} />
            </div>

            {viewModel.isEmpty() && (
                <div>
                    <Heading as="h2">No matching content</Heading>
                    <Text
                        as="p"
                        aria-label="Try a different search term, or clear filters"
                    >
                        Try a different search term, or clear filters
                    </Text>
                </div>
            )}

            <ul className="m-0 flex list-none flex-col gap-4 p-0">
                {viewModel.items.map((item) => (
                    <li
                        key={item.id}
                        className="border-default flex flex-col gap-4 rounded border p-4"
                    >
                        <div className="flex flex-wrap items-center gap-2">
                            <Label>{item.type}</Label>
                            <Text as="time">{item.publishedAtFormatted}</Text>
                        </div>

                        <Heading as="h2">
                            <Link
                                href={item.url}
                                target="_blank"
                                rel="noreferrer"
                            >
                                {item.title}
                            </Link>
                        </Heading>

                        <Text as="p">{item.excerpt}</Text>

                        <div>
                            <Button
                                as="a"
                                href={item.url}
                                target="_blank"
                                rel="noreferrer"
                            >
                                View content
                            </Button>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}
