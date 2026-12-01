import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ComponentExamplesDocs as ComponentDocs } from '../../../.storybook/stories/ComponentDocs';
import TimeSlotsDemo from '../../../.storybook/stories/TimeSlotsDemo.vue';
import {
    extensionSummaries,
    extensionDependencyMarkdown,
} from '../../../docs/shared/extensions-documentation';
import { TimeSlots } from './index';
const meta: Meta = {
    title: 'Extensions/TimeSlots',
    component: TimeSlots,
    tags: ['autodocs'],
    parameters: {
        layout: 'padded',
        docs: {
            page: ComponentDocs,
            description: {
                component:
                    extensionSummaries.TimeSlots +
                    '\n\n' +
                    extensionDependencyMarkdown('TimeSlots', true),
            },
        },
    },
    /**
     * Render the time-slot selection example.
     * @param _args
     * @param param1
     * @returns
     */
    render: (_args, { globals }) => ({
        components: { TimeSlotsDemo },
        /**
         * Initialize time-slot selection state and expose its bindings.
         * @returns
         */
        setup: () => ({ locale: globals.locale === 'de' ? 'de-DE' : 'en-US' }),
        template: '<TimeSlotsDemo :locale="locale" />',
    }),
};
meta.parameters = { ...meta.parameters, controls: { disable: true } };
export default meta;
export const TicketBooking: StoryObj = {
    /**
     * Verify full-period selection, warning confirmation and closed-day restrictions.
     * @param param0
     * @returns
     */
    async play({ canvasElement }) {
        const canvas = within(canvasElement);
        const layout = canvasElement.querySelector('.time-slots-layout') as HTMLElement;
        if (layout.clientWidth >= 768) {
            await expect(getComputedStyle(layout).gridTemplateColumns.split(' ')).toHaveLength(2);
        }
        const fullDay = canvasElement.querySelector('[data-value="2026-11-19"]') as HTMLElement;
        const closedDay = canvasElement.querySelector('[data-value="2026-11-24"]') as HTMLElement;
        await expect(fullDay).not.toHaveAttribute('data-unavailable');
        await expect(closedDay).toHaveAttribute('data-unavailable');
        await userEvent.click(fullDay);
        const option = canvas.getByRole('button', { name: /09:00–17:00/ });
        await userEvent.click(option);
        const document = within(canvasElement.ownerDocument.body);
        const accept = await document.findByRole('button', { name: /Accept|Akzeptieren|Annehmen/ });
        await userEvent.click(accept);
        await waitFor(() => expect(option).toHaveAttribute('aria-pressed', 'true'));
        await waitFor(() => expect(document.queryByRole('dialog')).toBeNull());
        await userEvent.click(await canvas.findByRole('button', { name: /^Overbooking$/ }));
        await waitFor(() =>
            expect(canvas.queryByRole('button', { name: /09:00–17:00/ })).toBeNull(),
        );
        await userEvent.click(canvas.getByRole('button', { name: /^Overbooking$/ }));
        await userEvent.click(
            canvasElement.querySelector('[data-value="2026-11-18"]') as HTMLElement,
        );
    },
};
