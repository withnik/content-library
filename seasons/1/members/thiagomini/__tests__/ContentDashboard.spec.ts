import { expect, test } from '@withnik/configs/playwright';
import { anItem } from './ContentItemBuilder';
import { describe } from 'node:test';

describe('ContentDashboard', () => {
    test('Displays each content item', async ({ mount }) => {
        // Given a content item
        const contentItem = anItem()
            .publishedAt('2026-04-13')
            .withLink('https://example.com/testing-content')
            .entitled('Testing content')
            .with({
                excerpt: 'Learn how to write reliable tests.',
                type: 'article',
            })
            .build();

        // When the dashboard is rendered
        const dashboard = await mount('ContentDashboard/Default', {
            props: { items: [contentItem], locale: 'en-US' },
        });
        const item = dashboard.getByRole('listitem');

        // Then the item details and links are displayed
        await expect(item).toHaveCount(1);
        await expect(
            item.getByRole('link', { name: contentItem.title }),
        ).toHaveAttribute('href', contentItem.url);
        await expect(item).toContainText(contentItem.excerpt);
        await expect(item).toContainText(contentItem.type);
        await expect(item).toContainText('Apr 13, 2026');
        await expect(
            item.getByRole('link', { name: 'View content' }),
        ).toHaveAttribute('href', contentItem.url);
    });

    test('renders no content items when empty', async ({ mount }) => {
        // Given no content items

        // When the dashboard is rendered
        const dashboard = await mount('ContentDashboard/Empty');

        // Then no content item is displayed
        await expect(dashboard.getByRole('listitem')).toHaveCount(0);
    });

    test('filters content by type and resets to all content', async ({
        mount,
    }) => {
        // Given content items with different types
        const recording = anItem()
            .entitled('A recording')
            .withType('recording')
            .build();
        const lesson = anItem().entitled('A lesson').withType('lesson').build();

        // When the dashboard is rendered
        const dashboard = await mount('ContentDashboard/Default', {
            props: {
                items: [recording, lesson],
                locale: 'en-US',
            },
        });
        const filter = dashboard.getByLabel('Filter content by type');

        // Then all available types are shown
        await expect(filter.getByRole('option')).toHaveText([
            'All',
            'lesson',
            'recording',
        ]);

        // When recordings are selected
        await filter.selectOption('recording');

        // Then only recordings are displayed
        await expect(dashboard.getByRole('listitem')).toHaveCount(1);
        await expect(dashboard.getByRole('listitem')).toContainText(
            recording.title,
        );

        // When all content is selected
        await filter.selectOption('');

        // Then all content items are displayed
        await expect(dashboard.getByRole('listitem')).toHaveCount(2);
    });

    test('restores the selected type from url', async ({ mount }) => {
        // Given content items and stored selected type
        const recording = anItem()
            .entitled('A recording')
            .withType('recording')
            .build();
        const lesson = anItem().entitled('A lesson').withType('lesson').build();

        // When the dashboard is rendered
        const dashboard = await mount('ContentDashboard/Default', {
            props: {
                items: [recording, lesson],
                locale: 'en-US',
            },
            path: '?type=lesson',
        });

        // Then the stored type is selected and its content is displayed
        await expect(
            dashboard.getByLabel('Filter content by type'),
        ).toHaveValue('lesson');
        await expect(dashboard.getByRole('listitem')).toHaveCount(1);
        await expect(dashboard.getByRole('listitem')).toContainText(
            lesson.title,
        );
    });

    test('sorts the content', async ({ mount, page }) => {
        const items = [
            anItem()
                .entitled('The new lesson')
                .withType('lesson')
                .publishedAt('2026-06-01')
                .build(),
            anItem()
                .entitled('The old lesson')
                .withType('lesson')
                .publishedAt('2026-01-01')
                .build(),
            anItem()
                .entitled('The recording')
                .withType('recording')
                .publishedAt('2026-03-01')
                .build(),
            anItem()
                .entitled('Unrelated lesson')
                .withType('lesson')
                .publishedAt('2026-02-01')
                .build(),
        ];
        const dashboard = await mount('ContentDashboard/Default', {
            props: { items, locale: 'en-US' },
            path: '?sort=oldest',
        });
        const search = dashboard.getByLabel('Search content by title');
        const filter = dashboard.getByLabel('Filter content by type');
        const titles = dashboard.getByRole('listitem').getByRole('heading');

        await expect(
            dashboard.getByRole('button', { name: 'Sort: Oldest first' }),
        ).toBeVisible();
        await expect(titles).toHaveText([
            'The old lesson',
            'Unrelated lesson',
            'The recording',
            'The new lesson',
        ]);

        await search.fill('the');
        await expect(titles).toHaveText([
            'The old lesson',
            'The recording',
            'The new lesson',
        ]);
        await filter.selectOption('lesson');
        await expect(titles).toHaveText(['The old lesson', 'The new lesson']);

        await dashboard
            .getByRole('button', { name: 'Sort: Oldest first' })
            .click();
        await expect(titles).toHaveText(['The new lesson', 'The old lesson']);
        await expect(filter).toHaveValue('lesson');
        await expect(search).toHaveValue('the');

        await search.fill('no match');
        await expect(
            dashboard.getByRole('heading', { name: 'No matching content' }),
        ).toBeVisible();
        await dashboard
            .getByRole('button', { name: 'Sort: Newest first' })
            .click();
        await expect(
            dashboard.getByRole('heading', { name: 'No matching content' }),
        ).toBeVisible();
        await expect(filter).toHaveValue('lesson');
        await expect(search).toHaveValue('no match');

        await search.fill('the');
        await expect(titles).toHaveText(['The old lesson', 'The new lesson']);
        await expect(page).toHaveURL(/sort=oldest/);
        await expect(page).toHaveURL(/search=the/);
        await expect(page).toHaveURL(/type=lesson/);

        // The gallery cannot remount a story on reload, so verify persistence in the app.
        await page.goto(`/${new URL(page.url()).search}`);
        const appTitles = page.getByRole('listitem').getByRole('heading');
        await expect(appTitles.first()).toBeVisible();
        const sortedTitles = await appTitles.allTextContents();
        await page.reload();
        await expect(
            page.getByRole('button', { name: 'Sort: Oldest first' }),
        ).toBeVisible();
        await expect(page.getByLabel('Filter content by type')).toHaveValue(
            'lesson',
        );
        await expect(page.getByLabel('Search content by title')).toHaveValue(
            'the',
        );
        await expect(appTitles).toHaveText(sortedTitles);

        // Return to the unfiltered, default newest-first state.
        await page.getByLabel('Search content by title').fill('');
        await page.getByLabel('Filter content by type').selectOption('');
        await page.getByRole('button', { name: 'Sort: Oldest first' }).click();
        await expect(
            page.getByRole('button', { name: 'Sort: Newest first' }),
        ).toBeVisible();
        await expect(page.getByLabel('Filter content by type')).toHaveValue('');
        await expect(page.getByLabel('Search content by title')).toHaveValue(
            '',
        );
        const defaultTitles = await appTitles.allTextContents();
        expect(defaultTitles.length).toBeGreaterThan(sortedTitles.length);

        await page.goto('/?sort=invalid');
        await expect(
            page.getByRole('button', { name: 'Sort: Newest first' }),
        ).toBeVisible();
        await expect(appTitles).toHaveText(defaultTitles);
    });

    test.describe('Search', () => {
        test('searches content by title', async ({ mount }) => {
            // Given content items with different titles
            const recording = anItem()
                .entitled('A recording')
                .withType('recording')
                .build();
            const lesson = anItem()
                .entitled('A lesson')
                .withType('lesson')
                .build();

            // When the dashboard is rendered
            const dashboard = await mount('ContentDashboard/Default', {
                props: {
                    items: [recording, lesson],
                    locale: 'en-US',
                },
            });
            const search = dashboard.getByRole('textbox', {
                name: 'Search content by title',
            });

            // When a search query is entered
            await search.fill('recording');

            // Then only matching content items are displayed
            await expect(dashboard.getByRole('listitem')).toHaveCount(1);
            await expect(dashboard.getByRole('listitem')).toContainText(
                recording.title,
            );

            // And when the search query does not match any content
            await search.fill('nonexistent');

            // Then no content items are displayed
            await expect(dashboard.getByRole('listitem')).toHaveCount(0);
            await expect(
                dashboard.getByRole('heading', { name: 'No matching content' }),
            ).toBeVisible();
            await expect(
                dashboard.getByLabel(
                    'Try a different search term, or clear filters',
                ),
            ).toBeVisible();

            // And when the search query is cleared
            await search.fill('');

            // Then all content items are displayed again
            await expect(dashboard.getByRole('listitem')).toHaveCount(2);
        });

        test('restores search query from URL', async ({ mount }) => {
            // Given content items with different titles
            const recording = anItem()
                .entitled('A recording')
                .withType('recording')
                .build();
            const lesson = anItem()
                .entitled('A lesson')
                .withType('lesson')
                .build();

            // When the dashboard is rendered with a search query in the URL
            const dashboard = await mount('ContentDashboard/Default', {
                props: {
                    items: [recording, lesson],
                    locale: 'en-US',
                },
                path: '?search=recording',
            });

            // Then the search query is restored and matching content is displayed
            const search = dashboard.getByRole('textbox', {
                name: 'Search content by title',
            });
            await expect(search).toHaveValue('recording');
            await expect(dashboard.getByRole('listitem')).toHaveCount(1);
            await expect(dashboard.getByRole('listitem')).toContainText(
                recording.title,
            );
        });
    });
});
