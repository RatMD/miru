import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { componentControls, controlNames } from '../../../.storybook/stories/component-controls';
import { componentDescription } from '../../../.storybook/stories/component-descriptions';
import { InputGroupDocs } from '../../../.storybook/stories/InputGroupDocs';
import InputGroupExamples from '../../../.storybook/stories/InputGroupExamples.vue';
import { formComponentApiCopy } from '../../../docs/shared/form-components-documentation';
import { InputGroup } from './index';
const meta: Meta = {
    ...componentControls('InputGroup'),
    title: 'Forms/InputGroup',
    id: 'form-inputgroup',
    component: InputGroup,
    parameters: {
        controls: { include: controlNames('InputGroup') },
        layout: 'padded',
        docs: {
            page: InputGroupDocs,
            description: { component: componentDescription('InputGroup') },
        },
    },
    /**
     * Render the input group example.
     * @param args
     * @param param1
     * @returns
     */
    render: (args, { globals }) => ({
        components: { InputGroupExamples },
        /**
         * Initialize input group state and expose its bindings.
         * @returns
         */
        setup: () => ({ args, locale: globals.locale || 'en' }),
        template: '<InputGroupExamples :args="args" :locale="locale" />',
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
                    formComponentApiCopy.InputGroup.props[name] ??
                    exampleCopy[name] ??
                    control?.description,
                table: {
                    ...control?.table,
                    category: exampleCopy[name] ? 'Example content' : 'InputGroup props',
                },
            },
        ]),
    ),
);
export default meta;
export const Default: StoryObj = {
    /**
     * Verify the input group story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.click(canvas.getByRole('button'));
        await expect(canvas.getByRole('textbox')).toHaveValue('');
    },
};

/**
 * Create the default example configuration.
 * @param name
 * @returns
 */
const example = (name: string): StoryObj => ({
    /**
     * Render the input group example.
     * @param args
     * @param param1
     * @returns
     */
    render: (args, { globals }) => ({
        components: { InputGroupExamples },
        /**
         * Initialize input group state and expose its bindings.
         * @returns
         */
        setup: () => ({ args, name, locale: globals.locale || 'en' }),
        template: '<InputGroupExamples :args="args" :locale="locale" :example="name" />',
    }),
});
export const PrefixAndSuffix = example('prefix');

export const Connected: StoryObj = {
    ...example('connected'),
    parameters: {
        docs: {
            description: {
                story: 'A connected search field and button keep hover, focus and pressed feedback within their own area. Submit with Enter or the search button.',
            },
        },
    },
    /**
     * Verify independent keyboard focus states and search submission.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const input = canvas.getByRole('textbox');
        const button = canvas.getByRole('button');
        const field = input.closest('[data-slot="input-group"]')!;
        const group = field.parentElement!;
        const idleFieldShadow = getComputedStyle(field).boxShadow;
        const idleButtonShadow = getComputedStyle(button).boxShadow;

        await expect(group).toHaveAttribute('data-slot', 'input-group-connected');
        await expect(group).toHaveStyle({ borderWidth: '0px', boxShadow: 'none' });

        await userEvent.click(input);
        await userEvent.type(input, 'MIRU');
        await waitFor(() => {
            expect(getComputedStyle(field).boxShadow).not.toBe(idleFieldShadow);
            expect(getComputedStyle(button).boxShadow).toBe(idleButtonShadow);
        });

        await userEvent.tab();
        await expect(button).toHaveFocus();
        await waitFor(() => {
            expect(getComputedStyle(field).boxShadow).toBe(idleFieldShadow);
            expect(getComputedStyle(button).boxShadow).not.toBe(idleButtonShadow);
        });
        await expect(group).toHaveStyle({ borderWidth: '0px', boxShadow: 'none' });

        await userEvent.keyboard('{Enter}');
        await expect(canvas.getByRole('status')).toHaveTextContent('MIRU');
        await userEvent.click(input);
        await userEvent.clear(input);
        await userEvent.type(input, 'SKU-123{Enter}');
        await expect(canvas.getByRole('status')).toHaveTextContent('SKU-123');
    },
};
export const ConnectedSizes = example('connected-sizes');
export const ConnectedDisabled: StoryObj = {
    ...example('connected-disabled'),
    /**
     * Verify that both connected controls are disabled and cannot submit.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(canvas.getByRole('textbox')).toBeDisabled();
        await expect(canvas.getByRole('button')).toBeDisabled();
        await userEvent.click(canvas.getByRole('button'));
        await expect(canvas.getByRole('status')).toBeEmptyDOMElement();
    },
};
export const PasswordVisibility: StoryObj = {
    ...example('password'),
    /**
     * Verify the input group story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const input = canvasElement.querySelector('input')!;
        await expect(input).toHaveAttribute('type', 'password');
        await userEvent.click(canvas.getByRole('button'));
        await expect(input).toHaveAttribute('type', 'text');
        await expect(input).toHaveValue('MIRU');
    },
};
export const TextareaToolbar: StoryObj = {
    ...example('textarea'),
    /**
     * Verify the input group story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const send = canvas.getByRole('button');
        await expect(send).toBeDisabled();
        await userEvent.type(canvas.getByRole('textbox'), 'Hello MIRU');
        await userEvent.click(send);
        await expect(canvas.getByRole('status')).toHaveTextContent('✓');
    },
};
export const Sizes = example('sizes');
export const Disabled = example('disabled');
export const Invalid: StoryObj = {
    /**
     * Render the input group example.
     * @param args
     * @param param1
     * @returns
     */
    render: (args, { globals }) => ({
        components: { InputGroupExamples },
        /**
         * Initialize input group state and expose its bindings.
         * @returns
         */
        setup: () => ({ args, locale: globals.locale || 'en' }),
        template: '<InputGroupExamples :args="args" :locale="locale" invalid />',
    }),
};
