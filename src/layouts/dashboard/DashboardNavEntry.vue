<template>
    <li
        class="miru-dashboard-entry min-w-0 list-none"
        :data-variant="variant"
        :data-rail="rail"
        :data-active="containsActive(item)">
        <Tooltip :disabled="!rail">
            <Popover v-if="rail && item.children?.length" v-model:open="popoverOpen">
                <PopoverTrigger as-child>
                    <TooltipTrigger as-child>
                        <button
                            type="button"
                            :class="entryClass"
                            :aria-label="item.label"
                            :disabled="item.disabled">
                            <component :is="item.icon || IconLayoutGrid" class="size-5 shrink-0" />
                            <span
                                v-if="item.badge != null"
                                class="absolute top-0 right-0 size-2 rounded-full bg-primary-500" />
                        </button>
                    </TooltipTrigger>
                </PopoverTrigger>
                <PopoverContent side="right" align="start" class="w-64 p-2">
                    <p class="px-3 py-2 text-xs font-semibold text-muted-foreground">
                        {{ item.label }}
                    </p>
                    <ul class="grid gap-1">
                        <DashboardNavEntry
                            v-for="child in item.children"
                            :key="child.id"
                            :item="child"
                            :variant="variant"
                            :link-component="linkComponent"
                            @navigate="navigateChild" />
                    </ul>
                </PopoverContent>
            </Popover>
            <Collapsible v-else-if="item.children?.length" v-model:open="open">
                <CollapsibleTrigger :class="entryClass" :disabled="item.disabled">
                    <component v-if="item.icon" :is="item.icon" class="size-5 shrink-0" />
                    <span class="min-w-0 flex-1 truncate text-left">{{ item.label }}</span>
                    <span v-if="item.badge != null" class="rounded-md bg-muted px-1.5 text-xs">
                        {{ item.badge }}
                    </span>
                    <IconChevronDown
                        class="size-4 shrink-0 transition-transform motion-reduce:transition-none"
                        :class="open && 'rotate-180'" />
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <ul class="ms-4 mt-1 grid gap-1 border-s border-border ps-2">
                        <DashboardNavEntry
                            v-for="child in item.children"
                            :key="child.id"
                            :item="child"
                            :variant="variant"
                            :link-component="linkComponent"
                            @navigate="navigateChild" />
                    </ul>
                </CollapsibleContent>
            </Collapsible>
            <TooltipTrigger v-else as-child>
                <component
                    :is="item.href ? linkComponent : 'button'"
                    :href="item.disabled ? undefined : item.href"
                    :type="item.href ? undefined : 'button'"
                    :disabled="item.href ? undefined : item.disabled"
                    :aria-disabled="item.disabled || undefined"
                    :aria-current="item.active ? 'page' : undefined"
                    :tabindex="item.disabled ? -1 : undefined"
                    :aria-label="rail ? item.label : undefined"
                    :class="entryClass"
                    @click="navigate">
                    <component v-if="item.icon" :is="item.icon" class="size-5 shrink-0" />
                    <IconCircle v-else-if="rail" class="size-4" />
                    <span v-if="!rail" class="min-w-0 flex-1 truncate text-left">
                        {{ item.label }}
                    </span>
                    <span
                        v-if="item.badge != null && !rail"
                        class="rounded-md bg-muted px-1.5 text-xs">
                        {{ item.badge }}
                    </span>
                    <span
                        v-else-if="item.badge != null"
                        class="absolute top-0 right-0 size-2 rounded-full bg-primary-500" />
                </component>
            </TooltipTrigger>
            <TooltipContent v-if="rail" side="right">{{ item.label }}</TooltipContent>
        </Tooltip>
    </li>
</template>

<script lang="ts" setup>
import type { DashboardNavigationItem } from '../types';
import type { Component } from 'vue';
import { IconChevronDown, IconCircle, IconLayoutGrid } from '@tabler/icons-vue';
import { computed, ref, watch } from 'vue';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../../components/collapsible';
import { Popover, PopoverContent, PopoverTrigger } from '../../components/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../components/tooltip';
import { cn } from '../../support/classNames';

const props = withDefaults(
    defineProps<{
        item: DashboardNavigationItem;
        rail?: boolean;
        variant?: 'default' | 'detailed' | 'compact';
        linkComponent?: Component | string;
    }>(),
    { rail: false, variant: 'default', linkComponent: 'a' },
);
const emit = defineEmits<{ navigate: [item: DashboardNavigationItem, event: MouseEvent] }>();

