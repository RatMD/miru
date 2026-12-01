<template>
    <div data-slot="time-slots" class="time-slots">
        <div class="time-slots-layout" :data-sidebar="showSlots && !range">
            <div data-slot="time-slots-calendar" class="time-slots-calendar">
                <slot
                    name="calendar"
                    :date="selection.date.value"
                    :rules="selection.calendarRules.value"
                    :disabled="disabled || loading"
                    :select-date="selectDate">
                    <Calendar
                        v-if="range"
                        range
                        v-model="dateRange"
                        v-bind="selection.calendarRules.value"
                        :max-value="maxValue"
                        :locale="locale"
                        :number-of-months="numberOfMonths"
                        :hide-outside-days="hideOutsideDays"
                        :disabled="disabled || loading"
                        :future-years="futureYears"
                        @update:placeholder="emit('visible-month-change', $event.toString())">
                        <template #day="day">
                            <slot name="day" v-bind="day">
                                <span
                                    class="time-slots-day"
                                    :title="day.reason || day.holiday || undefined">
                                    {{ day.date.day }}
                                    <span
                                        v-if="day.available !== undefined"
                                        aria-hidden="true"
                                        class="time-slots-day-dot"
                                        :data-full="day.available <= 0" />
                                </span>
                            </slot>
                        </template>
                    </Calendar>
                    <Calendar
                        v-else
                        :model-value="calendarDate"
                        v-bind="selection.calendarRules.value"
                        :max-value="maxValue"
                        :locale="locale"
                        :number-of-months="numberOfMonths"
                        :hide-outside-days="hideOutsideDays"
                        :disabled="disabled || loading"
                        :future-years="futureYears"
                        @update:model-value="changeDate"
                        @update:placeholder="emit('visible-month-change', $event.toString())">
                        <template #day="day">
                            <slot name="day" v-bind="day">
                                <span
                                    class="time-slots-day"
                                    :title="day.reason || day.holiday || undefined">
                                    {{ day.date.day }}
                                    <span
                                        v-if="day.available !== undefined"
                                        aria-hidden="true"
                                        class="time-slots-day-dot"
                                        :data-full="day.available <= 0" />
                                </span>
                            </slot>
                        </template>
                    </Calendar>
                </slot>
                <slot
                    name="after-calendar"
                    :date="selection.date.value"
                    :selected-slot="selection.selectedSlot.value" />
            </div>
            <div
                v-if="showSlots && !range"
                data-slot="time-slots-panel"
                class="time-slots-panel rounded-lg border bg-card p-5 text-card-foreground">
                <slot
                    name="slots-header"
                    :date="selection.date.value"
                    :selected-slot="selection.selectedSlot.value">
                    <div class="grid gap-1">
                        <p class="font-semibold">
                            {{ slotsLabel || trans('common.schedule.slots') }}
                        </p>
                        <p
                            v-if="slotsDescription || formattedDate"
                            class="text-sm text-muted-foreground">
                            {{ slotsDescription || formattedDate }}
                        </p>
                    </div>
                </slot>
                <slot v-if="loading" name="loading">
                    <p role="status" class="text-sm text-muted-foreground">
                        {{ trans('common.schedule.loading') }}
                    </p>
                </slot>
                <slot v-if="error" name="error" :error="error">
                    <p role="alert" class="text-sm text-danger">{{ error }}</p>
                </slot>
                <slot v-if="!selection.date.value" name="empty">
                    <p class="text-sm text-muted-foreground">
                        {{ trans('common.schedule.choose_date') }}
                    </p>
                </slot>
                <div
                    v-else
                    class="grid gap-3"
                    role="group"
                    :aria-label="slotsLabel || trans('common.schedule.slots')">
                    <Button
                        v-for="item in displayedSlots"
                        :key="item.value"
                        data-slot="time-slots-option"
                        type="button"
                        variant="outline"
                        class="time-slots-option h-auto w-full flex-col items-start gap-1 whitespace-normal rounded-lg p-4 text-left"
                        :data-selected="selection.slot.value === item.value"
                        :data-overbooking="item.overbooking"
                        :disabled="disabled || loading || !selection.canSelectSlot(item)"
                        :aria-pressed="selection.slot.value === item.value"
                        @click="selection.selectSlot(item.value)">
                        <slot
                            v-if="item.value === selection.overbookingSlot.value?.value"
                            name="overbooking"
                            :item="item"
                            :date="selection.date.value"
                            :selected="selection.slot.value === item.value">
                            <span class="text-sm font-semibold">{{ item.label }}</span>
                            <span class="text-xs text-warning-700 dark:text-warning-300">
                                {{ trans('common.schedule.overbooking') }}
                            </span>
                            <span v-if="item.warning" class="text-xs text-muted-foreground">
                                {{ item.warning }}
                            </span>
                        </slot>
                        <slot
                            v-else
                            name="slot"
                            :item="item"
                            :date="selection.date.value"
                            :selected="selection.slot.value === item.value"
                            :remaining="Math.max(0, item.capacity - item.used)"
                            :disabled="disabled || loading || !selection.canSelectSlot(item)">
                            <span class="text-sm font-semibold">{{ item.label }}</span>
                            <span v-if="showCapacity" class="text-xs text-muted-foreground">
                                {{ Math.max(0, item.capacity - item.used) }}/{{ item.capacity }}
                            </span>
                            <span v-if="item.retained" class="text-xs text-muted-foreground">
                                {{ trans('common.schedule.retained') }}
                            </span>
                        </slot>
                    </Button>
                    <slot
                        v-if="!displayedSlots.length && !loading"
                        name="no-slots"
                        :date="selection.date.value">
                        <p class="text-sm text-muted-foreground">
                            {{ trans('common.schedule.no_slots') }}
                        </p>
                    </slot>
                </div>
                <slot
                    name="slots-footer"
                    :date="selection.date.value"
                    :selected-slot="selection.selectedSlot.value" />
            </div>
            <template v-else>
                <p v-if="loading" role="status" class="text-sm text-muted-foreground">
                    {{ trans('common.schedule.loading') }}
                </p>
                <p v-if="error" role="alert" class="text-sm text-danger">{{ error }}</p>
            </template>
        </div>
        <OverlayChoice
            :open="selection.pending.value !== null"
            :title="trans('common.schedule.special')"
            :disabled="disabled || loading"
            :loading="loading"
            :description="selection.pending.value?.warning || ''"
            :primary="{ label: trans('common.actions.accept'), variant: 'warning' }"
            @confirm="selection.confirmSlot()"
            @update:open="!$event && selection.cancel()" />
    </div>
