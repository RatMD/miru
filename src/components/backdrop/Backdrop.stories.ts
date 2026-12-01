import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, within } from 'storybook/test';
import BackdropDemo from '../../../.storybook/stories/BackdropDemo.vue';
import { ComponentDocs } from '../../../.storybook/stories/ComponentDocs';
import {
    utilitySummaries,
    utilityDependencyMarkdown,
    describeUtilityControls,
} from '../../../docs/shared/utilities-documentation';
import { Backdrop } from './index';
const meta = {
    title: 'Utilities/Backdrop',
    component: Backdrop,
    parameters: {
        docs: {
            page: ComponentDocs,
            description: {
                component:
                    utilitySummaries.Backdrop +
                    '\n\n' +
                    utilityDependencyMarkdown('Backdrop', true),
            },
        },
    },
    args: { blur: false, faded: false, color: 'rgb(0 0 0 / 0.2)' },
    argTypes: {
        blur: { control: 'select', options: [false, true, 'sm', 'default', 'lg', 'xl'] },
        faded: { control: 'boolean' },
        color: { control: 'color' },
    },
    /**
     * Render the backdrop example.
     * @param args
     * @returns
     */
    render: (args) => ({
        components: { BackdropDemo },
        /**
         * Initialize backdrop state and expose its bindings.
         * @returns
         */
        setup: () => ({ args }),
        template: '<BackdropDemo :args="args" />',
    }),
} satisfies Meta;
describeUtilityControls('Backdrop', meta.argTypes ?? {}, meta);
export default meta;
export const Default: StoryObj = {};
export const Blur: StoryObj = { args: { blur: 'lg' } };
export const FadedBlur: StoryObj = { args: { blur: 'xl', faded: true } };
export const Popover: StoryObj = {
    args: { blur: 'lg', faded: true, color: 'rgb(0 0 0 / 0.1)' },
    /**
     * Render the backdrop example.
     * @param args
     * @returns
     */
    render: (args) => ({
        components: { BackdropDemo },
        /**
         * Initialize backdrop state and expose its bindings.
         * @returns
         */
        setup: () => ({ args }),
        template: '<BackdropDemo :args="args" mode="popover" />',
    }),
    /**
     * Verify the backdrop story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.click(canvas.getByRole('button', { name: 'Profile menu' }));
        const backdrop = canvasElement.querySelector<HTMLElement>('[data-slot="backdrop"]')!;
        await expect(getComputedStyle(backdrop).backdropFilter).toContain('blur');
        await expect(getComputedStyle(backdrop).maskImage).toContain('radial-gradient');
        await userEvent.click(backdrop);
        await expect(canvas.getByRole('button', { name: 'Profile menu' })).toHaveAttribute(
            'data-state',
            'closed',
        );
    },
};
