import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { test } from 'vitest';

test(
    'FormLayout tabs retain edited fields and their mounted component instances',
    { timeout: 60000 },
    async () => {
        const server = await createServer({
            configFile: false,
            cacheDir: fileURLToPath(new URL('../.qa/vite-form-tabs/', import.meta.url)),
            root: fileURLToPath(new URL('..', import.meta.url)),
            plugins: [vue()],
            resolve: { dedupe: ['vue'] },
            optimizeDeps: {
                entries: ['src/components/form/FormLayout.vue'],
                include: ['vue', 'reka-ui'],
            },
            server: { host: '127.0.0.1', port: 0, hmr: false },
            appType: 'custom',
        });
        server.middlewares.use(async (request, response, next) => {
            if (request.url !== '/form-tabs') {
                return next();
            }
            response.setHeader('Content-Type', 'text/html');
            response.end(
                await server.transformIndexHtml(
                    '/form-tabs',
                    `<!doctype html><html><body><div id="app"></div><script type="module">
import {createApp,defineComponent,h,reactive,onMounted} from 'vue';
import FormLayout from '/src/components/form/FormLayout.vue';
const state=reactive({tab:'one'});
const fixture=window.fixture={mounts:0};
const Panel=defineComponent({props:{id:String},setup(props){onMounted(()=>fixture.mounts++);return ()=>h('input',{'data-pane':props.id});}});
createApp({render:()=>h(FormLayout,{tabs:[{value:'one',label:'One'},{value:'two',label:'Two'}],modelValue:state.tab,'onUpdate:modelValue':value=>state.tab=value,showActions:false},{default:({tab})=>h(Panel,{id:tab.value})})}).mount('#app');
</script></body></html>`,
                ),
            );
        });
        let browser;
        try {
            await server.listen();
            browser = await chromium.launch({ headless: true });
            const page = await browser.newPage();
            const errors = [];
            page.on('pageerror', (error) => errors.push(error.message));
            await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/form-tabs`);
            await page.waitForFunction(() => window.fixture?.mounts === 2);
            await page.locator('[data-pane="one"]').fill('Keep my edit');
            await page.evaluate(
                () => (window.firstInput = document.querySelector('[data-pane="one"]')),
            );
            await page.getByRole('tab', { name: 'Two', exact: true }).click();
            await page.locator('[data-pane="two"]').fill('Second edit');
            await page.getByRole('tab', { name: 'One', exact: true }).click();
            assert.equal(await page.locator('[data-pane="one"]').inputValue(), 'Keep my edit');
            assert.equal(
                await page.evaluate(
                    () => window.firstInput === document.querySelector('[data-pane="one"]'),
                ),
                true,
            );
            assert.equal(await page.evaluate(() => window.fixture.mounts), 2);
            await page.getByRole('tab', { name: 'Two', exact: true }).click();
            assert.equal(await page.locator('[data-pane="two"]').inputValue(), 'Second edit');

            assert.deepEqual(errors, []);
        } finally {
            await browser?.close();
            await server.close();
        }
    },
);
