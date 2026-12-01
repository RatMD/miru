import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ComponentDocs } from '../../../.storybook/stories/ComponentDocs';
import CompositionDemo from '../../../.storybook/stories/CompositionDemo.vue';
import {
    utilitySummaries,
    utilityDependencyMarkdown,
    describeUtilityControls,
} from '../../../docs/shared/utilities-documentation';
import { AspectRatio } from './index';
const meta = {
    title: 'Utilities/AspectRatio',
    component: AspectRatio,
    parameters: {
        layout: 'padded',
        controls: { include: ['preset', 'ratio', 'gallery'] },
        docs: {
            page: ComponentDocs,
            description: {
                component:
                    utilitySummaries.AspectRatio +
                    '\n\n' +
                    utilityDependencyMarkdown('AspectRatio', true),
            },
        },
    },
    args: { preset: 'square', gallery: false },
    argTypes: {
        preset: {
            control: 'select',
            options: ['square', 'video', 'photo', 'portrait', 'cinema'],
        },
        ratio: {
            control: 'text',
            description:
                'A positive number or width/height expression, e.g. 16x9, 4:3 or 4/3. Overrides preset.',
        },
        gallery: { control: 'boolean' },
    },
    /**
     * Render the aspect ratio example.
     * @param args
     * @param param1
     * @returns
     */
    render: (args, { globals }) => ({
        components: { CompositionDemo },
        /**
         * Initialize aspect ratio state and expose its bindings.
         * @returns
         */
        setup: () => ({ args, locale: globals.locale || 'en' }),
        template: '<CompositionDemo mode="aspect" :args="args" :locale="locale"/>',
    }),
} satisfies Meta;
describeUtilityControls('AspectRatio', meta.argTypes ?? {}, meta);
export default meta;
export const Default: StoryObj = { args: { ratio: '16x9' } };
export const Presets: StoryObj = { args: { gallery: true } };
export const Video: StoryObj = { args: { preset: 'video' } };
export const Custom: StoryObj = { args: { ratio: '4x3' } };
export const Numeric: StoryObj = { args: { ratio: 2.5 } };
