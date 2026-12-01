import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import ComboboxFormDemo from '../../../.storybook/stories/ComboboxFormDemo.vue';
import { componentDescription } from '../../../.storybook/stories/component-descriptions';
import { FormFieldDocs } from '../../../.storybook/stories/FormFieldDocs';
import { describeFormFieldControls } from '../../../docs/shared/form-fields-api-copy';
import { ComboboxField } from './index';
const meta = {
    title: 'FormFields/Combobox',
    component: ComboboxField,
    args: {
        options: [],
        modelValue: null as string | null,
        disabled: false,
        clearable: true,
        invalid: false,
        size: 'default',
    },
    argTypes: {
        disabled: { control: 'boolean' },
        clearable: { control: 'boolean' },
        invalid: { control: 'boolean' },
        size: { control: 'select', options: ['sm', 'default', 'lg'] },
    },
    parameters: {
        controls: { include: ['disabled', 'clearable', 'invalid', 'size'] },
        docs: {
            page: FormFieldDocs,
            description: { component: componentDescription('ComboboxField') },
        },
    },
} satisfies Meta;
describeFormFieldControls('ComboboxField', meta.argTypes);
export default meta;
export const Default: StoryObj<typeof meta> = {
    /**
     * Render the combobox example.
     * @param args
     * @param param1
     * @returns
     */
    render: (args, { globals }) => ({
        components: { ComboboxField },
        /**
         * Initialize combobox state and expose its bindings.
         * @returns
         */
        setup: () => ({
            args,
            value: ref<string | null>(args.modelValue ?? null),
            label: globals.locale === 'de' ? 'Projekt suchen' : 'Search projects',
            options: [
                { value: 'workspace', label: 'Workspace' },
                { value: 'default', label: 'MIRU' },
                { value: 'portal', label: 'Example App' },
                {
                    value: 'archived',
                    label: globals.locale === 'de' ? 'Archiviert' : 'Archived',
                    disabled: true,
                },
            ],
        }),
        template:
            '<div class="w-80"><ComboboxField v-bind="args" v-model="value" :options="options" :label="label" :placeholder="label"/><output>{{ value }}</output></div>',
    }),
};
export const Selected: StoryObj<typeof meta> = {
    ...Default,
    args: { options: [], modelValue: 'workspace' },
};
export const Disabled: StoryObj<typeof meta> = { ...Default, args: { disabled: true } };

export const InForm: StoryObj = {
    parameters: { controls: { disable: true } },
    /**
     * Render the combobox example.
     * @param _
     * @param param1
     * @returns
     */
    render: (_, { globals }) => ({
        components: { ComboboxFormDemo },
        /**
         * Initialize combobox state and expose its bindings.
         * @returns
         */
        setup: () => ({ locale: globals.locale || 'en' }),
        template: '<ComboboxFormDemo :locale="locale"/>',
    }),
};
