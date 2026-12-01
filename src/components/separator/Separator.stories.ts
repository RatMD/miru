import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import { componentControls, controlNames } from '../../../.storybook/stories/component-controls';
import { componentDescription } from '../../../.storybook/stories/component-descriptions';
import { componentStory } from '../../../.storybook/stories/component-fixtures';
import { SeparatorDocs } from '../../../.storybook/stories/SeparatorDocs';
import { separatorApiCopy } from '../../../docs/shared/separator-documentation';
import { Separator } from './index';
const meta = {
    ...componentControls('Separator'),
    title: 'Components/Separator',
    component: Separator,
    parameters: {
        controls: { include: controlNames('Separator') },
        docs: {
            page: SeparatorDocs,
            description: { component: componentDescription('Separator') },
        },
    },
} satisfies Meta;
Object.assign(
    meta.argTypes,
    Object.fromEntries(
        Object.entries(meta.argTypes).map(([name, control]) => [
            name,
            {
                ...control,
                description: separatorApiCopy.Separator.props[name],
                table: { category: 'Separator props' },
            },
        ]),
    ),
);
export default meta;
export const Default: StoryObj = {
    render: componentStory(
        "<div :style=\"{height:args.orientation === 'vertical' ? '6rem' : '1rem'}\"><Separator v-bind=\"controlProps()\"/></div>",
        'Separator',
    ),
};
export const Vertical: StoryObj = {
    args: { orientation: 'vertical' },
    /**
     * Render the separator example.
     * @param args
     * @returns
     */
    render: (args) => ({
        components: { Separator },
        /**
         * Initialize separator state and expose its bindings.
         * @returns
         */
        setup: () => ({ args }),
        template:
            '<div class="flex h-8 items-center gap-4 text-sm"><span>Overview</span><Separator v-bind="args" :decorative="false" /><span>Activity</span><Separator v-bind="args" /><span>Settings</span></div>',
    }),
    /**
     * Verify the separator story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const separator = within(canvasElement).getByRole('separator');
        await expect(separator).toHaveAttribute('aria-orientation', 'vertical');
        await expect(separator.getBoundingClientRect().width).toBe(1);
        await expect(separator.getBoundingClientRect().height).toBeGreaterThan(20);
    },
};
