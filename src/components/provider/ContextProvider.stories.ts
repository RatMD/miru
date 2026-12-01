import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import { defineComponent, h } from 'vue';
import { componentSummary } from '../../../docs/shared/component-documentation';
import { useI18n } from '../../composables/useI18n';
import { Button } from '../button';
import { ContextProvider } from './index';

const LocalePreview = defineComponent({
    /**
     * Initialize context provider state and expose its bindings.
     * @returns
     */
    setup() {
        const { locale, trans } = useI18n();
        return () =>
            h('div', { class: 'grid justify-items-start gap-3' }, [
                h('p', `Active locale: ${locale.value}`),
                h(Button, {}, () => trans('common.actions.save')),
            ]);
    },
});
const meta = {
    title: 'Utilities/ContextProvider',
    component: ContextProvider,
    args: { locale: 'en' },
    argTypes: {
        locale: { control: 'select', options: ['en', 'de'] },
        translate: { control: false },
        translateChoice: { control: false },
    },
    parameters: { docs: { description: { component: componentSummary('ContextProvider') } } },
    /**
     * Render the context provider example.
     * @param args
     * @returns
     */
    render: (args) => ({
        components: { ContextProvider, LocalePreview },
        /**
         * Initialize context provider state and expose its bindings.
         * @returns
         */
        setup: () => ({ args }),
        template: '<ContextProvider v-bind="args"><LocalePreview /></ContextProvider>',
    }),
} satisfies Meta<typeof ContextProvider>;
export default meta;
export const Default: StoryObj<typeof meta> = {
    /**
     * Verify the context provider story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(canvas.getByText('Active locale: en')).toBeVisible();
        await expect(canvas.getByRole('button', { name: 'Save' })).toBeVisible();
    },
};
export const German: StoryObj<typeof meta> = { args: { locale: 'de' } };
