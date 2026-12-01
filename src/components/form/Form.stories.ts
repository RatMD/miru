import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { provide } from 'vue';
import { componentControls, controlNames } from '../../../.storybook/stories/component-controls';
import { componentDescription } from '../../../.storybook/stories/component-descriptions';
import FormAdapterDemo from '../../../.storybook/stories/FormAdapterDemo.vue';
import { FormDocs } from '../../../.storybook/stories/FormDocs';
import FormPreview from '../../../.storybook/stories/FormPreview.vue';
import FormShowcase from '../../../.storybook/stories/FormShowcase.vue';
import { formComponentApiCopy } from '../../../docs/shared/form-components-documentation';
import { miruOptionsKey } from '../../miru';
import { Form } from './index';
const meta: Meta = {
    ...componentControls('Form'),
    title: 'Forms/Form',
    id: 'form-form',
    component: Form,
    parameters: {
        controls: { include: controlNames('Form') },
        layout: 'padded',
        docs: { page: FormDocs, description: { component: componentDescription('Form') } },
    },
    decorators: [
        (story) => ({
            components: { story, FormPreview },
            template: '<FormPreview><story /></FormPreview>',
        }),
    ],
    /**
     * Render the form example.
     * @param args
     * @param param1
     * @returns
     */
    render: (args, { globals }) => ({
        components: { FormShowcase },
        /**
         * Initialize form state and expose its bindings.
         * @returns
         */
        setup: () => ({ args, locale: globals.locale || 'en' }),
        template: '<FormShowcase v-bind="args" :locale="locale"/>',
    }),
};
const exampleCopy: Record<string, string> = {};
Object.assign(
    meta.argTypes ?? {},
    Object.fromEntries(
        Object.entries(meta.argTypes ?? {}).map(([name, control]) => [
            name,
            {
                ...control,
                description:
                    formComponentApiCopy.Form.props[name] ??
                    exampleCopy[name] ??
                    control?.description,
                table: {
                    ...control?.table,
                    category: exampleCopy[name] ? 'Example content' : 'Form props',
                },
            },
        ]),
    ),
);
export default meta;
export const Default: StoryObj = {
    /**
     * Verify the form story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const tabs = canvas.getByRole('tablist');
        await waitFor(() => expect(tabs).toHaveAttribute('aria-orientation', 'vertical'));
        await expect(canvasElement.querySelector('[data-slot="tabs"]')).toHaveAttribute(
            'data-appearance',
            'buttons',
        );
        await expect(canvasElement.querySelector('[data-slot="form-actions"]')).toBeVisible();
        await userEvent.click(canvas.getByRole('button', { name: 'Mobile' }));
        await waitFor(() => expect(tabs).toHaveAttribute('aria-orientation', 'horizontal'));
        await expect(
            canvasElement.querySelector('[data-slot="form-mobile-actions"]'),
        ).toBeVisible();
        await userEvent.click(canvas.getByRole('button', { name: 'Desktop' }));
        await waitFor(() => expect(tabs).toHaveAttribute('aria-orientation', 'vertical'));
    },
};

export const AdapterValidation: StoryObj = {
    parameters: { controls: { disable: true } },
    /**
     * Render the form example.
     * @returns
     */
    render: () => ({
        components: { FormAdapterDemo },
        /**
         * Initialize form state and expose its bindings.
         */
        setup() {
            provide(miruOptionsKey, {
                formAdapter: {
                    /**
                     * Submit the current payload through the configured adapter.
                     * @param param0
                     * @returns
                     */
                    async submit({ values }) {
                        return values.name === 'Rejected'
                            ? {
                                  status: 'error',
                                  source: 'server',
                                  errors: { name: ['That name is already used.'] },
                              }
                            : { status: 'success', result: values };
                    },
                },
            });
        },
        template: '<FormAdapterDemo />',
    }),
    /**
     * Verify the form story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const save = canvas.getByRole('button', { name: 'Save' });
        const input = canvas.getByLabelText('Name');
        await userEvent.click(save);
        await expect(await canvas.findByRole('alert')).toHaveTextContent('Enter a name.');
        await userEvent.type(input, 'Rejected');
        await userEvent.click(save);
        await expect(await canvas.findByRole('alert')).toHaveTextContent(
            'That name is already used.',
        );
        await userEvent.clear(input);
        await userEvent.type(input, 'Grace');
        await userEvent.click(save);
        await expect(await canvas.findByRole('status')).toHaveTextContent('Saved Grace');
        await expect(canvas.queryByRole('alert')).not.toBeInTheDocument();
    },
};

export const WithSectionErrors: StoryObj = {
    /**
     * Verify the form story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const body = within(canvasElement.ownerDocument.body);
        await waitFor(() =>
            expect(canvasElement.querySelectorAll('[data-slot="form-error-badge"]')).toHaveLength(
                2,
            ),
        );
        const badge = canvasElement.querySelector<HTMLElement>('[data-slot="form-error-badge"]')!;
        await expect(badge.closest('[data-slot="tabs-action"]')).not.toBeNull();
        await expect(badge.closest('[role="tab"]')).toBeNull();
        await expect(
            canvasElement.querySelector('[role="tabpanel"] [data-slot="form-error-badge"]'),
        ).toBeNull();
        await userEvent.click(badge);
        await expect(await body.findByRole('dialog')).toHaveTextContent('email');
        await userEvent.keyboard('{Escape}');
    },
    /**
     * Render the form example.
     * @param args
     * @param param1
     * @returns
     */
    render: (args, { globals }) => ({
        components: { FormShowcase },
        /**
         * Initialize form state and expose its bindings.
         * @returns
         */
        setup: () => ({ args, locale: globals.locale || 'en' }),
        template: '<FormShowcase v-bind="args" :locale="locale" with-errors/>',
    }),
};
