import type { I18nChoiceTranslator, I18nParameters, I18nTranslator } from '../plugins/i18n';
import type { MaybeRefOrGetter } from 'vue';
import {
    computed,
    getCurrentInstance,
    getCurrentScope,
    inject,
    onServerPrefetch,
    provide,
    shallowRef,
    toValue,
    watch,
} from 'vue';
import { loadLocale } from '../locales';
import { createI18nContext, normalizeLocale, translateI18n, i18nKey } from '../plugins/i18n';
export { loadLocale } from '../locales';
export type {
    I18nAdapter,
    I18nOptions,
    I18nTranslator,
    I18nChoiceTranslator,
    I18nMessages,
    I18nParameters,
} from '../plugins/i18n';

/**
 * App-local defaults and nearest-provider overrides, including host i18n adapters.
 * @param override
 * @returns
 */
export function useI18n(override?: MaybeRefOrGetter<string | undefined>) {
    const context = inject(i18nKey, undefined) ?? createI18nContext();
    const locale = computed(() => normalizeLocale(toValue(override) || context.locale.value));
    const error = shallowRef<unknown>();
    const ready = computed(() =>
        Promise.all([loadLocale(locale.value), loadLocale(context.fallbackLocale.value)]).then(
            () => undefined,
        ),
    );

    /**
     * Observe dictionary loading without allowing an outdated failure to replace current state.
     * @param request
     */
    function observeLoading(request: Promise<void>): void {
        error.value = undefined;
        void request.catch((cause: unknown) => {
            if (request === ready.value) {
                error.value = cause;
            }
        });
    }
    if (getCurrentScope()) {
        watch(ready, observeLoading, { immediate: true, flush: 'sync' });
    } else {
        observeLoading(ready.value);
    }
    if (getCurrentInstance()) {
        onServerPrefetch(() => ready.value);
    }

    /**
     * Translate a message using the active locale and replacements.
     * @param key
     * @param parameters
     * @returns
     */
    function trans(key: string, parameters: I18nParameters = {}): string {
        const activeLocale = locale.value;
        const result = context.translate.value?.(key, parameters, activeLocale);
        return result !== undefined && result !== key
            ? result
            : translateI18n(activeLocale, key, parameters, {
                  messages: context.messages.value,
                  fallbackLocale: context.fallbackLocale.value,
              });
    }

    /**
     * Translate a pluralized message using the supplied count.
     * @param key
     * @param count
     * @param parameters
     * @returns
     */
    function transChoice(key: string, count: number, parameters: I18nParameters = {}): string {
        const values = { ...parameters, count };
        const result = context.translateChoice.value?.(key, count, values, locale.value);
        if (result !== undefined && result !== key) {
            return result;
        }
        const parts = trans(key, values).split('|');
        return (parts.length === 1 ? parts[0]! : parts[count === 1 ? 0 : 1]!).trim();
    }
    return { locale, ready, error, trans, transChoice, t: trans, tc: transChoice };
}

/**
 * Provide reactive overrides without replacing inherited dictionaries or host adapters.
 * @param value
 * @param getTranslator
 * @param getChoiceTranslator
 * @returns
 */
export function provideI18nLocale(
    value: MaybeRefOrGetter<string | undefined>,
    getTranslator?: () => I18nTranslator | undefined,
    getChoiceTranslator?: () => I18nChoiceTranslator | undefined,
) {
    const inherited = inject(i18nKey, undefined) ?? createI18nContext();
    const locale = computed(() => normalizeLocale(toValue(value) || inherited.locale.value));
    provide(i18nKey, {
        ...inherited,
        locale,
        translate: computed(() => getTranslator?.() ?? inherited.translate.value),
        translateChoice: computed(() => getChoiceTranslator?.() ?? inherited.translateChoice.value),
    });
    return locale;
}
