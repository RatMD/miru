<template>
    <div
        role="group"
        data-slot="input-group-addon"
        :data-align="props.align"
        :class="cn(inputGroupAddonVariants({ align: props.align }), props.class)"
        @click="handleInputGroupAddonClick">
        <slot />
    </div>
</template>

<script lang="ts" setup>
import type { InputGroupVariants } from '.';
import type { HTMLAttributes } from 'vue';
import { cn } from '../../support/classNames';
import { inputGroupAddonVariants } from '.';

const props = withDefaults(
    defineProps<{
        align?: InputGroupVariants['align'];
        class?: HTMLAttributes['class'];
    }>(),
    {
        align: 'inline-start',
    },
);

/**
 * Forward addon clicks to the input when appropriate.
 * @param e
 */
function handleInputGroupAddonClick(e: MouseEvent) {
    const currentTarget = e.currentTarget as HTMLElement | null;
    const target = e.target as HTMLElement | null;
    if (target && target.closest('button')) {
        return;
    }
    if (currentTarget && currentTarget?.parentElement) {
        currentTarget.parentElement?.querySelector('input')?.focus();
    }
}
</script>
