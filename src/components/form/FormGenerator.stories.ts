import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { FormGeneratorDocs } from '../../../.storybook/stories/FormGeneratorDocs';
import FormPreview from '../../../.storybook/stories/FormPreview.vue';
import FormSectionsDemo from '../../../.storybook/stories/FormSectionsDemo.vue';
import FormShowcase from '../../../.storybook/stories/FormShowcase.vue';
import {
    generatorSummary,
    formComponentDependencies,
} from '../../../docs/shared/form-components-documentation';
import { FormSectionRenderer } from './index';
const meta = {
    title: 'Forms/Generator',
    id: 'form-generator',
    component: FormSectionRenderer,
    parameters: {
        layout: 'padded',
        controls: { disable: true },
        docs: {
            page: FormGeneratorDocs,
            description: {
                component:
                    generatorSummary +
                    '\n\n' +
                    formComponentDependencies('FormSectionRenderer', true),
            },
        },
    },
} satisfies Meta;
export default meta;
export const AllFields: StoryObj = {
    /**
     * Render the form generator example.
     * @param _
     * @param param1
     * @returns
     */
    render: (_, { globals }) => ({
        components: { FormShowcase, FormPreview },
        /**
         * Initialize form generator state and expose its bindings.
         * @returns
         */
        setup: () => ({ locale: globals.locale || 'en' }),
        template: '<FormPreview><FormShowcase :locale="locale" generator /></FormPreview>',
    }),
};

/**
 * Create the default section configuration.
 * @param id
 * @returns
 */
const section = (id: string): StoryObj => ({
    /**
     * Render the form generator example.
     * @param _
     * @param param1
     * @returns
     */
    render: (_, { globals }) => ({
        components: { FormShowcase },
        /**
         * Initialize form generator state and expose its bindings.
         * @returns
         */
        setup: () => ({ locale: globals.locale || 'en', id }),
        template:
            '<div class="max-w-5xl rounded-xl border border-border bg-background p-6"><FormShowcase :locale="locale" generator :example-section="id" /></div>',
    }),
});
export const InputsAndSwitch = section('general');
export const Selection = section('selection');
export const TextAndEditors = section('content');
export const LocalizedFields = section('translations');
export const ResponsiveGrid = section('grid');
export const CustomInputs = section('special');
export const CalendarsAndRanges = section('dates');
export const FilesAndUploads = section('files');
export const RelationsAndRepeaters = section('relations');

export const SectionsAndSlots: StoryObj = {
    /**
     * Verify the form generator story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
        await expect(canvas.getByRole('textbox', { name: 'Project name' })).toHaveValue('');
        await userEvent.click(canvas.getByRole('tab', { name: 'Standalone preview' }));
        await waitFor(() => expect(canvas.getByText('Untitled project')).toBeVisible());
        await expect(canvasElement.querySelector('[data-slot="form-actions"]')).toBeNull();
        await userEvent.click(canvas.getByRole('tab', { name: 'Project' }));
        await expect(canvas.getByRole('textbox', { name: 'Project name' })).toHaveValue('');
    },
    /**
     * Render the form generator example.
     * @returns
     */
    render: () => ({
        components: { FormPreview, FormSectionsDemo },
        template: '<FormPreview><FormSectionsDemo /></FormPreview>',
    }),
};
export const NativeInputTypes = section('native');
