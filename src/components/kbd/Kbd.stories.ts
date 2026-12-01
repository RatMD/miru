import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { IconCommand, IconArrowUp, IconCornerDownLeft } from '@tabler/icons-vue';
import { componentDescription } from '../../../.storybook/stories/component-descriptions';
import { KbdDocs } from '../../../.storybook/stories/KbdDocs';
import { kbdApiCopy } from '../../../docs/shared/kbd-documentation';
import { Kbd, KbdGroup } from './index';

const meta = {
    title: 'Components/Kbd',
    component: Kbd,
    parameters: {
        docs: {
            page: KbdDocs,
            description: {
                component: componentDescription('Kbd'),
            },
        },
    },
    args: { size: 'default', class: '' },
    argTypes: {
        class: { control: 'text' },
        size: { control: 'select', options: ['sm', 'default', 'lg'] },
    },
    /**
     * Render the kbd example.
     * @param args
     * @returns
     */
    render: (args) => ({
        components: { Kbd },
        /**
         * Initialize kbd state and expose its bindings.
         * @returns
         */
        setup: () => ({ args }),
        template: '<Kbd v-bind="args">Esc</Kbd>',
    }),
} satisfies Meta;
Object.assign(
    meta.argTypes,
    Object.fromEntries(
        Object.entries(meta.argTypes).map(([name, control]) => [
            name,
            {
                ...control,
                description: kbdApiCopy.Kbd.props[name],
                table: { category: 'Kbd props' },
            },
        ]),
    ),
);
export default meta;
export const Default: StoryObj = {};
export const Shortcuts: StoryObj = {
    /**
     * Render the kbd example.
     * @returns
     */
    render: () => ({
        components: { Kbd, KbdGroup },
        template:
            '<div class="grid gap-5"><p class="flex items-center gap-3">Search <KbdGroup><Kbd>Ctrl</Kbd><span>+</span><Kbd>K</Kbd></KbdGroup></p><p class="flex items-center gap-3">Save <KbdGroup><Kbd>Ctrl</Kbd><span>+</span><Kbd>Shift</Kbd><span>+</span><Kbd>S</Kbd></KbdGroup></p></div>',
    }),
};
export const Icons: StoryObj = {
    /**
     * Render the kbd example.
     * @returns
     */
    render: () => ({
        components: { Kbd, KbdGroup, IconCommand, IconArrowUp, IconCornerDownLeft },
        template:
            '<KbdGroup aria-label="Command Shift Enter"><Kbd><IconCommand aria-hidden="true" /></Kbd><Kbd><IconArrowUp aria-hidden="true" /></Kbd><Kbd><IconCornerDownLeft aria-hidden="true" /></Kbd></KbdGroup>',
    }),
};
export const Sizes: StoryObj = {
    /**
     * Render the kbd example.
     * @returns
     */
    render: () => ({
        components: { Kbd },
        template:
            '<div class="flex items-center gap-4"><Kbd size="sm">Esc</Kbd><Kbd>Esc</Kbd><Kbd size="lg">Esc</Kbd></div>',
    }),
};