</template>

<script lang="ts" setup>
import type { CalendarRulesProps } from '../calendar';
import type { TimeSlot, TimeSlotOverbooking } from './types';
import type { DateRange, DateValue } from 'reka-ui';
import { getLocalTimeZone, parseDate } from '@internationalized/date';
import { computed, watch } from 'vue';
import { useI18n } from '../../composables/useI18n';
import { useTimeSlots } from '../../composables/useTimeSlots';
import { Button } from '../button';
import { Calendar } from '../calendar';
import { OverlayChoice } from '../overlay-choice';
const props = withDefaults(
    defineProps<{
        slots?: TimeSlot[];
        rules?: CalendarRulesProps;
        maxValue?: DateValue;
        range?: boolean;
        numberOfMonths?: number;
        hideOutsideDays?: boolean;
        futureYears?: number;
        disabled?: boolean;
        loading?: boolean;
        error?: string;
        locale?: string;
        showSlots?: boolean;
        showCapacity?: boolean;
        confirmWarnings?: boolean;
        slotsLabel?: string;
        slotsDescription?: string;
        /** Host-authorized full-period option; hard date restrictions always apply. */
        overbookingSlot?: TimeSlotOverbooking;
    }>(),
    {
        /**
         * Create an empty time-slot collection.
         * @returns
         */
        slots: () => [],
        /**
         * Create the default calendar rules.
         * @returns
         */
        rules: () => ({}),
        range: false,
        numberOfMonths: 1,
        futureYears: 10,
        showSlots: true,
        showCapacity: false,
        confirmWarnings: true,
    },
);
const date = defineModel<string | null>('date', { default: null });
const slot = defineModel<string | null>('slot', { default: null });
const dateRange = defineModel<DateRange>('rangeValue');
const emit = defineEmits<{ 'visible-month-change': [date: string] }>();
const { trans, locale: providerLocale } = useI18n(() => props.locale);
const selection = useTimeSlots({
    date: date.value,
    slot: slot.value,
    /**
     * Read the latest slot availability.
     * @returns
     */
    slots: () => props.slots,
    /**
     * Read the latest calendar restrictions.
     * @returns
     */
    rules: () => props.rules,
    /**
     * Read the maximum selectable date.
     * @returns
     */
    maxValue: () => props.maxValue,
    /**
     * Read whether special slots require confirmation.
     * @returns
     */
    confirmWarnings: () => props.confirmWarnings,
    /**
     * Offer full-period overbooking only in single-date mode.
     * @returns
     */
    overbookingSlot: () => (props.range ? undefined : props.overbookingSlot),
});
watch(
    date,
    (value) => {
        if (value !== selection.date.value) {
            selection.date.value = value;
        }
    },
    { flush: 'sync' },
);
watch(
    selection.date,
    (value) => {
        date.value = value;
    },
    { flush: 'sync' },
);
watch(
    slot,
    (value) => {
        selection.slot.value = value;
    },
    { flush: 'sync' },
);
watch(
    selection.slot,
    (value) => {
        slot.value = value;
    },
    { flush: 'sync' },
);
const calendarDate = computed(() => (date.value ? parseDate(date.value) : undefined));
const formattedDate = computed(() =>
    calendarDate.value
        ? new Intl.DateTimeFormat(props.locale || providerLocale.value, {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
          }).format(calendarDate.value.toDate(getLocalTimeZone()))
        : '',
);
const displayedSlots = computed(() =>
    selection.allSlots.value.filter(
        (item) =>
            item.value !== selection.overbookingSlot.value?.value ||
            (selection.date.value &&
                !selection.isDateBlocked(selection.date.value) &&
                selection.allowOverbooking.value),
    ),
);

