<template>
    <p
        data-slot="item-description"
        :class="
            cn(
                'text-muted-foreground line-clamp-2 text-sm leading-normal font-normal text-balance',
                '[&>a:hover]:text-primary [&>a]:underline [&>a]:underline-offset-4',
                props.class,
            )
        ">
        <slot />
    </p>
</template>

<script lang="ts" setup>
import type { HTMLAttributes } from 'vue';
import { cn } from '../../support/classNames';

const props = defineProps<{
    class?: HTMLAttributes['class'];
}>();
</script>
