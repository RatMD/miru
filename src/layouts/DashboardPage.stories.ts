import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, within } from 'storybook/test';
import { ComponentDocs } from '../../.storybook/stories/ComponentDocs';
import DashboardPageDemo from '../../.storybook/stories/DashboardPageDemo.vue';
import {
    layoutSummaries,
    layoutDependencyMarkdown,
    describeLayoutControls,
    layoutApiCopy,
} from '../../docs/shared/layout-documentation';
import { DashboardPage } from './index';

const meta = {
    title: 'Layouts/DashboardPage',
    id: 'layout-dashboardpage',
    component: DashboardPage,
    parameters: {
        controls: { include: Object.keys(layoutApiCopy.DashboardPage.props ?? {}) },
        layout: 'fullscreen',
        docs: {
            page: ComponentDocs,
            description: {
                component:
                    layoutSummaries.DashboardPage +
                    '\n\n' +
                    layoutDependencyMarkdown('DashboardPage', true),
            },
        },
    },
    args: {
        collapsed: false,
        sidebar: true,
        collapsible: true,
        navigationVariant: 'default',
        sidebarTogglePosition: 'header',
        mobileNavigation: 'sheet',
        sidebarTone: 'dark',
        surface: 'inset',
        scroll: 'content',
        headerSize: 'default',
        padding: 'default',
        sidebarWidth: '18rem',
        railWidth: '5.5rem',
        headerSearch: true,
        appBar: false,
    },
    argTypes: {
        collapsed: { control: 'boolean' },
        sidebar: { control: 'boolean' },
        collapsible: { control: 'boolean' },
        navigationVariant: { control: 'select', options: ['default', 'detailed', 'compact'] },
        sidebarTogglePosition: { control: 'select', options: ['header', 'sidebar'] },
        mobileNavigation: { control: 'select', options: ['sheet', 'fullscreen'] },
        mobileSidebarTone: { control: 'select', options: [undefined, 'surface', 'muted', 'dark'] },
        sidebarTone: { control: 'select', options: ['surface', 'muted', 'dark'] },
        surface: { control: 'select', options: ['inset', 'flush'] },
        scroll: { control: 'select', options: ['content', 'page'] },
        headerSize: { control: 'select', options: ['sm', 'default', 'lg'] },
        padding: { control: 'select', options: ['none', 'sm', 'default', 'lg'] },
        sidebarWidth: { control: 'text' },
        railWidth: { control: 'text' },
        contentWidth: { control: 'text' },
        headerSearch: { control: 'boolean', table: { category: 'Example' } },
        appBar: { control: 'boolean', table: { category: 'Example' } },
    },
    /**
     * Render the dashboard page example.
     * @param args
     * @param param1
     * @returns
     */
    render: (args, { globals }) => ({
        components: { DashboardPageDemo },
        /**
         * Initialize dashboard page state and expose its bindings.
         * @returns
         */
        setup: () => ({ args, locale: globals.locale || 'en' }),
        template: '<DashboardPageDemo v-bind="args" :locale="locale" />',
    }),
} satisfies Meta;
describeLayoutControls('DashboardPage', meta.argTypes);
export default meta;
type Story = StoryObj;

export const Default: Story = {};
export const Detailed: Story = {
    args: { navigationVariant: 'detailed', sidebarTogglePosition: 'sidebar' },
};
export const Compact: Story = {
    args: {
        collapsed: true,
        navigationVariant: 'compact',
        collapsible: false,
        mobileNavigation: 'fullscreen',
        mobileSidebarTone: 'dark',
        sidebarTone: 'muted',
        surface: 'flush',
        headerSize: 'lg',
        headerSearch: false,
        appBar: true,
    },
};
export const CompactExpanded: Story = {
    args: { ...Compact.args, collapsed: false, collapsible: true },
};
export const DetailedFlush: Story = {
    args: { ...Detailed.args, surface: 'flush' },
};
export const DetailedNavigation: Story = {
    args: Detailed.args,
    /**
     * Verify collapsed groups, rail access and keyboard tooltips.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const navigation = within(
            canvas.getByRole('navigation', { name: /^Main navigation$|^Hauptnavigation$/ }),
        );
        const groupToggle = navigation.getByRole('button', {
            name: /^Team workspace$|^Team-Arbeitsbereich$/,
        });
        await userEvent.click(groupToggle);
        await expect(groupToggle).toHaveAttribute('aria-expanded', 'false');
        await expect(
            navigation.queryByRole('link', { name: /^Orders|^Aufträge/ }),
        ).not.toBeInTheDocument();
        const sidebarToggle = canvas.getByRole('button', {
            name: /^Collapse sidebar$|^Seitenleiste einklappen$/,
        });
        const bounds = sidebarToggle.getBoundingClientRect();
        await expect(
            sidebarToggle.contains(
                document.elementFromPoint(
                    bounds.x + bounds.width / 2,
                    bounds.y + bounds.height / 2,
                ),
            ),
        ).toBe(true);
        await userEvent.click(sidebarToggle);
        const orders = navigation.getByRole('link', { name: /^Orders|^Aufträge/ });
        orders.focus();
        await expect(await within(document.body).findByRole('tooltip')).toHaveTextContent(
            /Orders|Aufträge/,
        );
        await userEvent.click(orders);
        await expect(orders).toHaveAttribute('aria-current', 'page');
        await userEvent.click(
            canvas.getByRole('button', { name: /^Expand sidebar$|^Seitenleiste ausklappen$/ }),
        );
        const restoredToggle = navigation.getByRole('button', {
            name: /^Team workspace$|^Team-Arbeitsbereich$/,
        });
        await expect(restoredToggle).toHaveAttribute('aria-expanded', 'false');
        await userEvent.click(restoredToggle);
        await expect(navigation.getByRole('link', { name: /^Orders|^Aufträge/ })).toHaveAttribute(
            'aria-current',
            'page',
        );
        await userEvent.click(
            canvas.getByRole('button', { name: /^Collapse sidebar$|^Seitenleiste einklappen$/ }),
        );
        navigation.getByRole('link', { name: /^Orders|^Aufträge/ }).focus();
        await expect(await within(document.body).findByRole('tooltip')).toHaveTextContent(
            /Orders|Aufträge/,
        );
    },
};
export const LightSidebar: Story = { args: { sidebarTone: 'surface' } };
export const PageScroll: Story = { args: { scroll: 'page', extraContent: true } };
export const NoSidebar: Story = { args: { sidebar: false, contentWidth: '80rem' } };
export const Interaction: Story = {
    /**
     * Verify the dashboard page story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const root = canvasElement.querySelector('[data-slot="dashboard-page"]')!;
        await userEvent.click(
            canvas.getByRole('button', { name: /^Collapse sidebar$|^Seitenleiste einklappen$/ }),
        );
        await expect(root).toHaveAttribute('data-collapsed', 'true');
        await userEvent.click(
            canvas.getByRole('button', { name: /^Expand sidebar$|^Seitenleiste ausklappen$/ }),
        );
        await expect(root).toHaveAttribute('data-collapsed', 'false');
        const navigation = within(
            canvas.getByRole('navigation', { name: /^Main navigation$|^Hauptnavigation$/ }),
        );
        await userEvent.click(navigation.getByRole('link', { name: /^Orders|^Aufträge/ }));
        await expect(canvas.getByTestId('dashboard-selection')).toHaveTextContent(
            /Orders|Aufträge/,
        );
        await expect(navigation.getByRole('link', { name: /^Orders|^Aufträge/ })).toHaveAttribute(
            'aria-current',
            'page',
        );
    },
};