/**
 * Apply a calendar date after checking the current restrictions.
 * @param value
 */
function changeDate(value: DateValue | undefined): void {
    selectDate(value?.toString() ?? null);
}

/**
 * Guard custom calendar interactions while the component is unavailable.
 * @param value
 * @returns
 */
function selectDate(value: string | null): boolean {
    if (props.disabled || props.loading) {
        return false;
    }
    return selection.selectDate(value);
}
</script>

<style scoped>
.time-slots {
    container-type: inline-size;
    min-width: 0;
}
.time-slots-layout {
    display: grid;
    min-width: 0;
    gap: 16px;
    grid-template-columns: minmax(0, 1fr);
    align-items: stretch;
}
.time-slots-calendar {
    min-width: 0;
}
.time-slots-calendar :deep([data-slot='calendar']) {
    width: 100%;
    min-height: 100%;
    padding: 24px;
    border-radius: var(--ui-radius-lg, 12px);
}
.time-slots-calendar :deep([data-slot='calendar-months']) {
    justify-content: space-around;
    flex-wrap: wrap;
    gap: 24px;
}
.time-slots-panel {
    display: grid;
    align-self: start;
    gap: 20px;
    min-width: 0;
}
.time-slots-option[data-selected='true'] {
    border-color: var(--ui-primary);
    background: color-mix(in srgb, var(--ui-primary) 9%, var(--ui-background));
    box-shadow: 0 0 0 1px var(--ui-primary);
}
.time-slots-option[data-overbooking='true']:not(:disabled):not([data-selected='true']) {
    border-color: color-mix(in srgb, var(--ui-warning) 50%, var(--ui-border));
}
.time-slots-day {
    position: relative;
    display: grid;
    width: 100%;
    height: 100%;
    place-items: center;
}
.time-slots-day-dot {
    position: absolute;
    bottom: 2px;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--ui-success);
}
.time-slots-day-dot[data-full='true'] {
    background: var(--ui-danger);
}
@container (min-width: 48rem) {
    .time-slots-layout[data-sidebar='true'] {
        grid-template-columns: minmax(0, 1fr) minmax(15rem, 20rem);
    }
}
</style>
