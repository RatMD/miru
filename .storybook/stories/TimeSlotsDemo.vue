<template>
    <ContextProvider :locale="locale">
        <div class="w-full max-w-6xl space-y-4">
            <div class="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" @click="multi = !multi">
                    {{ multi ? '2 → 1' : '1 → 2' }} {{ de ? 'Monate' : 'months' }}
                </Button>
                <Button variant="outline" size="sm" @click="range = !range">
                    {{ range ? (de ? 'Einzeltag' : 'Single day') : de ? 'Zeitraum' : 'Range' }}
                </Button>
                <Button variant="outline" size="sm" @click="loading = !loading">Loading</Button>
                <Button
                    variant="outline"
                    size="sm"
                    :aria-pressed="allowOverbooking"
                    @click="allowOverbooking = !allowOverbooking">
                    Overbooking
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    @click="
                        error = error
                            ? ''
                            : de
                              ? 'Verfügbarkeit konnte nicht geladen werden'
                              : 'Could not load availability'
                    ">
                    Error
                </Button>
            </div>
            <TimeSlots
                v-model:date="date"
                v-model:slot="slot"
                :locale="locale"
                :range="range"
                v-model:range-value="rangeValue"
                :rules="rules"
                :slots="slots"
                :overbooking-slot="allowOverbooking ? overbookingSlot : undefined"
                :number-of-months="multi ? 2 : 1"
                hide-outside-days
                show-capacity
                :loading="loading"
                :error="error"
                :max-value="parseDate('2027-12-31')" />
            <output class="block text-sm" aria-live="polite">
                {{ date }} · {{ slot }} · {{ rangeValue }}
            </output>
        </div>
    </ContextProvider>
</template>

<script lang="ts" setup>
import type { CalendarWeekday } from '../../src/components/calendar';
import type { TimeSlot } from '../../src/components/time-slots';
import type { DateRange } from 'reka-ui';
import { parseDate } from '@internationalized/date';
import { computed, ref, shallowRef } from 'vue';
import { Button } from '../../src/components/button';
import { ContextProvider } from '../../src/components/provider';
import { TimeSlots } from '../../src/components/time-slots';
const props = defineProps<{ locale: string; weekStartsOn?: CalendarWeekday }>();
const de = computed(() => props.locale.startsWith('de'));
const date = ref<string | null>('2026-11-18'),
    slot = ref<string | null>('09:00'),
    rangeValue = shallowRef<DateRange>();
const multi = ref(true),
    range = ref(false),
    loading = ref(false),
    error = ref('');
const allowOverbooking = ref(true);
const overbookingSlot = computed(() => ({
    value: 'entire-period',
    start: '09:00',
    end: '17:00',
    warning: de.value
        ? 'Überbuchung für den gesamten Zeitraum bestätigen.'
        : 'Confirm overbooking for the entire period.',
}));
const rules = computed(() => ({
    weekStartsOn: props.weekStartsOn ?? 1,
    minValue: parseDate('2026-11-01'),
    disabledWeekdays: [0] as const,
    holidays: { '2026-11-20': 'Holiday' },
    availability: {
        '2026-11-18': { available: 2 },
        '2026-11-19': { available: 0, reason: 'Full' },
        '2026-11-21': { available: 3 },
        '2026-11-24': { available: 0, closed: true, reason: 'Closed' },
    },
}));
const slots = computed<TimeSlot[]>(() => [
    {
        value: '09:00',
        label: '09:00–11:00',
        used: 3,
        capacity: 3,
        available: false,
        retained: date.value === '2026-11-18',
        warning: null,
        overbooking: false,
    },
    {
        value: '11:00',
        label: '11:00–13:00',
        used: 1,
        capacity: 3,
        available: true,
        warning: null,
        overbooking: false,
    },
    {
        value: '13:00',
        label: '13:00–15:00',
        used: 3,
        capacity: 3,
        available: false,
        warning: null,
        overbooking: false,
    },
    {
        value: '15:00',
        label: '15:00–17:00',
        used: 3,
        capacity: 3,
        available: true,
        warning: de.value
            ? 'Sondertermin nur nach Absprache.'
            : 'Special appointment requires approval.',
        overbooking: true,
    },
]);
</script>
