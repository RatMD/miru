import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { CardChartDocs } from '../../../.storybook/stories/CardChartDocs';
import { componentControls, controlNames } from '../../../.storybook/stories/component-controls';
import { componentDescription } from '../../../.storybook/stories/component-descriptions';
import { componentStory } from '../../../.storybook/stories/component-fixtures';
import { cardApiCopy } from '../../../docs/shared/card-documentation';
import { CardChart } from './index';
const meta = {
    ...componentControls('CardChart'),
    title: 'Components/CardChart',
    component: CardChart,
    parameters: {
        controls: { include: controlNames('CardChart') },
        docs: {
            page: CardChartDocs,
            description: { component: componentDescription('CardChart') },
        },
    },
} satisfies Meta;
for (const [name, control] of Object.entries(meta.argTypes ?? {})) {
    if (!control) {
        continue;
    }
    meta.argTypes[name] = {
        ...control,
        description: cardApiCopy.CardChart.props[name],
        table: { category: 'CardChart props' },
    };
}
export default meta;
export const Default: StoryObj = {
    render: componentStory(
        '<CardChart v-bind="controlProps()"><ApexChart type="area" :series="series" :options="chartOptions"/></CardChart>',
        'CardChart',
    ),
};
export const Empty: StoryObj = { ...Default, args: { empty: true } };
