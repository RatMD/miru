import type { PageToast } from '../composables/useToast';
import type {
    FormAdapter,
    FormAdapterResult,
    MiruAdapter,
    NavigationAdapter,
} from '../types/adapters';
import type { RequestPayload, VisitOptions } from '@inertiajs/core';
import { Link, router, usePage } from '@inertiajs/vue3';

type InertiaVisitOptions = Omit<
    VisitOptions,
    'method' | 'data' | 'onSuccess' | 'onError' | 'onCancel'
>;

export type InertiaFormOptions = InertiaVisitOptions;

declare module '../types/adapters' {
    interface FormAdapterOptions {
        inertia: InertiaVisitOptions;
    }
}

/**
 * Explicit optional entry point; the host application provides Inertia.
 * @param defaults
 * @returns
 */
export function createInertiaFormAdapter(defaults: InertiaFormOptions = {}): FormAdapter {
    return {
        /**
         * Submit the current payload through the configured adapter.
         * @param context
         * @returns
         */
        submit(context) {
            return new Promise<FormAdapterResult>((resolve, reject) => {
                let settled = false;

                /**
                 * Complete the pending operation once and ignore later results.
                 * @param result
                 */
                const settle = (result: FormAdapterResult) => {
                    if (!settled) {
                        settled = true;
                        resolve(result);
                    }
                };
                const options = { ...defaults, ...((context.options ?? {}) as InertiaFormOptions) };
                try {
                    router.visit(context.url, {
                        preserveState: 'errors',
                        ...options,
                        method: context.method,
                        data: context.payload as RequestPayload,
                        /**
                         * Handle before events for inertia.
                         * @param visit
                         * @returns
                         */
                        onBefore: (visit) => {
                            const result = options.onBefore?.(visit);
                            if (result === false) {
                                settle({
                                    status: 'error',
                                    source: 'transport',
                                    message: context.cancelledMessage,
                                });
                            }
                            return result;
                        },
                        /**
                         * Handle success events for inertia.
                         * @param page
                         */
                        onSuccess: (page) => {
                            settle({ status: 'success', result: page });
                        },
                        /**
                         * Handle error events for inertia.
                         * @param errors
                         */
                        onError: (errors) => {
                            settle({ status: 'error', source: 'server', errors });
                        },
                        /**
                         * Handle cancel events for inertia.
                         */
                        onCancel: () => {
                            settle({
                                status: 'error',
                                source: 'transport',
                                message: context.cancelledMessage,
                            });
                        },
                        /**
                         * Handle network error events for inertia.
                         * @param error
                         * @returns
                         */
                        onNetworkError: (error) => {
                            settle({
                                status: 'error',
                                source: 'transport',
                                message: error.message,
                            });
                            return options.onNetworkError?.(error);
                        },
                        /**
                         * Handle http exception events for inertia.
                         * @param event
                         * @returns
                         */
                        onHttpException: (event) => {
                            settle({
                                status: 'error',
                                source: 'transport',
                                message: context.unprocessedMessage,
                            });
                            return options.onHttpException?.(event);
                        },
                        /**
                         * Handle finish events for inertia.
                         * @param visit
                         */
                        onFinish: (visit) => {
                            settle({
                                status: 'error',
                                source: 'transport',
                                message: context.unprocessedMessage,
                            });
                            options.onFinish?.(visit);
                        },
                    });
                } catch (error) {
                    reject(error);
                }
            });
        },
    };
}

/**
 * Adapt Inertia navigation without exposing its runtime in Miru's core entry points.
 * @returns
 */
export function createInertiaNavigationAdapter(): NavigationAdapter {
    return {
        link: Link,
        /**
         * Navigate to the requested URL using the configured transport.
         * @param url
         * @param options
         */
        visit(url, options = {}) {
            router.visit(url, { ...options, data: options.data as RequestPayload });
        },
    };
}

interface UiPageProps {
    [key: string]: unknown;
    app?: { locale?: string; toasts?: PageToast[] };
}

/**
 * Supply Inertia transport, navigation and reactive page defaults to createMiru().
 * @param options
 * @returns
 */
export function inertiaAdapter(options: InertiaFormOptions = {}): MiruAdapter {
    const page = usePage<UiPageProps>();
    return {
        formAdapter: 'inertia',
        formAdapters: { inertia: createInertiaFormAdapter(options) },
        navigation: createInertiaNavigationAdapter(),
        /**
         * Read the locale supplied by the Inertia page.
         * @returns
         */
        locale: () => page.props?.app?.locale,
        /**
         * Read the notifications supplied by the Inertia page.
         * @returns
         */
        pageToasts: () => page.props?.app?.toasts,
    };
}