/**
 * Check whether the container includes the active element.
 * @param item
 * @returns
 */
function containsActive(item: DashboardNavigationItem): boolean {
    return !!item.active || !!item.children?.some(containsActive);
}

const open = ref(containsActive(props.item));
const popoverOpen = ref(false);
watch(
    () => containsActive(props.item),
    (active) => {
        if (active) {
            open.value = true;
        }
    },
);
const entryClass = computed(() =>
    cn(
        'miru-dashboard-entry-button relative flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors motion-reduce:transition-none outline-none focus-visible:ring-2 focus-visible:ring-ring hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40',
        props.rail && 'mx-auto size-12 justify-center px-0',
        containsActive(props.item) &&
            props.variant !== 'detailed' &&
            'bg-primary-600/12 text-primary-700 dark:text-primary-300',
    ),
);

/**
 * Move focus between the current item and its children.
 * @param item
 * @param event
 */
function navigateChild(item: DashboardNavigationItem, event: MouseEvent): void {
    popoverOpen.value = false;
    emit('navigate', item, event);
}

/**
 * Apply the requested navigation state.
 * @param event
 */
function navigate(event: MouseEvent): void {
    if (props.item.disabled) {
        event.preventDefault();
        event.stopPropagation();
        return;
    }
    emit('navigate', props.item, event);
}
</script>

<style scoped>
.miru-dashboard-entry[data-variant='compact']
    :deep(.miru-dashboard-entry-button > svg:first-child) {
    width: 1.5rem;
    height: 1.5rem;
}
.miru-dashboard-entry[data-variant='detailed'] :deep(.miru-dashboard-entry-button) {
    isolation: isolate;
    overflow: hidden;
    border-radius: 0;
    padding-inline-start: 2.5rem;
    background: transparent;
}
.miru-dashboard-entry[data-variant='detailed'][data-rail='true']
    :deep(.miru-dashboard-entry-button) {
    width: 100%;
    padding-inline: 0;
}
.miru-dashboard-entry[data-variant='detailed'] :deep(.miru-dashboard-entry-button::before) {
    content: '';
    position: absolute;
    inset-inline-start: 1rem;
    top: calc(50% - 0.25rem);
    width: 0.5rem;
    height: 0.5rem;
    border-radius: 50%;
    background: var(--ui-neutral-950);
    z-index: 1;
    transition: background-color 200ms;
}
.miru-dashboard-entry[data-variant='detailed'][data-rail='true']
    :deep(.miru-dashboard-entry-button::before) {
    inset-inline-start: -0.25rem;
}
.miru-dashboard-entry[data-variant='detailed'] :deep(.miru-dashboard-entry-button::after) {
    content: '';
    position: absolute;
    inset: 0;
    background: color-mix(in srgb, var(--ui-foreground) 7%, transparent);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 200ms ease;
    z-index: -1;
}
.miru-dashboard-entry[data-variant='detailed'] :deep(.miru-dashboard-entry-button:hover::after),
.miru-dashboard-entry[data-variant='detailed']
    :deep(.miru-dashboard-entry-button:focus-visible::after),
.miru-dashboard-entry[data-variant='detailed'][data-active='true']
    :deep(.miru-dashboard-entry-button::after) {
    transform: scaleX(1);
}
.miru-dashboard-entry[data-variant='detailed'] :deep(.miru-dashboard-entry-button:hover::before),
.miru-dashboard-entry[data-variant='detailed']
    :deep(.miru-dashboard-entry-button:focus-visible::before) {
    background: var(--ui-success-600);
}
.miru-dashboard-entry[data-variant='detailed'][data-active='true']
    :deep(.miru-dashboard-entry-button::before) {
    background: var(--ui-danger-600);
}
.miru-dashboard-entry[data-variant='detailed'][data-active='true']
    :deep(.miru-dashboard-entry-button) {
    color: var(--ui-foreground);
}
@media (prefers-reduced-motion: reduce) {
    .miru-dashboard-entry :deep(.miru-dashboard-entry-button::before),
    .miru-dashboard-entry :deep(.miru-dashboard-entry-button::after) {
        transition: none;
    }
}
</style>
