import type { ScreenOrientation } from './useClient';
import type { MaybeRefOrGetter } from 'vue';
import {
    computed,
    hasInjectionContext,
    inject,
    toValue,
    shallowRef,
    onMounted,
    onScopeDispose,
    watch,
    getCurrentInstance,
} from 'vue';
import { miruOptionsKey } from '../miru';
import { useClient } from './useClient';

/** Default viewport thresholds in CSS pixels, including the legacy small-screen names. */
const defaultBreakpoints = Object.freeze({
    xxs: 364,
    xs: 576,
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    xxl: 1536,
});
type BreakpointMap = Readonly<Record<string, number>>;
type BreakpointValue = number | string | null;

interface BreakpointOptions {
    min?: BreakpointValue;
    /** Exclusive upper bound: max=md matches widths below md. */
    max?: BreakpointValue;
    orientation?: ScreenOrientation | null;
    breakpoints?: BreakpointMap;
    /** Deterministic initial viewport, used on both server and initial client render. */
    ssrWidth?: number;
    ssrHeight?: number;
}

/**
 * Resolve reactive viewport rules using local, app-configured or default thresholds.
 * @param options
 * @returns
 */
function useBreakpoint(options: MaybeRefOrGetter<BreakpointOptions> = {}) {
    const config = hasInjectionContext() ? inject(miruOptionsKey, {}) : {};
    const client = useClient();
    const settings = computed(() => toValue(options));
    const cssBreakpoints = shallowRef<BreakpointMap>({});

    /**
     * Read resolved theme token values from the current document.
     */
    function readTokens() {
        if (typeof document === 'undefined') {
            return;
        }
        const style = getComputedStyle(document.documentElement);
        const fontSize = Number.parseFloat(style.fontSize) || 16;
        const values: Record<string, number> = {};
        for (const name of Object.keys({
            ...defaultBreakpoints,
            ...config.breakpoints,
            ...settings.value.breakpoints,
        })) {
            const raw = style.getPropertyValue(`--ui-breakpoint-${name}`).trim();
            const match = raw.match(/^(\d+(?:\.\d+)?)(px|rem)?$/);
            if (match) {
                values[name] = Number(match[1]) * (match[2] === 'rem' ? fontSize : 1);
            }
        }
        cssBreakpoints.value = values;
    }
    let observer: MutationObserver | undefined;

    /**
     * Observe theme changes and refresh the resolved token values.
     */
    function observeTokens() {
        readTokens();
        observer = new MutationObserver(readTokens);
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class', 'style', 'data-theme'],
        });
        observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    }
    if (getCurrentInstance()) {
        onMounted(observeTokens);
    } else if (typeof document !== 'undefined') {
        observeTokens();
    }
    onScopeDispose(() => observer?.disconnect(), true);
    watch(() => client.screen.width, readTokens);
    const breakpoints = computed(() => ({
        ...defaultBreakpoints,
        ...cssBreakpoints.value,
        ...config.breakpoints,
        ...settings.value.breakpoints,
    }));
    const width = computed(() =>
        client.isSupported.value ? client.screen.width : (settings.value.ssrWidth ?? 0),
    );
    const height = computed(() =>
        client.isSupported.value ? client.screen.height : (settings.value.ssrHeight ?? 0),
    );
    const orientation = computed<ScreenOrientation | undefined>(() =>
        width.value && height.value
            ? width.value > height.value
                ? 'landscape'
                : 'portrait'
            : undefined,
    );
    const ready = computed(() => client.isSupported.value || settings.value.ssrWidth !== undefined);

    /**
     * Resolve a named threshold; reject misspellings instead of silently matching everything.
     * @param value
     * @returns
     * @throws {RangeError}
     */
    function resolve(value: BreakpointValue): number {
        const result =
            typeof value === 'number'
                ? value
                : value === null
                  ? 0
                  : (breakpoints.value as BreakpointMap)[value];
        if (result === undefined || !Number.isFinite(result) || result < 0) {
            throw new RangeError(`Unknown or invalid breakpoint: ${String(value)}`);
        }
        return result;
    }

    /**
     * Check whether the ready viewport width falls between the supplied bounds.
     * @param min
     * @param max
     * @returns
     */
    function between(min?: BreakpointValue, max?: BreakpointValue): boolean {
        return (
            ready.value &&
            (min == null || width.value >= resolve(min)) &&
            (max == null || width.value < resolve(max))
        );
    }
    const matches = computed(
        () =>
            between(settings.value.min, settings.value.max) &&
            (!settings.value.orientation || orientation.value === settings.value.orientation),
    );
    const current = computed(() =>
        ready.value
            ? Object.entries(breakpoints.value)
                  .filter(([, threshold]) => width.value >= threshold)
                  .sort((a, b) => b[1] - a[1])[0]?.[0]
            : undefined,
    );

    return {
        /**
         * Release the resources owned by this instance.
         */
        dispose: () => {
            observer?.disconnect();
            client.dispose();
        },
        matches,
        width,
        height,
        orientation,
        current,
        breakpoints,
        ready,
        resolve,
        between,
        /**
         * Track whether the viewport meets the supplied minimum breakpoint.
         * @param value
         * @returns
         */
        greaterOrEqual: (value: BreakpointValue) => computed(() => between(value)),
        /**
         * Track whether the viewport is below the supplied breakpoint.
         * @param value
         * @returns
         */
        smaller: (value: BreakpointValue) => computed(() => between(undefined, value)),
    };
}

export { defaultBreakpoints, useBreakpoint };
export type { BreakpointMap, BreakpointValue, BreakpointOptions };
