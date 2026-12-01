import type { EditorFrameExtension } from './types';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { IconLetterCaseUpper, IconBrackets } from '@tabler/icons-vue';
import { expect, userEvent, within } from 'storybook/test';
import { ref } from 'vue';
import { ComponentDocs } from '../../../.storybook/stories/ComponentDocs';
import {
    utilitySummaries,
    utilityDependencyMarkdown,
    describeUtilityControls,
} from '../../../docs/shared/utilities-documentation';
import { EditorFrame } from './index';

const meta = {
    title: 'Utilities/EditorFrame',
    component: EditorFrame,
    parameters: {
        layout: 'padded',
        docs: {
            page: ComponentDocs,
            description: {
                component:
                    utilitySummaries.EditorFrame +
                    '\n\n' +
                    utilityDependencyMarkdown('EditorFrame', true),
            },
        },
    },
    args: { label: 'Text editor', counter: true, disabled: false, readonly: false, rows: 8 },
    argTypes: {
        disabled: { control: 'boolean' },
        readonly: { control: 'boolean' },
        counter: { control: 'boolean' },
    },
    /**
     * Render the editor frame example.
     * @param args
     * @returns
     */
    render: (args) => ({
        components: { EditorFrame },
        /**
         * Initialize editor frame state and expose its bindings.
         * @returns
         */
        setup() {
            const extensions: EditorFrameExtension[] = [
                {
                    id: 'example',
                    commands: [
                        {
                            id: 'uppercase',
                            label: 'Uppercase',
                            icon: IconLetterCaseUpper,
                            /**
                             * Run the requested operation with its current configuration.
                             * @param api
                             * @returns
                             */
                            run: (api) => api.setValue(api.value.toUpperCase()),
                        },
                        {
                            id: 'brackets',
                            label: 'Wrap selection',
                            icon: IconBrackets,
                            /**
                             * Run the requested operation with its current configuration.
                             * @param api
                             * @returns
                             */
                            run: (api) =>
                                api.replaceSelection(
                                    '[' +
                                        api.value.slice(
                                            api.getSelection().start,
                                            api.getSelection().end,
                                        ) +
                                        ']',
                                ),
                        },
                    ],
                },
            ];
            return { args, value: ref('Hello Miru'), extensions };
        },
        template:
            '<div class="mx-auto max-w-3xl"><EditorFrame v-bind="args" v-model="value" :extensions="extensions" /><output data-testid="value">{{ value }}</output></div>',
    }),
} satisfies Meta;
describeUtilityControls('EditorFrame', meta.argTypes ?? {}, meta);
export default meta;
export const Default: StoryObj = {};
export const Readonly: StoryObj = { args: { readonly: true } };
export const Disabled: StoryObj = { args: { disabled: true } };
export const Commands: StoryObj = {
    /**
     * Verify the editor frame story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.click(canvas.getByRole('button', { name: 'Uppercase' }));
        const input = canvas.getByRole('textbox');
        await expect(input).toHaveValue('HELLO MIRU');
        (input as HTMLTextAreaElement).setSelectionRange(0, 5);
        await userEvent.click(canvas.getByRole('button', { name: 'Wrap selection' }));
        await expect(input).toHaveValue('[HELLO] MIRU');
        await expect(input).toHaveFocus();
    },
};
