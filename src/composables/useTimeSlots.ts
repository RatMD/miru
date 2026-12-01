import type { CalendarRulesProps } from '../components/calendar';
import type { TimeSlot, TimeSlotOverbooking } from '../components/time-slots/types';
import type { DateValue } from 'reka-ui';
import type { MaybeRefOrGetter } from 'vue';
import { parseDate } from '@internationalized/date';
import { computed, ref, shallowRef, toValue, watch } from 'vue';
import { calendarDayState } from '../components/calendar/availability';

/**
 * Coordinate date and time-slot selection, full-period overbooking and warning confirmation.
 * @param options
 * @returns
 */
export function useTimeSlots(
    options: {
        date?: string | null;
        maxValue?: MaybeRefOrGetter<DateValue | undefined>;
        slot?: string | null;
        slots?: MaybeRefOrGetter<readonly TimeSlot[]>;
        rules?: MaybeRefOrGetter<CalendarRulesProps>;
        confirmWarnings?: MaybeRefOrGetter<boolean>;
        overbookingSlot?: MaybeRefOrGetter<TimeSlotOverbooking | undefined>;
    } = {},
) {
    const date = ref<string | null>(options.date ?? null);
    const slot = ref<string | null>(options.slot ?? null);
    const pending = shallowRef<TimeSlot | null>(null);
    const slots = computed(() => toValue(options.slots) ?? []);
    const overbookingSlot = computed<TimeSlot | null>(() => {
        const period = toValue(options.overbookingSlot);
        return period
            ? {
                  ...period,
                  label: period.label ?? `${period.start}–${period.end}`,
                  available: period.available !== false,
                  used: 0,
                  capacity: 0,
                  warning: period.warning ?? null,
                  overbooking: true,
              }
            : null;
    });
    const allowOverbooking = computed(() => !!overbookingSlot.value?.available);
    const calendarRules = computed<CalendarRulesProps>(() => ({
        ...toValue(options.rules),
        allowFullyBookedDates: allowOverbooking.value,
    }));
    const allSlots = computed(() => [
        ...slots.value.filter((item) => item.value !== overbookingSlot.value?.value),
        ...(overbookingSlot.value ? [overbookingSlot.value] : []),
    ]);
    const selectedSlot = computed(
        () => allSlots.value.find((item) => item.value === slot.value) ?? null,
    );
    const dayState = computed(() =>
        date.value ? calendarDayState(parseDate(date.value), calendarRules.value) : null,
    );

    /**
     * Check date bounds and hard restrictions independently of remaining capacity.
     * @param value
     * @returns
     */
    function isDateBlocked(value: string): boolean {
        const parsed = parseDate(value);
        const rules = calendarRules.value;
        const maximum = toValue(options.maxValue);
        return !!(
            calendarDayState(parsed, rules).blocked ||
            (maximum && parsed.compare(maximum) > 0) ||
            (rules.minValue && parsed.compare(rules.minValue) < 0)
        );
    }

    /**
     * Check whether a date supports ordinary selection or authorized full-period overbooking.
     * @param value
     * @returns
     */
    function canSelectDate(value: string): boolean {
        return (
            !isDateBlocked(value) &&
            !calendarDayState(parseDate(value), calendarRules.value).unavailable
        );
    }

    /**
     * Apply an allowed date and clear the previous time-slot selection.
     * @param value
     * @returns
     */
    function selectDate(value: string | null): boolean {
        if (value && !canSelectDate(value)) {
            return false;
        }
        date.value = value;
        return true;
    }

    /**
     * Check the latest date restrictions, slot availability and full-period overbooking permission.
     * @param item
     * @returns
     */
    function canSelectSlot(item: TimeSlot): boolean {
        if (!date.value || isDateBlocked(date.value) || (!item.available && !item.retained)) {
            return false;
        }
        if (item.value === overbookingSlot.value?.value && !allowOverbooking.value) {
            return false;
        }
        return (
            !dayState.value?.fullyBooked ||
            !!item.retained ||
            (allowOverbooking.value && item.value === overbookingSlot.value?.value)
        );
    }

    /**
     * Select an available time slot or request confirmation for its warning.
     * @param value
     * @returns
     */
    function selectSlot(value: string): boolean {
        const candidate = allSlots.value.find((item) => item.value === value);
        if (!candidate || !canSelectSlot(candidate)) {
            return false;
        }
        if (candidate.warning && toValue(options.confirmWarnings) !== false) {
            pending.value = candidate;
            return false;
        }
        slot.value = candidate.value;
        pending.value = null;
        return true;
    }

    /**
     * Confirm the pending slot after checking the latest availability and date restrictions.
     * @returns
     */
    function confirmSlot(): boolean {
        const candidate = allSlots.value.find((item) => item.value === pending.value?.value);
        if (!candidate || !canSelectSlot(candidate)) {
            pending.value = null;
            return false;
        }
        slot.value = candidate.value;
        pending.value = null;
        return true;
    }

    watch(
        date,
        () => {
            slot.value = null;
            pending.value = null;
        },
        { flush: 'sync' },
    );
    watch(
        [allSlots, calendarRules, () => toValue(options.maxValue)],
        () => {
            if (
                slot.value &&
                !allSlots.value.some((item) => item.value === slot.value && canSelectSlot(item))
            ) {
                slot.value = null;
            }
            if (
                pending.value &&
                !allSlots.value.some(
                    (item) => item.value === pending.value!.value && canSelectSlot(item),
                )
            ) {
                pending.value = null;
            }
        },
        { deep: true, flush: 'sync' },
    );
    watch(
        overbookingSlot,
        (current, previous) => {
            if (previous && (current?.start !== previous.start || current?.end !== previous.end)) {
                if (slot.value === previous.value) {
                    slot.value = null;
                }
                if (pending.value?.value === previous.value) {
                    pending.value = null;
                }
            }
        },
        { flush: 'sync' },
    );

    return {
        date,
        slot,
        slots,
        allSlots,
        selectedSlot,
        pending,
        overbookingSlot,
        allowOverbooking,
        calendarRules,
        dayState,
        isDateBlocked,
        canSelectDate,
        canSelectSlot,
        selectDate,
        selectSlot,
        confirmSlot,
        /**
         * Cancel the pending warning confirmation.
         */
        cancel: () => {
            pending.value = null;
        },
    };
}
