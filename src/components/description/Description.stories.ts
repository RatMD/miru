import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { componentControls, controlNames } from '../../../.storybook/stories/component-controls';
import { componentDescription } from '../../../.storybook/stories/component-descriptions';
import { componentStory } from '../../../.storybook/stories/component-fixtures';
import { OverlayDocs } from '../../../.storybook/stories/OverlayDocs';
import { describeOverlayControls } from '../../../docs/shared/overlay-documentation';
import { Description } from './index';
const meta = {
    ...componentControls('Description'),
    title: 'Overlays/Description',
    id: 'overlay-description',
    component: Description,
    parameters: {
        controls: { include: controlNames('Description') },
        docs: {
            page: OverlayDocs,
            description: { component: componentDescription('Description') },
        },
    },
} satisfies Meta;
describeOverlayControls('Description', meta.argTypes);
export default meta;
export const Default: StoryObj = {
    render: componentStory(
        '<div class="flex justify-center"><Description v-bind="controlProps()" v-model:open="open"><p>{{ labels.details }}</p></Description></div>',
        'Description',
    ),
};
export const CustomTrigger: StoryObj = {
    render: componentStory(
        '<Description v-bind="controlProps()" v-model:open="open"><template #trigger><Button variant="outline">{{ labels.more }}</Button></template><p>{{ labels.details }}</p></Description>',
        'Description',
    ),
};

export const EndAligned: StoryObj = { ...Default, args: { align: 'end' } };
export const CenterAligned: StoryObj = { ...Default, args: { align: 'center' } };
