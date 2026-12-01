import type { CalendarRulesProps } from './types';
import type { DateValue } from 'reka-ui';
import { getDayOfWeek } from '@internationalized/date';

/**
 * Resolve reactive calendar props at call time; unknown availability never means fully booked.
 * @param date
 * @param rules
 * @returns
 */
export function calendarDayState(date: DateValue, rules: CalendarRulesProps) {
    const key = date.toString();
    const availability = rules.availability?.[key];
    const holiday = rules.holidays?.[key] ?? availability?.holiday ?? null;
    const disabled = Boolean(
        rules.disabledDates?.includes(key) ||
        rules.disabledWeekdays?.includes(
            getDayOfWeek(date, 'en-US') as NonNullable<CalendarRulesProps['weekStartsOn']>,
        ) ||
        rules.isDateDisabled?.(date),
    );
    const blocked =
        disabled ||
        Boolean(
            (rules.disableHolidays !== false && holiday !== null) ||
            availability?.closed ||
            rules.isDateUnavailable?.(date),
        );
    const fullyBooked = availability?.available !== undefined && availability.available <= 0;
    const unavailable = blocked || (fullyBooked && !rules.allowFullyBookedDates);
    return {
        disabled,
        unavailable,
        blocked,
        fullyBooked,
        holiday,
        available: availability?.available,
        reason: availability?.reason ?? null,
    };
}
