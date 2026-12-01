import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'vitest';

test('published CSS exposes complete accent palettes and neutral interaction tokens', () => {
    const css = readFileSync(new URL('../dist/style.css', import.meta.url), 'utf8');
    for (const step of [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]) {
        assert.match(css, new RegExp('--ui-accent-' + step + '\\s*:'));
    }
    assert.match(css, /--ui-surface-hover\s*:/);
    assert.match(css, /--ui-menu-hover\s*:\s*var\(--ui-surface-hover\)/);
});
