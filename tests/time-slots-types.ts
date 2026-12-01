import type { TimeSlot, TimeSlotOverbooking } from '@rat.md/miru';
import { TimeSlots, useTimeSlots } from '@rat.md/miru';
import { useTimeSlots as useSlotSelection } from '@rat.md/miru/composables/useTimeSlots';

const slots: TimeSlot[] = [
    {
        value: 'morning',
        label: '09:00–11:00',
        capacity: 3,
        used: 1,
        available: true,
        warning: null,
        overbooking: false,
    },
];
const selection = useTimeSlots({ date: '2026-11-18', slots });
const selected: TimeSlot | null = selection.selectedSlot.value;
const accepted: boolean = selection.selectSlot('morning');
const overbookingSlot: TimeSlotOverbooking = { value: 'whole-day', start: '09:00', end: '18:00' };
useSlotSelection({ slots, overbookingSlot });

void [TimeSlots, selected, accepted];
