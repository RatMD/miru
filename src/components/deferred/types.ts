import type { Component } from 'vue';

interface DeferredLoadContext {
    signal: AbortSignal;
    attempt: number;
}

/**
 * Load deferred content while respecting cancellation.
 * @param context
 * @returns
 */
type DeferredLoader = (context: DeferredLoadContext) => Promise<Component | { default: Component }>;

export type { DeferredLoadContext, DeferredLoader };
