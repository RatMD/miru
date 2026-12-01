import type { StoryObj } from '@storybook/vue3-vite';
import UploadProcessingDemo from './UploadProcessingDemo.vue';

/** UploadZone example, intentionally indexed under its parent component. */
export const imageProcessingStory: StoryObj = {
    parameters: {
        controls: { disable: true },
        docs: {
            description: {
                story: 'Optional transformFiles hook: convert images to JPEG with a 1920px bound. Toggle failure to verify feedback and retry. This is an UploadZone usage example, not a separate component.',
            },
        },
    },
    /**
     * Render the upload processing example.
     * @param _args
     * @param param1
     * @returns
     */
    render: (_args, { globals }) => ({
        components: { UploadProcessingDemo },
        /**
         * Initialize upload processing state and expose its bindings.
         * @returns
         */
        setup: () => ({ locale: globals.locale === 'de' ? 'de-DE' : 'en-US' }),
        template: '<UploadProcessingDemo :locale="locale" />',
    }),
};
