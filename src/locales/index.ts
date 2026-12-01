import type { I18nDictionary, I18nMessages } from '../plugins/i18n';
import { shallowReactive } from 'vue';
import en from './en';

/** Require matching message keys while allowing translated string values. */
export type LocaleDictionary<T = typeof en> = {
    readonly [K in keyof T]: T[K] extends string ? string : LocaleDictionary<T[K]>;
};

/** Loaded built-in dictionaries; English is available before asynchronous initialization. */
export const messages = shallowReactive<I18nMessages>({ en });

const loaders: Record<string, () => Promise<{ default: I18nDictionary }>> = {
    /**
     * Load the built-in German dictionary on demand.
     * @returns
     */
    de: () => import('./de'),
};
const pending = new Map<string, Promise<void>>();

/**
 * Load and cache a built-in dictionary, falling back from regional to base language identifiers.
 * @param locale
 * @returns
 * @throws {Error} When the dictionary module cannot be loaded.
 */
export function loadLocale(locale = 'en'): Promise<void> {
    const normalized = locale.replaceAll('_', '-').toLowerCase();
    const name = [normalized, normalized.split('-')[0]!].find(
        (candidate) => Object.hasOwn(messages, candidate) || Object.hasOwn(loaders, candidate),
    );
    if (!name || Object.hasOwn(messages, name)) {
        return Promise.resolve();
    }
    const active = pending.get(name);
    if (active) {
        return active;
    }
    const request = loaders[name]!()
        .then((module) => {
            messages[name] = module.default;
        })
        .finally(() => {
            pending.delete(name);
        });
    pending.set(name, request);
    return request;
}
