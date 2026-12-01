<template>
    <TooltipProvider>
        <nav
            :aria-label="label"
            :data-variant="variant"
            :data-rail="rail"
            class="miru-dashboard-navigation grid content-start gap-5">
            <Collapsible
                v-for="group in groups"
                :key="group.id"
                as="section"
                :aria-label="group.label"
                :open="rail || !group.collapsible || !collapsedGroups.includes(group.id)"
                class="min-w-0"
                @update:open="setGroupOpen(group.id, $event)">
                <div
                    v-if="group.label && !rail"
                    class="mb-2 flex items-center gap-2 px-3 text-xs text-muted-foreground">
                    <component v-if="group.icon" :is="group.icon" class="size-4 shrink-0" />
                    <span
                        class="min-w-0 flex-1 truncate"
                        :class="
                            variant === 'default' &&
                            'text-[11px] font-semibold tracking-wider uppercase'
                        ">
                        {{ group.label }}
                    </span>
                    <CollapsibleTrigger v-if="group.collapsible" as-child>
                        <button
                            type="button"
                            :aria-label="group.label"
                            class="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md bg-muted/50 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
                            <IconChevronDown
                                class="size-4 transition-transform motion-reduce:transition-none"
                                :class="collapsedGroups.includes(group.id) && '-rotate-90'" />
                        </button>
                    </CollapsibleTrigger>
                </div>
                <CollapsibleContent>
                    <ul
                        :class="
                            cn(
                                'grid gap-1',
                                group.boxed &&
                                    'miru-dashboard-boxed rounded-xl border border-border bg-muted/40 p-1',
                            )
                        ">
                        <DashboardNavEntry
                            v-for="item in group.items"
                            :key="item.id"
                            :item="item"
                            :rail="rail"
                            :variant="variant"
                            :link-component="linkComponent"
                            @navigate="navigate" />
                    </ul>
                </CollapsibleContent>
            </Collapsible>
        </nav>
    </TooltipProvider>
</template>

<script lang="ts" setup>
import type { DashboardNavigationGroup, DashboardNavigationItem } from '../types';
import type { Component } from 'vue';
import { IconChevronDown } from '@tabler/icons-vue';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../../components/collapsible';
import { TooltipProvider } from '../../components/tooltip';
import { cn } from '../../support/classNames';
import DashboardNavEntry from './DashboardNavEntry.vue';

withDefaults(
    defineProps<{
        groups: readonly DashboardNavigationGroup[];
        label: string;
        rail?: boolean;
        variant?: 'default' | 'detailed' | 'compact';
        linkComponent?: Component | string;
    }>(),
    { rail: false, variant: 'default', linkComponent: 'a' },
);
const collapsedGroups = defineModel<string[]>('collapsedGroups', {
    /**
     * Create an empty collection of collapsed navigation groups.
     * @returns
     */
    default: () => [],
});
const emit = defineEmits<{ navigate: [item: DashboardNavigationItem, event: MouseEvent] }>();

/**
 * Update a group's expanded state without mutating host navigation data.
 * @param id
 * @param open
 */
function setGroupOpen(id: string, open: boolean): void {
    collapsedGroups.value = open
        ? collapsedGroups.value.filter((entry) => entry !== id)
        : [...new Set([...collapsedGroups.value, id])];
}

/**
 * Forward an activated navigation entry.
 * @param item
 * @param event
 */
function navigate(item: DashboardNavigationItem, event: MouseEvent): void {
    emit('navigate', item, event);
}
</script>

<style scoped>
.miru-dashboard-navigation[data-variant='compact'] .miru-dashboard-boxed {
    gap: 0;
    background: color-mix(in srgb, var(--ui-muted-foreground) 10%, transparent);
}
.miru-dashboard-navigation[data-variant='compact'] .miru-dashboard-boxed > li + li {
    border-top: 1px solid var(--ui-border);
    padding-top: 0.25rem;
    margin-top: 0.25rem;
}
.miru-dashboard-navigation[data-variant='detailed'][data-rail='true'] {
    gap: 2rem;
}
</style>
