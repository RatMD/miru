import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ComponentDocs } from '../../../.storybook/stories/ComponentDocs';
import FormLayoutDemo from '../../../.storybook/stories/FormLayoutDemo.vue';
import {
    layoutSummaries,
    layoutDependencyMarkdown,
    describeLayoutControls,
    layoutApiCopy,
} from '../../../docs/shared/layout-documentation';
import { FormLayout } from './index';

const meta = {
    title: 'Forms/FormLayout',
    id: 'layout-formpage',
    component: FormLayout,
    parameters: {
        controls: { include: Object.keys(layoutApiCopy.FormLayout.props ?? {}) },
        layout: 'fullscreen',
        docs: {
            page: ComponentDocs,
            description: {
                component:
                    layoutSummaries.FormLayout +
                    '\n\n' +
                    layoutDependencyMarkdown('FormLayout', true),
            },
        },
    },
    args: { loading: false },
    argTypes: {
        loading: { control: 'boolean' },
        tabs: { control: false },
        additionalActions: { control: false },
        modelValue: { control: false },
    },
    /**
     * Render the form layout example.
     * @param args
     * @param param1
     * @returns
     */
    render: (args, { globals, parameters }) => ({
        components: { FormLayoutDemo },
        /**
         * Initialize form layout state and expose its bindings.
         * @returns
         */
        setup: () => ({
            args,
            locale: globals.locale || 'en',
            preset: parameters.layoutDemo ?? {},
        }),
        template:
            '<div class="p-6"><FormLayoutDemo v-bind="preset" :loading="args.loading" :locale="locale" /></div>',
    }),
} satisfies Meta<typeof FormLayout>;
describeLayoutControls('FormLayout', meta.argTypes);
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Desktop: Story = { parameters: { layoutDemo: { device: 'desktop' } } };
export const Tablet: Story = { parameters: { layoutDemo: { device: 'tablet' } } };
export const Smartphone: Story = {
    parameters: { layoutDemo: { device: 'mobile' } },
    /**
     * Verify the form layout story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const dock = canvasElement.querySelector(
            '[data-slot="form-mobile-actions"]',
        ) as HTMLElement;
        await waitFor(() => expect(dock).toBeVisible());
        const buttons = within(dock).getAllByRole('button');
        await expect(buttons).toHaveLength(3);
        await userEvent.click(buttons[0]!);
        const body = within(canvasElement.ownerDocument.body);
        const dialog = await body.findByRole('dialog');
        await userEvent.click(within(dialog).getByRole('button', { name: /Preview|Vorschau/ }));
        await waitFor(() => expect(dialog).not.toBeVisible());
        await expect(canvas.getByRole('status')).toHaveTextContent('preview');
        const name = canvas.getByRole('textbox', { name: /^Name$/ });
        await userEvent.clear(name);
        await userEvent.type(name, 'Preserved value');
        await userEvent.click(canvas.getByRole('tab', { name: /Contact|Kontakt/ }));
        await userEvent.click(canvas.getByRole('tab', { name: /General|Allgemein/ }));
        await expect(name).toHaveValue('Preserved value');
        await userEvent.click(buttons[2]!);
        await expect(canvas.getByRole('status')).toHaveTextContent(/saved|gespeichert/);
    },
};
export const WithoutAdditionalActions: Story = {
    parameters: { layoutDemo: { device: 'mobile', additionalActions: false } },
    /**
     * Verify the form layout story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const dock = canvasElement.querySelector(
            '[data-slot="form-mobile-actions"]',
        ) as HTMLElement;
        await waitFor(() => expect(within(dock).getAllByRole('button')).toHaveLength(2));
    },
};
export const WithAppBar: Story = {
    parameters: { layoutDemo: { device: 'mobile', appBar: true } },
    /**
     * Verify the form layout story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const dock = canvasElement.querySelector('[data-slot="form-page-dock"]') as HTMLElement;
        const actions = dock.querySelector('[data-slot="form-mobile-actions"]') as HTMLElement;
        const bar = dock.querySelector('[data-slot="app-bar"]') as HTMLElement;
        await waitFor(() => expect(bar).toBeVisible());
        await expect(bar).toHaveAttribute('data-orientation', 'horizontal');
        await expect(bar.classList.contains('ui-app-bar-fixed')).toBe(false);
        await expect(actions.getBoundingClientRect().bottom).toBeLessThanOrEqual(
            bar.getBoundingClientRect().top,
        );
    },
};
export const Hexagon: Story = {
    parameters: { layoutDemo: { device: 'mobile', appBar: true, hexagon: true } },
};
export const Loading: Story = {
    args: { loading: true },
    parameters: { layoutDemo: { device: 'mobile' } },
    /**
     * Verify the form layout story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const dock = canvasElement.querySelector(
            '[data-slot="form-mobile-actions"]',
        ) as HTMLElement;
        for (const button of within(dock).getAllByRole('button')) {
            await expect(button).toBeDisabled();
        }
    },
};
export const StandaloneSection: Story = {
    parameters: { layoutDemo: { device: 'tablet', standalone: true, appBar: true } },
    /**
     * Verify the form layout story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        await userEvent.click(
            within(canvasElement).getByRole('tab', {
                name: /Standalone content|Eigenständiger Inhalt/,
            }),
        );
        await waitFor(() =>
            expect(canvasElement.querySelector('[data-slot="form-mobile-actions"]')).toBeNull(),
        );
        await expect(canvasElement.querySelector('[data-slot="app-bar"]')).toBeVisible();
    },
};
