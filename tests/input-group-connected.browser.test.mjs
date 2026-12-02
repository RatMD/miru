import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { test } from 'vitest';

/**
 * Read the visual properties that must remain local to each connected control.
 * @param control
 * @returns
 */
async function surface(control) {
    return control.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
            border: style.borderColor,
            background: style.backgroundColor,
            shadow: style.boxShadow,
        };
    });
}

test(
    'Connected inputs keep local interaction states, matching heights and button icon colours',
    { timeout: 120000 },
    async () => {
        const server = await createServer({
            configFile: false,
            cacheDir: fileURLToPath(new URL('../.qa/vite-input-group-connected/', import.meta.url)),
            root: fileURLToPath(new URL('..', import.meta.url)),
            plugins: [vue(), tailwindcss()],
            resolve: { dedupe: ['vue'] },
            optimizeDeps: {
                entries: ['.storybook/stories/InputGroupExamples.vue'],
                include: ['vue', 'reka-ui', '@tabler/icons-vue', '@vueuse/core'],
            },
            server: { host: '127.0.0.1', port: 0, hmr: false },
            appType: 'custom',
        });
        server.middlewares.use(async (request, response, next) => {
            if (request.url !== '/input-group-connected') {
                return next();
            }
            response.setHeader('Content-Type', 'text/html');
            response.end(
                await server.transformIndexHtml(
                    '/input-group-connected',
                    `<!doctype html><html><body><main id="app" style="max-width:560px;margin:32px"></main>
<script type="module">
import {createApp,h} from 'vue';
import Examples from '/.storybook/stories/InputGroupExamples.vue';
import '/.storybook/preview.css';
createApp({render:()=>h('div',{style:'display:grid;gap:32px'},
    ['connected','connected-sizes','connected-disabled','textarea'].map(example=>
        h('section',{'data-example':example},[h(Examples,{example,locale:'de'})])
    )
)}).mount('#app');
</script></body></html>`,
                ),
            );
        });
        let browser;
        try {
            await server.listen();
            browser = await chromium.launch({ headless: true });
            const page = await browser.newPage({ viewport: { width: 900, height: 1100 } });
            const errors = [];
            page.on('pageerror', (error) => errors.push(error.message));
            await page.goto(
                `http://127.0.0.1:${server.httpServer.address().port}/input-group-connected`,
            );
            await page.locator('[data-example="textarea"] textarea').waitFor();
            await page.addStyleTag({ content: '* { transition: none !important; }' });

            for (const theme of ['light', 'dark']) {
                await page.evaluate((value) => {
                    document.documentElement.className = value;
                }, theme);
                await page.mouse.click(800, 10);
                const search = page.locator('[data-example="connected"]');
                const input = search.locator('input');
                const field = search.locator('[data-slot="input-group"]');
                const button = search.locator('button');
                const group = search.locator('[data-slot="input-group-connected"]');
                const idleField = await surface(field);
                const idleButton = await surface(button);
                const idleGroup = await surface(group);

                await input.hover();
                assert.notEqual((await surface(field)).border, idleField.border, theme);
                assert.deepEqual(await surface(button), idleButton, theme);
                assert.deepEqual(await surface(group), idleGroup, theme);

                await button.hover();
                assert.deepEqual(await surface(field), idleField, theme);
                assert.notEqual((await surface(button)).background, idleButton.background, theme);
                await page.mouse.down();
                assert.notEqual((await surface(button)).background, idleButton.background, theme);
                assert.deepEqual(await surface(field), idleField, theme);
                assert.deepEqual(await surface(group), idleGroup, theme);
                await page.mouse.up();

                await page.mouse.click(800, 10);
                await input.focus();
                assert.notEqual((await surface(field)).shadow, idleField.shadow, theme);
                assert.deepEqual(await surface(button), idleButton, theme);
                await page.keyboard.press('Tab');
                assert.equal(
                    await button.evaluate((element) => element === document.activeElement),
                    true,
                );
                assert.deepEqual(await surface(field), idleField, theme);
                assert.notEqual((await surface(button)).shadow, idleButton.shadow, theme);
                assert.deepEqual(await surface(group), idleGroup, theme);
                await page.mouse.click(800, 10);

                const sizes = page.locator(
                    '[data-example="connected-sizes"] [data-slot="input-group-connected"]',
                );
                for (const [index, height] of [32, 36, 40].entries()) {
                    const row = sizes.nth(index);
                    const inputBox = await row.locator('input').boundingBox();
                    const buttonBox = await row.locator('button').boundingBox();
                    assert.equal(inputBox.height, height, `${theme}: input ${height}`);
                    assert.equal(buttonBox.height, height, `${theme}: button ${height}`);
                    assert.equal(inputBox.y, buttonBox.y, `${theme}: aligned top`);
                    assert.equal(
                        inputBox.x + inputBox.width - 1,
                        buttonBox.x,
                        `${theme}: single seam`,
                    );
                }

                const disabled = page.locator('[data-example="connected-disabled"]');
                const disabledButton = disabled.locator('button');
                assert.equal(await disabled.locator('input').isDisabled(), true);
                assert.equal(await disabledButton.isDisabled(), true);
                const idleDisabled = await surface(disabledButton);
                await disabledButton.hover();
                assert.deepEqual(await surface(disabledButton), idleDisabled, theme);

                const toolbar = page.locator('[data-example="textarea"]');
                const send = toolbar.locator('button');
                const icon = send.locator('svg');
                const idleIcon = await icon.evaluate((element) => getComputedStyle(element).color);
                assert.equal(await send.isDisabled(), true);
                assert.equal(
                    idleIcon,
                    await send.evaluate((element) => getComputedStyle(element).color),
                );
                await toolbar.locator('textarea').hover();
                assert.equal(
                    await icon.evaluate((element) => getComputedStyle(element).color),
                    idleIcon,
                );
                await send.hover();
                assert.equal(
                    await icon.evaluate((element) => getComputedStyle(element).color),
                    idleIcon,
                );
                await toolbar.locator('textarea').fill('Hello MIRU');
                await send.hover();
                assert.equal(
                    await icon.evaluate((element) => getComputedStyle(element).color),
                    await send.evaluate((element) => getComputedStyle(element).color),
                );
                await toolbar.locator('textarea').fill('');

                await page.mouse.click(800, 10);
                await page.screenshot({
                    path: `.qa/input-group-connected-${theme}.png`,
                    fullPage: true,
                });
            }
            await page.setViewportSize({ width: 375, height: 1100 });
            assert.equal(
                await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
                true,
            );
            assert.deepEqual(errors, []);
        } finally {
            await browser?.close();
            await server.close();
        }
    },
);
