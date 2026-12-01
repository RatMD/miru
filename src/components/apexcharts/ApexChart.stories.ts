import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { componentControls, controlNames } from '../../../.storybook/stories/component-controls';
import { componentStory } from '../../../.storybook/stories/component-fixtures';
import { ComponentDocs } from '../../../.storybook/stories/ComponentDocs';
import {
    extensionSummaries,
    extensionDependencyMarkdown,
    describeExtensionControls,
} from '../../../docs/shared/extensions-documentation';
import { ApexChart } from './index';
const meta = {
    ...componentControls('ApexChart'),
    title: 'Extensions/ApexCharts',
    component: ApexChart,
    parameters: {
        controls: { include: controlNames('ApexChart') },
        docs: {
            page: ComponentDocs,
            description: {
                component:
                    extensionSummaries.ApexChart +
                    '\n\n' +
                    extensionDependencyMarkdown('ApexChart', true),
            },
        },
    },
} satisfies Meta;
describeExtensionControls('ApexChart', meta.argTypes ?? {});
meta.parameters = {
    ...meta.parameters,
    controls: { ...meta.parameters?.controls, include: Object.keys(meta.argTypes ?? {}) },
};
export default meta;
export const Line: StoryObj = {
    render: componentStory(
        '<ApexChart v-bind="controlProps()" :series="series" :options="chartOptions"/>',
        'ApexChart',
    ),
};
export const Bar: StoryObj = { ...Line, args: { type: 'bar' } };
export const Donut: StoryObj = {
    args: { type: 'donut' },
    argTypes: { type: { control: 'select', options: ['pie', 'donut', 'radialBar'] } },
    render: componentStory(
        '<ApexChart v-bind="controlProps()" :series="[64,24,12]" :options="donutOptions"/>',
        'ApexChart',
    ),
};
