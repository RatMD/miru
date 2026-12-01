<template>
    <RadioGroupRoot
        :aria-readonly="isReadonly || undefined"
        @click.capture="guardReadonly"
        @keydown.capture="guardReadonly"
        v-slot="slotProps"
        data-slot="radio-group"
        :data-variant="variant"
        :class="
            cn(
                'flex gap-3',
                orientation === 'horizontal' ? 'flex-row flex-wrap' : 'flex-col',
                props.class,
            )
        "
        v-bind="forwarded"
        :required="!isReadonly && required">
        <slot v-bind="slotProps">
            <RadioBox
                v-for="option in options"
                :key="option.value"
                :value="option.value"
                :label="option.label"
                :variant="option.variant"
                :disabled="disabled || option.disabled"
                :aria-invalid="$attrs['aria-invalid']" />
        </slot>
    </RadioGroupRoot>
</template>

<script lang="ts" setup>
import type { InlineVariant } from '../inline-variants';
import type { RadioGroupRootEmits, RadioGroupRootProps } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { reactiveOmit } from '@vueuse/core';
import { RadioGroupRoot, useForwardPropsEmits } from 'reka-ui';
import { computed, provide } from 'vue';
import { cn } from '../../support/classNames';
import { useReadonlyField } from '../field/readonly';
import { RadioBox } from '../radiobox';
import { radioGroupSizeKey, radioGroupVariantKey } from '.';

const props = withDefaults(
    defineProps<
        RadioGroupRootProps & {
            class?: HTMLAttributes['class'];
            readonly?: boolean;
            variant?: InlineVariant;
            size?: 'sm' | 'default' | 'lg';
            options?: {
                value: string;
                label: string;
                disabled?: boolean;
                variant?: InlineVariant;
            }[];
        }
    >(),
    {
        variant: 'default',
        size: 'default',
        orientation: 'vertical',
        /**
         * Create an empty options collection.
         * @returns
         */
        options: () => [],
    },
);
provide(
    radioGroupSizeKey,
    computed(() => props.size),
);
provide(
    radioGroupVariantKey,
    computed(() => props.variant),
);
const { readonly: isReadonly, guard: guardReadonly } = useReadonlyField(() => props.readonly);
const emits = defineEmits<RadioGroupRootEmits>();

const delegatedProps = reactiveOmit(props, 'readonly', 'class', 'size', 'options', 'variant');

const forwarded = useForwardPropsEmits(delegatedProps, emits);
</script>
