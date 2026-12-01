import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import AttachmentDropzoneDemo from '../../../.storybook/stories/AttachmentDropzoneDemo.vue';
import { componentDescription } from '../../../.storybook/stories/component-descriptions';
import EditorExamples from '../../../.storybook/stories/EditorExamples.vue';
import { formStory } from '../../../.storybook/stories/form-fixtures';
import { FormFieldDocs } from '../../../.storybook/stories/FormFieldDocs';
import { imageProcessingStory } from '../../../.storybook/stories/upload-processing';
import { describeFormFieldControls } from '../../../docs/shared/form-fields-api-copy';
import { Button } from '../button';
import { UploadZone } from './index';

const meta: Meta = {
    title: 'FormFields/UploadZone',
    parameters: {
        docs: {
            page: FormFieldDocs,
            description: { component: componentDescription('UploadZone') },
        },
    },
    component: UploadZone,
    args: { disabled: false },
    argTypes: {
        dropTarget: { control: 'select', options: [undefined, 'window'] },
        overlay: { control: 'boolean' },
        disabledReason: { control: 'text' },
        rejectDirectories: { control: 'boolean' },
        validateFiles: { control: 'boolean' },
        gallery: { control: 'boolean' },
        sortable: { control: 'boolean' },
        showPrimary: { control: 'boolean' },
        maxFiles: { control: 'number' },
        multiple: { control: 'boolean' },
        busy: { control: 'boolean' },
        disabled: { control: 'boolean' },
    },
    render: formStory(
        '<UploadZone v-bind="args" :title="labels.upload" :description="labels.uploadDescription" accept=".png,.jpg,.jpeg" :max-size-mi-b="1" @files="files = $event" /><output data-testid="value">{{ files.map(file => file.name).join(", ") }}</output>',
    ),
};
meta.parameters = { ...meta.parameters, controls: { include: Object.keys(meta.argTypes ?? {}) } };
describeFormFieldControls('UploadZone', meta.argTypes);
export default meta;
export const ImageGallery: StoryObj = {
    args: { gallery: true, sortable: true, showPrimary: true, maxFiles: 12 },
    parameters: {
        layout: 'padded',
        docs: {
            description: {
                story: 'Opt-in image gallery: local previews, primary image, removal, drag-and-drop and keyboard/button ordering. Dependencies: SortableImageGallery and SortableJS (lazy-loaded). v-model contains ordered UploadImage entries; files emits only newly accepted Files. The host owns actual uploads, persistence and server validation. Existing remote entries can be mixed with local File entries. Locally created object URLs are revoked on removal/unmount; host URLs stay host-owned.',
            },
        },
    },
    /**
     * Render the upload zone example.
     * @param args
     * @returns
     */
    render: (args) => ({
        components: { EditorExamples },
        /**
         * Initialize upload zone state and expose its bindings.
         * @returns
         */
        setup: () => ({ args }),
        template: '<EditorExamples kind="gallery" :args="args"/>',
    }),
};
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
export const Small: StoryObj = { args: { size: 'sm' } };
export const Large: StoryObj = { args: { size: 'lg' } };

export const Multiple: StoryObj = { args: { multiple: true } };
export const ImageDimensions: StoryObj = {
    args: { minDimensions: { width: 64, height: 64 }, maxDimensions: { width: 256, height: 256 } },
};

export const AttachmentMetadata: StoryObj = {
    parameters: { controls: { disable: true } },
    /**
     * Render the upload zone example.
     * @param _
     * @param param1
     * @returns
     */
    render: (_, { globals }) => ({
        components: { AttachmentDropzoneDemo },
        /**
         * Initialize upload zone state and expose its bindings.
         * @returns
         */
        setup: () => ({ locale: globals.locale || 'en' }),
        template: '<AttachmentDropzoneDemo :locale="locale"/>',
    }),
};

export const ImageProcessing: StoryObj = imageProcessingStory;

export const PageWideDrop: StoryObj = {
    args: {
        dropTarget: 'window',
        overlay: true,
        multiple: true,
        disabledReason: 'This folder is read-only.',
    },
    /**
     * Render a global drop surface with an external file-picker action.
     * @param args
     * @returns
     */
    render: (args) => ({
        components: { UploadZone, Button },
        /**
         * Create the picker reference and retain accepted file names.
         * @returns
         */
        setup() {
            return {
                args,
                zone: ref<InstanceType<typeof UploadZone> | null>(null),
                files: ref<File[]>([]),
                rejection: ref(''),
            };
        },
        template:
            '<div class="space-y-4"><Button @click="zone?.pick()">Choose files</Button><p>Drop files anywhere on this page.</p><UploadZone ref="zone" v-bind="args" title="Drop files" @files="files = $event" @rejected="rejection = $event" /><output>{{ files.map(file => file.name).join(", ") }}</output><p role="status">{{ rejection }}</p></div>',
    }),
};
