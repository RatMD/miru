import type {
    AppBarOrientation,
    AppBarShape,
    AppBarTone,
    AppBarVariant,
} from '../components/app-bar/types';
import type { Component, ComputedRef, InjectionKey, MaybeRefOrGetter, Ref } from 'vue';
import {
    computed,
    getCurrentInstance,
    inject,
    onMounted,
    onScopeDispose,
    provide,
    shallowRef,
    toValue,
} from 'vue';

export interface AppBarAction {
    key: string;
    /** Use unref, not toValue: functional Vue components must not be called as getters. */
    icon: Component | Ref<Component>;
    /** A localized label or a getter that follows the application's locale. */
    label: MaybeRefOrGetter<string>;
    /**
     * Handle click events for use floating app bar.
     * @returns
     */
    onClick?: () => void | Promise<void>;
    disabled?: MaybeRefOrGetter<boolean>;
    loading?: MaybeRefOrGetter<boolean>;
    tone?: AppBarTone;
}

/** Router-independent state; the host renders actions and owns all business behavior. */
export interface AppBarConfig {
    variant: AppBarVariant;
    primary: AppBarAction;
    left?: readonly AppBarAction[];
    right?: readonly AppBarAction[];
    auxiliaryStart?: AppBarAction;
    auxiliaryEnd?: AppBarAction;
    shape?: AppBarShape;
    appearance?: 'solid' | 'gradient';
    gradientTone?: AppBarTone;
    orientation?: AppBarOrientation;
    bordered?: boolean;
    animated?: boolean;
    auxiliaryPosition?: 'adjacent' | 'edge';
}

export type AppBarSource = MaybeRefOrGetter<AppBarConfig | null>;

/**
 * Release the temporary app-bar layer once.
 */
export type AppBarRelease = () => void;

export interface AppBarController {
    current: ComputedRef<AppBarConfig | null>;
    /** Stable while only labels/disabled values change, new for each set/push/pop or layout change. */
    transitionKey: ComputedRef<string>;
    depth: ComputedRef<number>;
    /**
     * Set page state and discard temporary layers from the previous page.
     * @param source
     */
    set: (source: AppBarSource) => void;
    /**
     * Returns an idempotent release function that removes only its own layer.
     * @param source
     * @returns
     */
    push: (source: AppBarSource) => AppBarRelease;
    /**
     * Remove the most recent temporary app-bar layer.
     */
    pop: () => void;
    /**
     * Remove all temporary app-bar layers.
     */
    clear: () => void;
    /**
     * Restore the initial value and interaction state.
     */
    reset: () => void;
}

interface Entry {
    id: number;
    source: AppBarSource;
}

/**
 * Create an isolated controller, also usable without Vue injection in a host adapter.
 * @param initial
 * @returns
 */
export function createAppBarController(initial: AppBarSource = null): AppBarController {
    let sequence = 0;

    /**
     * Assign a stable sequence identifier to an app-bar source.
     * @param source
     * @returns
     */
    const entry = (source: AppBarSource): Entry => ({ id: ++sequence, source });
    const base = shallowRef(entry(initial));
    const layers = shallowRef<readonly Entry[]>([]);
    const active = computed(() => layers.value.at(-1) ?? base.value);
    const current = computed<AppBarConfig | null>(() => toValue(active.value.source));
    const transitionKey = computed(() => `${active.value.id}:${current.value?.variant ?? 'empty'}`);
    const depth = computed(() => layers.value.length);

    /**
     * Store the supplied value in the current state container.
     * @param source
     */
    function set(source: AppBarSource): void {
        base.value = entry(source);
        layers.value = [];
    }

    /**
     * Append an item to the current queue or collection.
     * @param source
     * @returns
     */
    function push(source: AppBarSource): AppBarRelease {
        const layer = entry(source);
        layers.value = [...layers.value, layer];
        return (): void => {
            layers.value = layers.value.filter((candidate) => candidate.id !== layer.id);
        };
    }
    return {
        current,
        transitionKey,
        depth,
        set,
        push,
        /**
         * Remove and return the most recent queued item.
         */
        pop: (): void => {
            layers.value = layers.value.slice(0, -1);
        },
        /**
         * Clear the current value or stored state.
         * @returns
         */
        clear: (): void => set(null),
        /**
         * Restore the initial value and interaction state.
         * @returns
         */
        reset: (): void => set(initial),
    };
}

const appBarKey: InjectionKey<AppBarController> = Symbol('AppBarController');

/**
 * Provide once in a layout. Nested providers and separate apps never share controller state.
 * @param initial
 * @returns
 * @throws {Error}
 */
export function provideAppBar(initial: AppBarSource = null): AppBarController {
    if (!getCurrentInstance()) {
        throw new Error('provideAppBar must be called during component setup.');
    }
    const controller = createAppBarController(initial);
    provide(appBarKey, controller);
    return controller;
}

/**
 * Consume the nearest controller, optionally registering a page-owned temporary configuration.
 * @param source
 * @returns
 * @throws {Error}
 */
export function useAppBar(source?: AppBarSource): AppBarController {
    const controller = inject(appBarKey, undefined);
    if (!controller) {
        throw new Error('useAppBar requires an ancestor calling provideAppBar.');
    }
    if (source !== undefined) {
        let release: AppBarRelease | undefined;
        onMounted(() => {
            release = controller.push(source);
        });
        onScopeDispose(() => release?.());
    }
    return controller;
}
