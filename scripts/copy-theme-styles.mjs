import { cpSync, mkdirSync } from 'node:fs';

// Publish the authored stylesheets unchanged. No palettes or foregrounds are calculated here.
cpSync(new URL('../src/themes/', import.meta.url), new URL('../dist/themes/', import.meta.url), {
    recursive: true,
});

// Declaration inputs are not emitted by vue-tsc; publish their original module declarations.
mkdirSync(new URL('../dist/types/', import.meta.url), { recursive: true });
for (const name of ['adapters', 'directives']) {
    cpSync(
        new URL(`../src/types/${name}.d.ts`, import.meta.url),
        new URL(`../dist/types/${name}.d.ts`, import.meta.url),
    );
}
