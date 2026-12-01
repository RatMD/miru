import type {
    ToastContent,
    ToastId,
    ToastNotification,
    ToastOptions,
    ToastPromiseHandle,
    ToastPromiseOptions,
    ToastType,
} from './types';
import type { GlobalToastManager } from 'reka-ui';
import type { Component } from 'vue';
import { createToastManager } from 'reka-ui';
import { isVNode } from 'vue';

export interface ToastRecord {
    notification: ToastNotification;
    custom?: Component;
    closed: boolean;
    reason: 'dismiss' | 'auto';
}
interface ToastChannel {
    manager: GlobalToastManager<ToastRecord>;
    records: Map<string, ToastRecord>;
    hosts: number;
    /**
     * Read the default options for the requested toaster.
     * @returns
     */
    defaults?: () => ToastOptions | undefined;
}
const channels = new Map<string | undefined, ToastChannel>();
let sequence = 0;

/**
 * Resolve the shared broadcast channel for a storage key.
 * @param id
 * @returns
 */
function channelFor(id?: string): ToastChannel {
    let channel = channels.get(id);
    if (!channel) {
        channel = { manager: createToastManager<ToastRecord>(), records: new Map(), hosts: 0 };
        channels.set(id, channel);
    }
    return channel;
}

/**
 * Internal: one Reka provider/store per named Miru host.
 * @param id
 * @param defaults
 * @returns
 */
export function acquireToastChannel(id?: string, defaults?: () => ToastOptions | undefined) {
    if (typeof window === 'undefined') {
        return {
            manager: createToastManager<ToastRecord>(),
            /**
             * Release the resource retained by the current operation.
             */
            release: () => {},
        };
    }
    const channel = channelFor(id);
    channel.defaults = defaults;
    channel.hosts++;
    return {
        manager: channel.manager,
        /**
         * Release the resource retained by the current operation.
         */
        release: () => {
            if (--channel.hosts === 0) {
                channel.records.clear();
                if (channels.get(id) === channel) {
                    channels.delete(id);
                }
            }
        },
    };
}

/**
 * Convert primitive notification content to displayable text.
 * @param value
 * @returns
 */
function plain(value: ToastContent | undefined) {
    return typeof value === 'string' || typeof value === 'number' ? String(value) : undefined;
}

/**
 * Remove undefined properties while preserving explicit values.
 * @param value
 * @returns
 */
function defined<T extends object>(value: T): Partial<T> {
    return Object.fromEntries(
        Object.entries(value).filter(([, entry]) => entry !== undefined),
    ) as Partial<T>;
}

/**
 * Map a notification record to its rendered toast properties.
 * @param record
 * @returns
 */
function payload(record: ToastRecord) {
    const item = record.notification;
    return {
        title: plain(item.title),
        description: plain(item.description),
        status: item.type,
        duration: item.duration,
        data: record,
    };
}

/**
 * Publish the current value to its subscribers.
 * @param type
 * @param title
 * @param options
 * @param custom
 * @returns
 */
function publish(
    type: ToastType,
    title: ToastContent,
    options: ToastOptions = {},
    custom?: Component,
): ToastId {
    const id = options.id ?? `miru-toast-${++sequence}`;
    // Never retain module-level notification data between SSR requests.
    if (typeof window === 'undefined') {
        return id;
    }
    const channel = channelFor(options.toasterId);
    const key = String(id);
    const previous = channel.records.get(key);
    const record: ToastRecord = {
        notification: {
            ...(!previous?.closed ? previous?.notification : {}),
            ...defined(options),
            id,
            title,
            type,
        },
        custom,
        closed: false,
        reason: 'auto',
    };
    channel.records.set(key, record);
    channel.manager.add({
        id: key,
        ...payload(record),
        /**
         * Handle close events for toast.
         */
        onClose: () => {
            const current = channel.records.get(key);
            if (!current || current.closed) {
                return;
            }
            current.closed = true;
            const notification = {
                ...channel.defaults?.(),
                ...defined(current.notification),
            } as ToastNotification;
            (current.reason === 'auto' ? notification.onAutoClose : notification.onDismiss)?.(
                notification,
            );
        },
        /**
         * Handle remove events for toast.
         */
        onRemove: () => {
            if (channel.records.get(key)?.closed) {
                channel.records.delete(key);
            }
        },
    });
    return id;
}

/**
 * Update the nested value at the requested path.
 * @param channel
 * @param id
 * @param patch
 */
function updateIn(channel: ToastChannel, id: ToastId, patch: ToastOptions & { type?: ToastType }) {
    const key = String(id),
        previous = channel.records.get(key);
    if (!previous || previous.closed) {
        return;
    }
    const record = {
        ...previous,
        notification: { ...previous.notification, ...defined(patch), id: previous.notification.id },
    };
    channel.records.set(key, record);
    // add(existing id) restarts the lifetime, including loading -> success updates.
    channel.manager.add({ id: key, ...payload(record) });
}

/**
 * Apply the supplied update to the current state.
 * @param id
 * @param patch
 * @returns
 */
function update(id: ToastId, patch: ToastOptions & { type?: ToastType }) {
    for (const channel of channels.values()) {
        if (patch.toasterId !== undefined && channel !== channels.get(patch.toasterId)) {
            continue;
        }
        updateIn(channel, id, patch);
    }
    return id;
}

