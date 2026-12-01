import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { componentDescription } from '../../../.storybook/stories/component-descriptions';
import { formStory } from '../../../.storybook/stories/form-fixtures';
import { FormFieldDocs } from '../../../.storybook/stories/FormFieldDocs';
import { selectionVariantsPlay } from '../../../.storybook/stories/selection-checks';
import SelectionVariantsDemo from '../../../.storybook/stories/SelectionVariantsDemo.vue';
import { describeFormFieldControls } from '../../../docs/shared/form-fields-api-copy';
import { inlineColorVariants } from '../inline-variants';
import { InputTags } from './index';

const meta: Meta = {
    title: 'FormFields/InputTags',
    parameters: {
        docs: {
            page: FormFieldDocs,
            description: { component: componentDescription('InputTags') },
        },
    },
    component: InputTags,
    args: { variant: 'default', size: 'default', disabled: false },
    argTypes: {
        variant: { control: 'select', options: inlineColorVariants },
        size: { control: 'select', options: ['sm', 'default', 'lg'] },
        disabled: { control: 'boolean' },
    },
    render: formStory(
        '<InputTags v-bind="args" v-model="tags"><InputTagsItem v-for="tag in tags" :key="tag" :value="tag"><InputTagsItemText /><InputTagsItemDelete :aria-label="labels.removeTag" aria-labelledby="" /></InputTagsItem><InputTagsInput :placeholder="labels.tags" :aria-label="labels.tags" /></InputTags><output data-testid="value">{{ tags }}</output>',
    ),
};
meta.parameters = { ...meta.parameters, controls: { include: Object.keys(meta.argTypes ?? {}) } };
describeFormFieldControls('InputTags', meta.argTypes);
export default meta;
export const Default: StoryObj = {};
export const Disabled: StoryObj = { args: { disabled: true } };
export const Small: StoryObj = { args: { size: 'sm' } };
export const Large: StoryObj = { args: { size: 'lg' } };

export const Variants: StoryObj = {
    parameters: { controls: { disable: true }, layout: 'padded' },
    /**
     * Render the input tags example.
     * @returns
     */
    render: () => ({
        components: { SelectionVariantsDemo },
        template: '<SelectionVariantsDemo kind="tags" />',
    }),
};
export const ItemOverrides: StoryObj = {
    parameters: { controls: { disable: true }, layout: 'padded' },
    /**
     * Render the input tags example.
     * @returns
     */
    render: () => ({
        components: { SelectionVariantsDemo },
        template: '<SelectionVariantsDemo kind="tags" overrides />',
    }),
};

export const Interaction: StoryObj = { ...Variants, play: selectionVariantsPlay('tags') };
