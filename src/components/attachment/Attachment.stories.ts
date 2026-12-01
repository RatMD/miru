import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { AttachmentDocs } from '../../../.storybook/stories/AttachmentDocs';
import AttachmentExamples from '../../../.storybook/stories/AttachmentExamples.vue';
import AttachmentFormDemo from '../../../.storybook/stories/AttachmentFormDemo.vue';
import { componentDescription } from '../../../.storybook/stories/component-descriptions';
import { attachmentApiCopy } from '../../../docs/shared/attachment-documentation';
import { Attachment } from './index';
const boolean = { control: 'boolean' as const };

/**
 * Select the requested item and update the public value.
 * @param options
 * @returns
 */
const select = (options: readonly string[]) => ({
    control: 'select' as const,
    options,
});

const meta: Meta = {
    title: 'Components/Attachment',
    component: Attachment,
    parameters: {
        layout: 'padded',
        docs: {
            page: AttachmentDocs,
            description: { component: componentDescription('Attachment') },
        },
    },
    args: {
        orientation: 'horizontal',
        size: 'default',
        aspectRatio: 1,
        status: 'idle',
        progress: 64,
        primary: false,
        showType: true,
        showMime: false,
        showSize: true,
        sizeMetric: false,
        sizeDigits: 1,
        showStatus: true,
        showProgress: true,
        removable: false,
        editable: false,
        dragHandle: false,
        moveButtons: false,
        disabled: false,
    },
    argTypes: {
        orientation: select(['horizontal', 'vertical']),
        size: select(['sm', 'default', 'lg']),
        aspectRatio: { control: 'number' },
        maxWidth: { control: 'text' },
        maxPreviewHeight: { control: { type: 'number', min: 64, max: 640 } },
        status: select(['idle', 'uploading', 'processing', 'success', 'error']),
        progress: { control: { type: 'range', min: 0, max: 100 } },
        primary: boolean,
        showType: boolean,
        showMime: boolean,
        showSize: boolean,
        sizeMetric: boolean,
        sizeDigits: { control: { type: 'number', min: 0, max: 4 } },
        showStatus: boolean,
        showProgress: boolean,
        removable: boolean,
        editable: boolean,
        dragHandle: boolean,
        moveButtons: boolean,
        disabled: boolean,
        item: { table: { disable: true } },
        locales: { table: { disable: true } },
        activeLocale: { table: { disable: true } },
    },
    /**
     * Render the attachment example.
     * @param args
     * @param param1
     * @returns
     */
    render: (args, { globals }) => ({
        components: { AttachmentExamples },
        /**
         * Initialize attachment state and expose its bindings.
         * @returns
         */
        setup: () => ({ args, locale: globals.locale || 'en' }),
        template: '<AttachmentExamples :args="args" :locale="locale"/>',
    }),
};
// Keep the existing example controls while sharing the API descriptions.
for (const [name, control] of Object.entries(meta.argTypes ?? {})) {
    if (!control) {
        continue;
    }
    const description = attachmentApiCopy.Attachment.props[name];
    const preview: Record<string, string> = {
        status: 'The example upload state stored on item.status.',
        progress: 'The example upload progress stored on item.progress.',
    };
    Object.assign(control, {
        description: description ?? preview[name],
        table: { ...control.table, category: description ? 'Attachment props' : 'Example content' },
    });
}
for (const [name, description] of Object.entries(attachmentApiCopy.Attachment.props)) {
    meta.argTypes ??= {};
    const control = meta.argTypes[name] ?? {};
    meta.argTypes[name] = {
        ...control,
        description,
        ...(name === 'class' || name === 'listClass' ? { control: 'text' } : {}),
        table: { ...control.table, category: 'Attachment props' },
    };
}
export default meta;
export const Default: StoryObj = {};
export const Image: StoryObj = {
    args: {
        image: true,
        orientation: 'vertical',
        primary: true,
        removable: true,
        showMime: true,
    },
    parameters: { layout: 'padded' },
};
export const Compact: StoryObj = {
    args: { size: 'sm', showType: false, removable: true },
};
export const Large: StoryObj = { args: { size: 'lg', showMime: true } };
export const Types: StoryObj = {
    /**
     * Render the attachment example.
     * @param args
     * @param param1
     * @returns
     */
    render: (args, { globals }) => ({
        components: { AttachmentExamples },
        /**
         * Initialize attachment state and expose its bindings.
         * @returns
         */
        setup: () => ({ args, locale: globals.locale || 'en' }),
        template: '<AttachmentExamples mode="types" :args="args" :locale="locale"/>',
    }),
};
export const States: StoryObj = {
    /**
     * Render the attachment example.
     * @param args
     * @param param1
     * @returns
     */
    render: (args, { globals }) => ({
        components: { AttachmentExamples },
        /**
         * Initialize attachment state and expose its bindings.
         * @returns
         */
        setup: () => ({ args, locale: globals.locale || 'en' }),
        template: '<AttachmentExamples mode="states" :args="args" :locale="locale"/>',
    }),
};
export const Uploading: StoryObj = {
    args: { status: 'uploading', progress: 64 },
};
export const Processing: StoryObj = {
    args: { status: 'processing', progress: undefined },
};
export const Success: StoryObj = { args: { status: 'success' } };
export const Error: StoryObj = { args: { status: 'error', removable: true } };
export const LongMime: StoryObj = { args: { longMime: true, showMime: true } };
export const MetadataEditing: StoryObj = {
    args: { editable: true, removable: true },
};
export const MultilingualMetadata: StoryObj = {
    args: { editable: true, multilingual: true },
};
export const Disabled: StoryObj = {
    args: { editable: true, removable: true, disabled: true },
};
export const SimulatedUpload: StoryObj = {
    parameters: { controls: { disable: true } },
    /**
     * Render the attachment example.
     * @param _
     * @param param1
     * @returns
     */
    render: (_, { globals }) => ({
        components: { AttachmentExamples },
        /**
         * Initialize attachment state and expose its bindings.
         * @returns
         */
        setup: () => ({ locale: globals.locale || 'en' }),
        template: '<AttachmentExamples mode="upload" :args="{}" :locale="locale"/>',
    }),
    /**
     * Verify the attachment story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.click(
            canvas.getByRole('button', {
                name: /^(Simulate upload|Upload simulieren)$/,
            }),
        );
        await waitFor(() =>
            expect(canvasElement.querySelector('[data-slot="attachment"]')).toHaveAttribute(
                'data-status',
                'uploading',
            ),
        );
        await expect(canvas.getByRole('progressbar')).toBeVisible();
        await waitFor(
            () =>
                expect(canvasElement.querySelector('[data-slot="attachment"]')).toHaveAttribute(
                    'data-status',
                    'success',
                ),
            { timeout: 4000 },
        );
    },
};
export const WithForm: StoryObj = {
    parameters: {
        controls: { disable: true },
        docs: {
            description: {
                story: 'The fields slot binds real useForm/TanStack fields with Zod validation and independent EN/DE metadata. Validation is local; no request is sent.',
            },
        },
    },
    /**
     * Render the attachment example.
     * @param _
     * @param param1
     * @returns
     */
    render: (_, { globals }) => ({
        components: { AttachmentFormDemo },
        /**
         * Initialize attachment state and expose its bindings.
         * @returns
         */
        setup: () => ({ locale: globals.locale || 'en' }),
        template: '<AttachmentFormDemo :locale="locale"/>',
    }),
    /**
     * Verify the attachment story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const input = canvas.getByRole('textbox', { name: /^(Title|Titel)/ });
        await userEvent.clear(input);
        await userEvent.click(canvas.getByRole('button', { name: /^(Validate|Prüfen)$/ }));
        await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'));
        await userEvent.type(input, 'Project');
        await userEvent.click(canvas.getByRole('button', { name: /^(Validate|Prüfen)$/ }));
        await waitFor(() =>
            expect(canvas.getByTestId('attachment-form-result')).toHaveTextContent(
                /^(Valid|Gültig)/,
            ),
        );
    },
};
