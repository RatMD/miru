import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { componentDescription } from '../../../.storybook/stories/component-descriptions';
import CompositionDemo from '../../../.storybook/stories/CompositionDemo.vue';
import { OverlayDocs } from '../../../.storybook/stories/OverlayDocs';
import { describeOverlayControls } from '../../../docs/shared/overlay-documentation';
import { Command } from './index';
const meta = {
    title: 'Overlays/Command',
    id: 'overlay-command',
    component: Command,
    parameters: {
        layout: 'padded',
        controls: {
            include: ['dialog', 'narrow', 'disabled', 'loading', 'empty'],
        },
        docs: { page: OverlayDocs, description: { component: componentDescription('Command') } },
    },
    args: {
        dialog: true,
        narrow: false,
        disabled: false,
        loading: false,
        empty: false,
    },
    argTypes: {
        dialog: { control: 'boolean' },
        narrow: { control: 'boolean' },
        disabled: { control: 'boolean' },
        loading: { control: 'boolean' },
        empty: { control: 'boolean' },
    },
    /**
     * Render the command example.
     * @param args
     * @param param1
     * @returns
     */
    render: (args, { globals }) => ({
        components: { CompositionDemo },
        /**
         * Initialize command state and expose its bindings.
         * @returns
         */
        setup: () => ({ args, locale: globals.locale || 'en' }),
        template: '<CompositionDemo mode="command" :args="args" :locale="locale"/>',
    }),
} satisfies Meta;
describeOverlayControls('Command', meta.argTypes);
export default meta;
export const Default: StoryObj = {};
export const Dialog: StoryObj = { args: { dialog: true } };
export const Inline: StoryObj = { args: { dialog: false } };
export const FilterOverflow: StoryObj = {
    args: { narrow: true, dialog: false },
};
export const Loading: StoryObj = { args: { loading: true } };
export const Empty: StoryObj = { args: { empty: true } };
export const Disabled: StoryObj = { args: { disabled: true } };
