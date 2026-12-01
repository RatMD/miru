import type {
    ToastContent,
    ToastId,
    ToastOptions,
    ToastType,
    ToastPromiseOptions,
} from '../components/toast/types';
import type { MaybeRefOrGetter } from 'vue';
import { toValue, watch } from 'vue';
import { toast, dismissToastFrom } from '../components/toast/toast';
export type PageToastStatus = 'info' | 'success' | 'warning' | 'error';
export interface PageToast {
    id: string;
    status: PageToastStatus;
    title: string;
    description: string | null;
    duration: number | null;
    closable: boolean;
}
export interface UseToastOptions {
    /** Default target for local notifications and page toasts; per-call toasterId overrides it. */
    toasterId?: MaybeRefOrGetter<string | undefined>;
    /** Pass a getter from the host's Inertia page; no application layout is assumed. */
    pageToasts?: MaybeRefOrGetter<readonly PageToast[] | undefined>;
    immediate?: boolean;
}

/**
 * Install once in a persistent layout to consume page toasts, or call anywhere for local notifications.
 * @param options
 * @returns
 */
export function useToast(options: UseToastOptions = {}) {
    const displayed = new Set<string>();

    /**
     * Run the fixture inside a configured Vue host application.
     * @param data
     * @returns
     */
    const withHost = (data: ToastOptions = {}) => ({
        toasterId: toValue(options.toasterId),
        ...data,
    });

    /**
     * Add a notification to the selected toaster.
     * @param item
     */
    function pushToast(item: PageToast): void {
        if (typeof window === 'undefined') {
            return;
        }
        const title = item.title.trim();
        if (!title) {
            return;
        }
        toast[item.status](
            title,
            withHost({
                id: item.id,
                description: item.description ?? undefined,
                duration: item.duration ?? Infinity,
                closeButton: item.closable,
                dismissible: item.closable,
            }),
        );
    }

    /**
     * Add host page notifications to the current toaster.
     * @param items
     */
    function pushPageToasts(items: readonly PageToast[] = toValue(options.pageToasts) ?? []): void {
        for (const item of items) {
            if (displayed.has(item.id) || !item.title.trim()) {
                continue;
            }
            displayed.add(item.id);
            pushToast(item);
            if (displayed.size > 500) {
                displayed.delete(displayed.values().next().value!);
            }
        }
    }
    if (options.pageToasts) {
        watch(
            () => toValue(options.pageToasts),
            (items) => pushPageToasts(items ?? []),
            { immediate: options.immediate ?? true, deep: true },
        );
    }
    return {
        pushToast,
        pushPageToasts,
        /**
         * Publish a success notification using the current toaster options.
         * @param title
         * @param data
         * @returns
         */
        success: (title: ToastContent, data?: ToastOptions) => toast.success(title, withHost(data)),
        /**
         * Publish a warning notification using the current toaster options.
         * @param title
         * @param data
         * @returns
         */
        warning: (title: ToastContent, data?: ToastOptions) => toast.warning(title, withHost(data)),
        /**
         * Publish a error notification using the current toaster options.
         * @param title
         * @param data
         * @returns
         */
        error: (title: ToastContent, data?: ToastOptions) => toast.error(title, withHost(data)),
        /**
         * Publish a info notification using the current toaster options.
         * @param title
         * @param data
         * @returns
         */
        info: (title: ToastContent, data?: ToastOptions) => toast.info(title, withHost(data)),
        /**
         * Publish a message notification using the current toaster options.
         * @param title
         * @param data
         * @returns
         */
        message: (title: ToastContent, data?: ToastOptions) => toast.message(title, withHost(data)),
        /**
         * Publish a loading notification using the current toaster options.
         * @param title
         * @param data
         * @returns
         */
        loading: (title: ToastContent, data?: ToastOptions) => toast.loading(title, withHost(data)),
        /**
         * Display task feedback using the configured toaster and promise options.
         * @param task
         * @param data
         * @returns
         */
        promise: <T>(task: Promise<T> | (() => Promise<T>), data: ToastPromiseOptions<T>) =>
            toast.promise(task, {
                ...data,
                toasterId: data.toasterId ?? toValue(options.toasterId),
            }),
        /**
         * Apply the supplied update to the current state.
         * @param id
         * @param data
         * @returns
         */
        update: (id: ToastId, data: ToastOptions & { type?: ToastType }) =>
            toast.update(id, { ...withHost(data), type: data.type }),
        /**
         * Dismiss the active notification or interface.
         * @param id
         * @returns
         */
        dismiss: (id?: ToastId) =>
            options.toasterId === undefined
                ? toast.dismiss(id)
                : dismissToastFrom(toValue(options.toasterId), id),
    };
}

/** Compatibility name for existing MIRU imports; supply pageToasts from the layout. */
export const useToaster = useToast;