/**
 * Dismiss the active notification or interface.
 * @param id
 * @returns
 */
function dismiss(id?: ToastId) {
    for (const channel of channels.values()) {
        for (const [key, record] of channel.records) {
            if (id === undefined || key === String(id)) {
                record.reason = 'dismiss';
            }
        }
        channel.manager.close(id === undefined ? undefined : String(id));
    }
    return id;
}

/**
 * Internal: dismiss only notifications belonging to a configured host.
 * @param toasterId
 * @param id
 * @returns
 */
export function dismissToastFrom(toasterId: string | undefined, id?: ToastId) {
    const channel = channels.get(toasterId);
    if (channel) {
        for (const [key, record] of channel.records) {
            if (id === undefined || key === String(id)) {
                record.reason = 'dismiss';
            }
        }
        channel.manager.close(id === undefined ? undefined : String(id));
    }
    return id;
}

/**
 * Internal: classify a user interaction before Reka closes the managed toast.
 * @param toasterId
 * @param id
 */
export function markToastDismissed(toasterId: string | undefined, id: ToastId) {
    const record = channels.get(toasterId)?.records.get(String(id));
    if (record) {
        record.reason = 'dismiss';
    }
}

/**
 * Resolve the current component state from its inputs.
 * @param state
 * @param value
 * @returns
 */
async function resolveState<T>(
    state: ToastPromiseOptions<T>['success'],
    value: T,
): Promise<ToastOptions | undefined> {
    if (state === undefined) {
        return undefined;
    }
    const resolved = typeof state === 'function' ? await state(value) : state;
    return typeof resolved === 'object' &&
        resolved !== null &&
        !Array.isArray(resolved) &&
        !isVNode(resolved)
        ? { ...resolved, title: resolved.message ?? resolved.title }
        : { title: resolved as ToastContent };
}

/**
 * Display loading feedback and replace it when the task resolves or rejects.
 * @param task
 * @param options
 * @returns
 */
function promise<T>(
    task: Promise<T> | (() => Promise<T>),
    options: ToastPromiseOptions<T>,
): ToastPromiseHandle<T> {
    const id = publish('loading', options.loading ?? '', options);
    const channel = typeof window === 'undefined' ? undefined : channels.get(options.toasterId);
    const operation = Promise.resolve()
        .then(() => (typeof task === 'function' ? task() : task))
        .then(
            async (value) => {
                const state = await resolveState(options.success, value);
                if (channel) {
                    if (state) {
                        updateIn(channel, id, { ...state, type: 'success' });
                    } else {
                        const record = channel.records.get(String(id));
                        if (record) {
                            record.reason = 'dismiss';
                        }
                        channel.manager.close(String(id));
                    }
                }
                return value;
            },
            async (cause) => {
                const state = await resolveState(options.error, cause);
                if (channel) {
                    if (state) {
                        updateIn(channel, id, { ...state, type: 'error' });
                    } else {
                        const record = channel.records.get(String(id));
                        if (record) {
                            record.reason = 'dismiss';
                        }
                        channel.manager.close(String(id));
                    }
                }
                throw cause;
            },
        )
        .finally(options.finally);
    // Fire-and-forget notifications must not create an unhandled rejection.
    // Awaiting the returned promise / unwrap() still returns or throws the original result.
    void operation.catch(() => {
        if (channel?.records.get(String(id))?.notification.type === 'loading') {
            channel.manager.close(String(id));
        }
    });
    return Object.assign(operation, {
        id,
        /**
         * Resolve the underlying value from its wrapper.
         * @returns
         */
        unwrap: () => operation,
    });
}

/**
 * Publish a message notification using the current toaster options.
 * @param title
 * @param options
 * @returns
 */
const message = (title: ToastContent, options?: ToastOptions) => publish('message', title, options);
export const toast = Object.assign(message, {
    message,
    /**
     * Publish a success notification using the current toaster options.
     * @param title
     * @param options
     * @returns
     */
    success: (title: ToastContent, options?: ToastOptions) => publish('success', title, options),
    /**
     * Publish a info notification using the current toaster options.
     * @param title
     * @param options
     * @returns
     */
    info: (title: ToastContent, options?: ToastOptions) => publish('info', title, options),
    /**
     * Publish a warning notification using the current toaster options.
     * @param title
     * @param options
     * @returns
     */
    warning: (title: ToastContent, options?: ToastOptions) => publish('warning', title, options),
    /**
     * Publish a error notification using the current toaster options.
     * @param title
     * @param options
     * @returns
     */
    error: (title: ToastContent, options?: ToastOptions) => publish('error', title, options),
    /**
     * Publish a loading notification using the current toaster options.
     * @param title
     * @param options
     * @returns
     */
    loading: (title: ToastContent, options?: ToastOptions) => publish('loading', title, options),
    /**
     * Publish a notification rendered by a custom component.
     * @param component
     * @param options
     * @returns
     */
    custom: (component: Component, options?: ToastOptions) =>
        publish('message', options?.title ?? '', options, component),
    promise,
    update,
    dismiss,
    /**
     * Return the active notifications for the requested toaster.
     * @returns
     */
    getActiveToasts: () =>
        [...channels.values()].flatMap((channel) =>
            [...channel.records.values()]
                .filter((record) => !record.closed)
                .map((record) => ({ ...record.notification })),
        ),
});
