import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { test } from 'vitest';

test(
    'UploadZone handles external drops, picker guards and listener cleanup while form tabs retain fields',
    { timeout: 120000 },
    async () => {
        const root = fileURLToPath(new URL('..', import.meta.url));
        const server = await createServer({
            configFile: false,
            root,
            plugins: [vue()],
            server: { host: '127.0.0.1', port: 0 },
            appType: 'custom',
        });
        server.middlewares.use(async (request, response, next) => {
            if (request.url !== '/upload-contract') {
                return next();
            }
            response.setHeader('Content-Type', 'text/html');
            response.end(
                await server.transformIndexHtml(
                    '/upload-contract',
                    `<!doctype html><html><body><div id="app"></div><script type="module">
import {createApp,defineComponent,h,reactive,ref,onMounted} from 'vue';
import UploadZone from '/src/components/upload-zone/UploadZone.vue';
import FormLayout from '/src/components/form/FormLayout.vue';
const state = reactive({disabled:false,target:'window',show:true,validate:false,tab:'one'});
const fixture = window.fixture = {state,files:[],rejected:[],mounts:0};
const Panel = defineComponent({props:{id:String},setup(props){onMounted(()=>fixture.mounts++);return ()=>h('input',{'data-pane':props.id});}});
createApp({setup(){const zone=ref();return ()=>h('main',[
    h('div',{id:'scoped'},'Scoped drop target'),
    h('button',{id:'pick',onClick:()=>zone.value?.pick()},'Pick files'),
    state.show ? h(UploadZone,{ref:zone,title:'Drop files',dropTarget:state.target,overlay:true,multiple:true,disabled:state.disabled,disabledReason:'Read-only folder',validateFiles:state.validate,maxSizeMiB:0.000001,onFiles:files=>fixture.files.push(files.map(file=>file.name)),onRejected:message=>fixture.rejected.push(message)}):null,
    h(FormLayout,{tabs:[{value:'one',label:'One'},{value:'two',label:'Two'}],modelValue:state.tab,'onUpdate:modelValue':value=>state.tab=value,showActions:false},{default:({tab})=>h(Panel,{id:tab.value})})
]);}}).mount('#app');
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
            await page.goto(server.resolvedUrls.local[0] + 'upload-contract');
            await page.waitForFunction(() => window.fixture?.mounts === 2);

            const chooser = page.waitForEvent('filechooser');
            await page.locator('#pick').click();
            await (
                await chooser
            ).setFiles({
                name: 'picked.txt',
                mimeType: 'text/plain',
                buffer: Buffer.from('large enough'),
            });
            await page.waitForFunction(() => window.fixture.files.length === 1);
            assert.deepEqual(await page.evaluate(() => window.fixture.files[0]), ['picked.txt']);

            /**
             * Dispatch a native file drag to the requested surface.
             * @param options
             * @returns
             */
            const drag = (options) =>
                page.evaluate(({ type = 'drop', selector = 'body', directory = false }) => {
                    const transfer = new DataTransfer();
                    transfer.items.add(
                        new File(['contents'], 'dropped.txt', { type: 'text/plain' }),
                    );

                    const event = new DragEvent(type, {
                        bubbles: true,
                        cancelable: true,
                        dataTransfer: transfer,
                    });
                    if (directory) {
                        Object.defineProperty(event, 'dataTransfer', {
                            value: {
                                types: ['Files'],
                                files: [],
                                items: [
                                    {
                                        /**
                                         * Return a native directory entry for the drop fixture.
                                         * @returns
                                         */
                                        webkitGetAsEntry: () => ({ isDirectory: true }),
                                    },
                                ],
                            },
                        });
                    }
                    document.querySelector(selector).dispatchEvent(event);
                    return event.defaultPrevented;
                }, options);
            assert.equal(await drag({ type: 'dragover' }), true);
            assert.equal(await page.locator('[data-slot="upload-zone"]').isVisible(), true);
            assert.equal(await drag({ selector: '[data-slot="upload-zone"]' }), true);
            await page.waitForFunction(() => window.fixture.files.length === 2);
            await page.waitForTimeout(50);
            assert.equal(await page.evaluate(() => window.fixture.files.length), 2);
            assert.equal(await drag({ directory: true }), true);
            await page.waitForFunction(() => window.fixture.rejected.length === 1);
            assert.equal(await page.evaluate(() => window.fixture.files.length), 2);

            await page.evaluate(() => (window.fixture.state.disabled = true));
            const disabledPicker = page.evaluate(() => {
                let clicked = false;
                const input = document.querySelector('input[type="file"]');
                input.addEventListener(
                    'click',
                    (event) => {
                        clicked = true;
                        event.preventDefault();
                    },
                    { once: true },
                );
                document.querySelector('#pick').click();
                return clicked;
            });
            assert.equal(await disabledPicker, false);
            await drag({ type: 'dragover' });
            assert.match(
                await page.locator('[data-slot="upload-zone"]').innerText(),
                /Read-only folder/,
            );
            await drag({});
            assert.equal(
                await page.evaluate(() => window.fixture.rejected.at(-1)),
                'Read-only folder',
            );

            await page.evaluate(() => {
                window.fixture.state.disabled = false;
                window.fixture.state.validate = true;
            });
            await drag({});
            await page.waitForFunction(() => window.fixture.rejected.length === 3);
            assert.equal(await page.evaluate(() => window.fixture.files.length), 2);
            await page.evaluate(() => {
                window.fixture.state.validate = false;
                window.fixture.state.target = document.querySelector('#scoped');
            });
            await page.waitForTimeout(20);
            assert.equal(await drag({}), false);
            assert.equal(await drag({ selector: '#scoped' }), true);
            await page.waitForFunction(() => window.fixture.files.length === 3);
            await page.evaluate(() => (window.fixture.state.show = false));
            await page.waitForTimeout(20);
            assert.equal(await drag({ selector: '#scoped' }), false);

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
