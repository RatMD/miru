<template>
    <div
        data-slot="item-title"
        :class="cn('flex w-fit items-center gap-2 text-sm leading-snug font-medium', props.class)">
        <slot />
    </div>
</template>

<script lang="ts" setup>
import type { HTMLAttributes } from 'vue';
import { cn } from '../../support/classNames';

const props = defineProps<{
    class?: HTMLAttributes['class'];
}>();
</script>
