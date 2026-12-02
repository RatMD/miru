<template>
    <div
        :data-slot="connected ? 'input-group-connected' : 'input-group'"
        role="group"
        :data-size="size"
        :class="
            cn(
                connected
                    ? 'relative isolate flex w-full min-w-0 items-stretch'
                    : [
                          'miru-field group/input-group relative flex w-full items-center rounded-md border border-input bg-background shadow-xs transition-[color,box-shadow] outline-none',
                          size === 'sm' ? 'h-8 rounded' : size === 'lg' ? 'h-10' : 'h-9',
                          'min-w-0 has-[>textarea]:h-auto',

                          // Variants based on alignment.
                          'has-[>[data-align=inline-start]]:[&>input]:pl-2',
                          'has-[>[data-align=inline-end]]:[&>input]:pr-2',
                          'has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-start]]:[&>input]:pb-3',
                          'has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3',

                          // Focus state.
                          'has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50',

                          // Error state.
                          'has-[[data-slot][aria-invalid=true]]:border-danger has-[[data-slot][aria-invalid=true]]:ring-danger/20 dark:has-[[data-slot][aria-invalid=true]]:ring-danger/40',
                      ],

                props.class,
            )
        ">
        <slot />
    </div>
</template>

<script lang="ts" setup>
import type { HTMLAttributes } from 'vue';
import { computed, provide } from 'vue';
import { cn } from '../../support/classNames';
import { inputGroupSizeKey } from '.';

const props = withDefaults(
    defineProps<{
        class?: HTMLAttributes['class'];
        size?: 'sm' | 'default' | 'lg';
        connected?: boolean;
    }>(),
    { size: 'default', connected: false },
);
provide(
    inputGroupSizeKey,
    computed(() => props.size),
);
</script>

<style scoped>
[data-slot='input-group-connected'] > :deep(*) {
    position: relative;
    min-width: 0;
}

[data-slot='input-group-connected'] > :deep([data-slot='input']),
[data-slot='input-group-connected'] > :deep([data-slot='input-group']) {
    flex: 1 1 0%;
}

[data-slot='input-group-connected'] > :deep([data-slot='button']) {
    height: auto;
    flex-shrink: 0;
    padding-block: 0;
}

[data-slot='input-group-connected'] > :deep(:not(:first-child)) {
    margin-inline-start: -1px;
    border-start-start-radius: 0;
    border-end-start-radius: 0;
}

[data-slot='input-group-connected'] > :deep(:not(:last-child)) {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
}

[data-slot='input-group-connected'] > :deep(:is(:hover, :active)) {
    z-index: 1;
}

[data-slot='input-group-connected'] > :deep(:focus-within) {
    z-index: 2;
}
</style>
