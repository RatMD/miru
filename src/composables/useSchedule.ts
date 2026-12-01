import type { ScheduleView } from '../components/schedule/types';
import type { MaybeRefOrGetter } from 'vue';
import { computed, ref, toValue } from 'vue';
import { dateInZone, moveDate, rangeDates, visibleRange } from '../components/schedule/dates';

/**
 * Headless navigation. The host owns transport, routes and permission checks.
 * @param options
 * @returns
 */
export function useSchedule(
    options: {
        date?: string;
        view?: ScheduleView;
        timeZone?: MaybeRefOrGetter<string>;
        weekStartsOn?: MaybeRefOrGetter<number>;
        /**
         * Supply the current date and time for the schedule.
         * @returns
         */
        now?: () => Date;
    } = {},
) {
    /**
     * Resolve the configured schedule time zone with its default fallback.
     * @returns
     */
    const zone = () => toValue(options.timeZone) || 'Europe/Berlin';

    /**
     * Resolve the current calendar date.
     * @returns
     */
    const today = () => dateInZone(options.now?.() ?? new Date(), zone());
    const date = ref(options.date ?? today()),
        view = ref<ScheduleView>(options.view ?? 'month');
    const selectedDate = ref<string | null>(null),
        selectedEventId = ref<string | null>(null);
    const range = computed(() =>
        visibleRange(date.value, view.value, toValue(options.weekStartsOn) ?? 1),
    );
    return {
        date,
        view,
        range,
        dates: computed(() => rangeDates(range.value)),
        selectedDate,
        selectedEventId,
        /**
         * Apply the requested navigation state.
         * @param offset
         */
        navigate: (offset: number) => {
            date.value = moveDate(date.value, offset, view.value);
        },
        /**
         * Navigate the calendar to the current date.
         */
        goToday: () => {
            date.value = today();
        },
    };
}
