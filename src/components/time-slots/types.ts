/** Server-provided time-slot state; capacity and booking rules remain host-owned. */
export interface TimeSlot {
    value: string;
    label: string;
    used: number;
    capacity: number;
    available: boolean;
    warning: string | null;
    overbooking: boolean;
    retained?: boolean;
    /** Optional endpoint-owned time boundaries for the selected period. */
    start?: string;
    end?: string;
}

/** Explicit full-day period offered when the host permits overbooking. */
export interface TimeSlotOverbooking {
    value: string;
    start: string;
    end: string;
    label?: string;
    available?: boolean;
    warning?: string | null;
    retained?: boolean;
}
