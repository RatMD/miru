import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { componentDescription } from '../../../.storybook/stories/component-descriptions';
import { formStory } from '../../../.storybook/stories/form-fixtures';
import { FormFieldDocs } from '../../../.storybook/stories/FormFieldDocs';
import { describeFormFieldControls } from '../../../docs/shared/form-fields-api-copy';
import { InputPhone } from './index';

const meta: Meta = {
    title: 'FormFields/InputPhone',
    parameters: {
        docs: {
            page: FormFieldDocs,
            description: { component: componentDescription('InputPhone') },
        },
    },
    component: InputPhone,
    args: { size: 'default', disabled: false },
    argTypes: {
        size: { control: 'select', options: ['sm', 'default', 'lg'] },
        disabled: { control: 'boolean' },
    },
    render: formStory(
        '<InputPhone v-bind="args" v-model="phone" :countries="countries" :country-code-label="labels.country" :placeholder="labels.phone" :aria-label="labels.phone" /><output data-testid="value">{{ phone }}</output>',
    ),
};
meta.parameters = { ...meta.parameters, controls: { include: Object.keys(meta.argTypes ?? {}) } };
describeFormFieldControls('InputPhone', meta.argTypes);
export default meta;
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
export const Small: StoryObj = { args: { size: 'sm' } };
export const Large: StoryObj = { args: { size: 'lg' } };
