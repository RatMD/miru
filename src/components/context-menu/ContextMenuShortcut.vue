<template>
    <span
        data-slot="context-menu-shortcut"
        :class="cn('text-muted-foreground ml-auto text-xs tracking-widest', props.class)">
        <slot />
    </span>
</template>

<script lang="ts" setup>
import type { HTMLAttributes } from 'vue';
import { cn } from '../../support/classNames';

const props = defineProps<{
    class?: HTMLAttributes['class'];
}>();
</script>
