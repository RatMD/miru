import {
    getCurrentInstance,
    getCurrentScope,
    onMounted,
    onScopeDispose,
    readonly,
    shallowRef,
} from 'vue';

export interface StorageOptions {
    prefix?: string;
    session?: boolean;
    /** An explicit engine can also be used outside a browser. */
    storage?: Storage;
    window?: Window | null;
    /**
     * Handle error events for use storage.
     * @param error
     */
    onError?: (error: Error) => void;
}

/**
 * Handle a change to the synchronized storage state.
 * @param value
 * @param oldValue
 * @param key
 */
export type StorageChangeCallback = (value: unknown, oldValue: unknown, key: string) => void;

// Notify other instances in this tab; native storage events only arrive in other documents.
const subscribers = new WeakMap<Storage, Set<() => void>>();

/**
 * A namespaced reactive store. Browser storage is read after mount in component setup.
 * @param prefix
 * @param session
 * @returns
 */
export function useStorage(prefix?: string, session?: boolean): ReturnType<typeof createStorage>;

/**
 * Create reactive state synchronized with browser storage.
 * @param options
 * @returns
 */
export function useStorage(options?: StorageOptions): ReturnType<typeof createStorage>;

/**
 * Create reactive state synchronized with browser storage.
 * @param prefixOrOptions
 * @param session
 * @returns
 */
export function useStorage(prefixOrOptions: string | StorageOptions = 'miru', session = false) {
    return createStorage(
        typeof prefixOrOptions === 'string'
            ? { prefix: prefixOrOptions, session }
            : prefixOrOptions,
    );
}

/**
 * Create a storage implementation for the current environment.
 * @param options
 * @returns
 */
