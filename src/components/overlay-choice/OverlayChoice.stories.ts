import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { componentControls, controlNames } from '../../../.storybook/stories/component-controls';
import { componentDescription } from '../../../.storybook/stories/component-descriptions';
import { componentStory } from '../../../.storybook/stories/component-fixtures';
import { OverlayDocs } from '../../../.storybook/stories/OverlayDocs';
import { describeOverlayControls } from '../../../docs/shared/overlay-documentation';
import { OverlayChoice } from './index';
const meta = {
    ...componentControls('OverlayChoice'),
    title: 'Overlays/OverlayChoice',
    id: 'overlay-overlaychoice',
    component: OverlayChoice,
    parameters: {
        controls: { include: controlNames('OverlayChoice') },
        docs: {
            page: OverlayDocs,
            description: { component: componentDescription('OverlayChoice') },
        },
    },
} satisfies Meta;
describeOverlayControls('OverlayChoice', meta.argTypes);
export default meta;
export const Default: StoryObj = {
    render: componentStory(
        '<Button class="w-auto justify-self-center" @click="choiceOpen = true">{{ labels.open }}</Button><OverlayChoice v-bind="controlProps()" v-model:open="choiceOpen" :primary="{label:labels.confirm}" @confirm="feedback = labels.closed"/><output>{{ feedback }}</output>',
        'OverlayChoice',
    ),
};
export const Danger: StoryObj = {
    args: { variant: 'danger' },
    render: componentStory(
        '<Button class="w-auto justify-self-center" @click="choiceOpen = true">{{ labels.open }}</Button><OverlayChoice v-bind="controlProps()" v-model:open="choiceOpen" :primary="{label:labels.confirm}" @confirm="feedback = labels.closed"/><output>{{ feedback }}</output>',
        'OverlayChoice',
    ),
};
export const AsyncError: StoryObj = {
    args: { closeOnConfirm: false, error: 'Unable to save' },
    render: componentStory(
        '<Button class="w-auto justify-self-center" @click="choiceOpen = true">{{ labels.open }}</Button><OverlayChoice v-bind="controlProps()" v-model:open="choiceOpen" :primary="{label:labels.confirm}" @confirm="feedback = labels.closed"/><output>{{ feedback }}</output>',
        'OverlayChoice',
    ),
};
