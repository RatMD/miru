import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import SortableImageGalleryDemo from '../../../.storybook/stories/SortableImageGalleryDemo.vue';
import { componentSummary } from '../../../docs/shared/component-documentation';
import { SortableImageGallery } from './index';

const meta = {
    title: 'Utilities/SortableImageGallery',
    component: SortableImageGallery,
    parameters: {
        layout: 'padded',
        docs: { description: { component: componentSummary('SortableImageGallery') } },
    },
    args: {
        modelValue: [],
        sortable: true,
        moveButtons: true,
        removable: true,
        showPrimary: true,
        disabled: false,
    },
    argTypes: {
        modelValue: { control: false },
        sortable: { control: 'boolean' },
        moveButtons: { control: 'boolean' },
        removable: { control: 'boolean' },
        showPrimary: { control: 'boolean' },
        disabled: { control: 'boolean' },
    },
    /**
     * Render the sortable image gallery example.
     * @param args
     * @returns
     */
    render: (args) => ({
        components: { SortableImageGalleryDemo },
        /**
         * Initialize sortable image gallery state and expose its bindings.
         * @returns
         */
        setup: () => ({ args }),
        template: '<SortableImageGalleryDemo :args="args" />',
    }),
} satisfies Meta<typeof SortableImageGallery>;
export default meta;
export const Default: StoryObj<typeof meta> = {
    /**
     * Verify the sortable image gallery story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const next = canvasElement.querySelector<HTMLElement>(
            '[data-id="cover"] [data-slot="attachment-move-next"]',
        )!;
        await userEvent.click(next);
        await waitFor(() =>
            expect(
                canvasElement.querySelector('output[aria-label="Image order"]'),
            ).toHaveTextContent('detail, cover, workspace'),
        );
    },
};
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true } };