function createStorage(options: StorageOptions) {
    const prefix = (options.prefix ?? 'miru').replace(/:+$/, '');
    const namespace = prefix ? `${prefix}:` : '';
    const host =
        options.window === undefined
            ? typeof window === 'undefined'
                ? null
                : window
            : options.window;
    const data = shallowRef<Record<string, unknown>>(Object.create(null));
    const error = shallowRef<Error | null>(null);
    const persistent = shallowRef(false);
    const memory = new Map<string, string>();
    const listeners = new Set<StorageChangeCallback>();
    let engine: Storage | undefined;
    let stopSync: (() => void) | undefined;
    let initialized = false;
    let disposed = false;

    /**
     * Reject the pending operation with its failure details.
     * @param reason
     */
    function fail(reason: unknown) {
        error.value = reason instanceof Error ? reason : new Error(String(reason));
        options.onError?.(error.value);
    }

    /**
     * Decode the stored representation into its usable value.
     * @param raw
     * @returns
     */
    function decode(raw: string): unknown {
        try {
            return JSON.parse(raw);
        } catch {
            return raw;
        }
    }

    /**
     * Remove the configured namespace prefix from a storage key.
     * @param key
     * @returns
     */
    function keyName(key: string) {
        return namespace && key.startsWith(namespace) ? key.slice(namespace.length) : key;
    }

    /**
     * Refresh the current data or derived state.
     */
    function refresh() {
        if (disposed) {
            return;
        }
        const next: Record<string, unknown> = Object.create(null);
        try {
            const keys = engine
                ? Array.from({ length: engine.length }, (_, i) => engine!.key(i)).filter(
                      (key): key is string => key !== null,
                  )
                : [...memory.keys()];
            for (const key of keys) {
                if (!key.startsWith(namespace)) {
                    continue;
                }
                const raw = engine ? engine.getItem(key) : memory.get(key);
                if (raw != null) {
                    next[key.slice(namespace.length)] = decode(raw);
                }
            }
            const previous = data.value;
            data.value = next;
            for (const key of new Set([...Object.keys(previous), ...Object.keys(next)])) {
                if (JSON.stringify(previous[key]) !== JSON.stringify(next[key])) {
                    for (const callback of listeners) {
                        callback(next[key] ?? null, previous[key] ?? null, key);
                    }
                }
            }
        } catch (reason) {
            fail(reason);
        }
    }

    /**
     * Start the requested operation and initialize its state.
     */
    function start() {
        if (initialized || disposed) {
            return;
        }
        initialized = true;
        try {
            engine =
                options.storage ??
                (host ? (options.session ? host.sessionStorage : host.localStorage) : undefined);
            persistent.value = !!engine;
        } catch (reason) {
            fail(reason);
        }
        if (engine) {
            let callbacks = subscribers.get(engine);
            if (!callbacks) {
                subscribers.set(engine, (callbacks = new Set()));
            }
            callbacks.add(refresh);

            /**
             * Synchronize reactive state after a storage event.
             * @param event
             */
            const onStorage = (event: StorageEvent) => {
                if (
                    event.storageArea === engine &&
                    (event.key === null || event.key.startsWith(namespace))
                ) {
                    refresh();
                }
            };
            host?.addEventListener('storage', onStorage);
            stopSync = () => {
                callbacks.delete(refresh);
                host?.removeEventListener('storage', onStorage);
            };
        }
        refresh();
    }

    /**
     * Clear storage errors and notify subscribers or refresh local state.
     */
    function changed() {
        error.value = null;
        if (engine) {
            for (const callback of subscribers.get(engine) ?? []) {
                callback();
            }
        } else {
            refresh();
        }
    }

    /**
     * Read a stored value or return the supplied fallback.
     * @param key
     * @param fallback
     * @returns
     */
    function get<T = unknown>(key: string, fallback: T | null = null): T | null {
        return Object.hasOwn(data.value, keyName(key)) ? (data.value[keyName(key)] as T) : fallback;
    }

    /**
     * Check whether the requested storage key is present.
     * @param key
     * @returns
     */
    function has(key: string) {
        return Object.hasOwn(data.value, keyName(key));
    }

    /**
     * Store the supplied value in the current state container.
     * @param key
     * @param value
     * @returns
     * @throws {TypeError}
     */
    function set(key: string, value: unknown): boolean {
        if (disposed) {
            return false;
        }
        start();
        try {
            const raw = JSON.stringify(value);
            if (raw === undefined) {
                throw new TypeError('Storage values must be JSON serializable.');
            }
            const fullKey = namespace + keyName(key);
            if (engine) {
                engine.setItem(fullKey, raw);
            } else {
                memory.set(fullKey, raw);
            }
            changed();
            return true;
        } catch (reason) {
            fail(reason);
            return false;
        }
    }

    /**
     * Remove the selected item and update the collection.
     * @param key
     * @returns
     */
    function remove(key: string): boolean {
        if (disposed) {
            return false;
        }
        start();
        try {
            const fullKey = namespace + keyName(key);
            if (engine) {
                engine.removeItem(fullKey);
            } else {
                memory.delete(fullKey);
            }
            changed();
            return true;
        } catch (reason) {
            fail(reason);
            return false;
        }
    }

    /**
     * Clear the current value or stored state.
     * @returns
     */
    function clear(): boolean {
        if (disposed) {
            return false;
        }
        start();
        refresh();
        return Object.keys(data.value).map(remove).every(Boolean);
    }

    /**
     * Register a listener and retain its cleanup callback.
     * @param callback
     * @returns
     */
    function listen(callback: StorageChangeCallback) {
        if (disposed) {
            return () => {};
        }
        listeners.add(callback);
        return () => {
            listeners.delete(callback);
        };
    }

    /**
     * Subscribe to messages from the requested source.
     * @param key
     * @param callback
     * @returns
     */
    function listenTo(key: string, callback: StorageChangeCallback) {
        return listen((value, oldValue, changedKey) => {
            if (changedKey === keyName(key)) {
                callback(value, oldValue, changedKey);
            }
        });
    }

    /**
     * Release the resources owned by this instance.
     */
    function dispose() {
        disposed = true;
        stopSync?.();
        listeners.clear();
    }
    if (getCurrentInstance()) {
        onMounted(start);
    } else {
        start();
    }
    if (getCurrentScope()) {
        onScopeDispose(dispose);
    }
    return {
        data: readonly(data),
        error: readonly(error),
        isPersistent: readonly(persistent),
        get,
        set,
        has,
        exists: has,
        remove,
        delete: remove,
        unset: remove,
        clear,
        /**
         * Return a shallow copy of the current storage values.
         * @returns
         */
        all: () => ({ ...data.value }),
        listen,
        listenTo,
        refresh,
        dispose,
    };
}
