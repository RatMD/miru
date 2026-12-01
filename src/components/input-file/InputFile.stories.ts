import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { componentDescription } from '../../../.storybook/stories/component-descriptions';
import { formStory } from '../../../.storybook/stories/form-fixtures';
import { FormFieldDocs } from '../../../.storybook/stories/FormFieldDocs';
import { describeFormFieldControls } from '../../../docs/shared/form-fields-api-copy';
import { InputFile } from './index';

const meta: Meta = {
    title: 'FormFields/InputFile',
    parameters: {
        docs: {
            page: FormFieldDocs,
            description: { component: componentDescription('InputFile') },
        },
    },
    component: InputFile,
    args: { size: 'default', disabled: false },
    argTypes: {
        size: { control: 'select', options: ['sm', 'default', 'lg'] },
        disabled: { control: 'boolean' },
    },
    render: formStory(
        '<InputFile v-bind="args" :aria-label="labels.upload" @files="files = $event" /><output data-testid="value">{{ files.map(file => file.name).join(", ") }}</output>',
    ),
};
meta.parameters = { ...meta.parameters, controls: { include: Object.keys(meta.argTypes ?? {}) } };
describeFormFieldControls('InputFile', meta.argTypes);
export default meta;
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
export const Small: StoryObj = { args: { size: 'sm' } };
export const Large: StoryObj = { args: { size: 'lg' } };
