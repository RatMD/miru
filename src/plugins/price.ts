import type { ObjectDirective, WatchStopHandle } from 'vue';
import { watch } from 'vue';
export type PriceValue = number | string | null | undefined;

/**
 * Format a monetary value for the requested currency and locale.
 * @param value
 * @param isCents
 * @param locale
 * @param currency
 * @returns
 */
export function formatPrice(
    value: PriceValue,
    isCents = false,
    locale = 'de-DE',
    currency = 'EUR',
): string {
    if (value == null || value === '' || !Number.isFinite(Number(value))) {
        return '—';
    }
    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(value) / (isCents ? 100 : 1));
}

/**
 * Retain the latest binding and refresh unchanged values when the host locale changes.
 * @param locale
 * @param currency
 * @returns
 */
export function createPriceDirective(
    locale: () => string = () => 'de-DE',
    currency = 'EUR',
): ObjectDirective<HTMLElement, PriceValue> {
    type Binding = { value: PriceValue; modifiers: Record<string, boolean | undefined> };
    const elements = new WeakMap<HTMLElement, { binding: Binding; stop: WatchStopHandle }>();

    /**
     * Render the price example.
     * @param el
     * @param binding
     */
    const render = (el: HTMLElement, binding: Binding): void => {
        el.textContent = formatPrice(binding.value, !!binding.modifiers.cents, locale(), currency);
    };
    return {
        /**
         * Initialize the binding after its element is mounted.
         * @param el
         * @param binding
         */
        mounted(el, binding) {
            const state = {
                binding,
                /**
                 * Provide an initial cleanup callback before observation starts.
                 */
                stop: (() => {}) as WatchStopHandle,
            };
            state.stop = watch(locale, () => render(el, state.binding));
            elements.set(el, state);
            render(el, binding);
        },
        /**
         * Refresh the binding after its value changes.
         * @param el
         * @param binding
         */
        updated(el, binding) {
            const state = elements.get(el);
            if (state) {
                state.binding = binding;
            }
            render(el, binding);
        },
        /**
         * Release component resources before unmounting.
         * @param el
         */
        beforeUnmount(el) {
            elements.get(el)?.stop();
            elements.delete(el);
        },
    };
}
const directivePrice = createPriceDirective();
export { formatPrice as format, directivePrice, directivePrice as vPrice };
export default directivePrice;
