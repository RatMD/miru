import assert from 'node:assert/strict';
import { test } from 'vitest';
import { computed, createRenderer, h, nextTick, ref } from 'vue';
import { createAppBarController, provideAppBar, useAppBar } from '../src/composables/useAppBar.ts';

const icon = {
    /**
     * Render the floating app bar controller example.
     * @returns
     */
    render: () => null,
};

/**
 * Create the default config configuration.
 * @param variant
 * @param key
 * @returns
 */
const config = (variant, key) => ({ variant, primary: { key, icon, label: key } });

test('Vue page scope releases its own bar on unmount while retaining a newer overlay', async () => {
    /**
     * Create a node for the current rendering fixture.
     * @returns
     */
    const makeNode = () => ({ children: [], parent: null });
    const renderer = createRenderer({
        createElement: makeNode,
        createText: makeNode,
        createComment: makeNode,
        /**
         * Apply a property update to the rendered node.
         */
        patchProp() {},
        /**
         * Replace the current text value.
         */
        setText() {},
        /**
         * Replace the text content of the rendered element.
         */
        setElementText() {},
        /**
         * Insert the supplied content at the active position.
         * @param child
         * @param parent
         */
        insert(child, parent) {
            child.parent = parent;
            parent.children.push(child);
        },
        /**
         * Remove the selected item and update the collection.
         * @param child
         */
        remove(child) {
            if (child.parent) {
                child.parent.children = child.parent.children.filter((item) => item !== child);
            }
        },
        /**
         * Resolve the parent of the current rendering node.
         * @param node
         * @returns
         */
        parentNode: (node) => node.parent,
        /**
         * Resolve the next sibling of the current node.
         * @returns
         */
        nextSibling: () => null,
    });
    const home = config('five', 'home'),
        page = config('three', 'page'),
        camera = config('primary', 'camera');
    let bar;
    const visible = ref(true);
    const Page = {
        /**
         * Initialize floating app bar controller state and expose its bindings.
         * @returns
         */
        setup() {
            assert.equal(useAppBar(page), bar);
            return () => null;
        },
    };
    const Layout = {
        /**
         * Initialize floating app bar controller state and expose its bindings.
         * @returns
         */
        setup() {
            bar = provideAppBar(home);
            return () => (visible.value ? h(Page) : null);
        },
    };
    const app = renderer.createApp(Layout);
    app.mount(makeNode());
    assert.equal(bar.current.value, page);
    const closeCamera = bar.push(camera);
    visible.value = false;
    await nextTick();
    assert.equal(bar.current.value, camera);
    closeCamera();
    assert.equal(bar.current.value, home);
    app.unmount();
});

test('nested camera and input bars restore the exact preceding configuration', () => {
    const home = config('five', 'home'),
        input = config('three', 'input'),
        camera = config('primary', 'camera');
    const bar = createAppBarController(home);
    const closeInput = bar.push(input);
    const closeCamera = bar.push(camera);
    assert.equal(bar.current.value, camera);
    assert.equal(bar.depth.value, 2);
    closeCamera();
    assert.equal(bar.current.value, input);
    closeInput();
    assert.equal(bar.current.value, home);
    assert.equal(bar.depth.value, 0);
});

test('cleanup of an older page does not remove a newer overlay or resurrect disposed state', () => {
    const home = config('five', 'home'),
        page = config('three', 'page'),
        camera = config('primary', 'camera');
    const bar = createAppBarController(home);
    const releasePage = bar.push(page);
    const releaseCamera = bar.push(camera);
    const key = bar.transitionKey.value;
    releasePage();
    releasePage();
    assert.equal(bar.current.value, camera);
    assert.equal(bar.transitionKey.value, key);
    releaseCamera();
    assert.equal(bar.current.value, home);
});

test('page replacement clears stale temporary layers and old disposers are harmless', () => {
    const bar = createAppBarController(config('five', 'home'));
    const close = bar.push(config('primary', 'old-camera'));
    const page = config('three', 'new-page');
    bar.set(page);
    close();
    assert.equal(bar.current.value, page);
    assert.equal(bar.depth.value, 0);
});

test('reactive sources, localized labels and disabled state stay live without replacing icon objects', () => {
    const locale = ref('en'),
        disabled = ref(false),
        variant = ref('five');
    const action = {
        key: 'scan',
        icon,
        label: computed(() => (locale.value === 'de' ? 'Scannen' : 'Scan')),
        disabled,
    };
    const bar = createAppBarController(() => ({ variant: variant.value, primary: action }));
    const key = bar.transitionKey.value;
    locale.value = 'de';
    disabled.value = true;
    assert.equal(bar.current.value.primary.label.value, 'Scannen');
    assert.equal(bar.current.value.primary.disabled.value, true);
    assert.equal(bar.current.value.primary.icon, icon);
    assert.equal(bar.transitionKey.value, key);
    variant.value = 'three';
    assert.notEqual(bar.transitionKey.value, key);
});

test('controllers are isolated and empty pop, clear and reset have defined behavior', () => {
    const home = config('five', 'home');
    const a = createAppBarController(home),
        b = createAppBarController(home);
    a.push(config('three', 'input'));
    assert.equal(b.current.value, home);
    a.pop();
    a.pop();
    assert.equal(a.current.value, home);
    a.clear();
    assert.equal(a.current.value, null);
    a.reset();
    assert.equal(a.current.value, home);
});
