import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { renderToString } from '@vue/server-renderer';
import { createServer } from 'vite';
import { afterEach, beforeEach, test } from 'vitest';
import { createSSRApp, h, nextTick, ref } from 'vue';

let server;
let messages;
let loadLocale;
let createMiruI18n;
let translateI18n;
let useI18n;

beforeEach(async () => {
    server = await createServer({
        configFile: false,
        plugins: [vue()],
        root: fileURLToPath(new URL('..', import.meta.url)),
        server: { middlewareMode: true, hmr: false },
        appType: 'custom',
    });
    ({ messages, loadLocale } = await server.ssrLoadModule('/src/locales/index.ts'));
    ({ createMiruI18n, translateI18n } = await server.ssrLoadModule('/src/plugins/i18n.ts'));
    ({ useI18n } = await server.ssrLoadModule('/src/composables/useI18n.ts'));
});
afterEach(async () => {
    await server?.close();
});

test('English is immediately available without loading German', async () => {
    assert.deepEqual(Object.keys(messages), ['en']);
    assert.equal(translateI18n('en-GB', 'common.actions.close'), 'Close');
    await loadLocale('en-GB');
    await loadLocale('unsupported-language');
    assert.deepEqual(Object.keys(messages), ['en']);
});

test('regional German requests share a load and populate only the base dictionary', async () => {
    const first = loadLocale('de-DE');
    assert.equal(first, loadLocale('de_AT'));
    await first;
    assert.deepEqual(Object.keys(messages).sort(), ['de', 'en']);
    assert.equal(translateI18n('de-AT', 'common.actions.close'), 'Schließen');
});

test('reactive locale changes preserve regional overrides and synchronize readiness', async () => {
    const locale = ref('en-GB');
    const app = createSSRApp({});
    app.use(
        createMiruI18n({
            locale,
            messages: { 'de-AT': { common: { actions: { close: 'Zumachen' } } } },
        }),
    );
    const state = app.runWithContext(() => useI18n());
    assert.equal(state.t('common.actions.close'), 'Close');
    locale.value = 'de-AT';
    await state.ready.value;
    await nextTick();
    assert.equal(state.t('common.actions.close'), 'Zumachen');
    assert.equal(state.error.value, undefined);
    locale.value = 'en';
    await state.ready.value;
    assert.equal(state.t('common.actions.close'), 'Close');
});

test('server rendering waits for a local language override without changing another app', async () => {
    assert.deepEqual(Object.keys(messages), ['en']);
    /**
     * Create an isolated application with a component-local language override.
     * @param locale
     * @returns
     */
    function application(locale) {
        return createSSRApp({
            /**
             * Read the component locale and render its translated label.
             * @returns
             */
            setup() {
                const state = useI18n(locale);
                return () => h('span', state.t('common.actions.close'));
            },
        });
    }
    const [german, english] = await Promise.all([
        renderToString(application('de-DE')),
        renderToString(application('en-GB')),
    ]);
    assert.equal(german, '<span>Schließen</span>');
    assert.equal(english, '<span>Close</span>');
    assert.ok(messages.de);
});
