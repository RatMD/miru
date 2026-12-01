import type { StorybookConfig } from '@storybook/vue3-vite';
import branding from './branding-assets.json' with { type: 'json' };

const config: StorybookConfig = {
    stories: ['../src/**/*.stories.ts', './stories/**/*.stories.ts', './reference/**/*.mdx'],
    addons: [
        '@storybook/addon-docs',
        '@storybook/addon-a11y',
        '@storybook/addon-themes',
        '@storybook/addon-vitest',
    ],
    framework: {
        name: '@storybook/vue3-vite',
        options: {
            // Skip creating the TypeScript docgen checker in CLI and UI test runners.
            // The test addon removes its Vite plugin only after the checker is created.
            docgen: process.env.VITEST === 'true' ? false : 'vue-component-meta',
        },
    },
    core: { disableTelemetry: true },
    // Two themed candidates also keep Storybook's test-status favicon from replacing the brand.
    /**
     * Add light and dark favicons to the Storybook manager document.
     * @param head
     * @returns
     */
    managerHead: (head) => `${head}
        <link rel="icon" type="image/svg+xml" media="(prefers-color-scheme: light)" href="${branding.light.favicon}" />
        <link rel="icon" type="image/svg+xml" media="(prefers-color-scheme: dark)" href="${branding.dark.favicon}" />
    `,
    /**
     * Finalize the Vite configuration used by Storybook.
     * @param config
     * @returns
     */
    async viteFinal(config) {
        // Keep the library output configuration separate from the Storybook app.
        config.build = { ...config.build, lib: undefined };
        // The preview imports setup(); optimize it up front to avoid a mid-test/dev reload.
        config.optimizeDeps = {
            ...config.optimizeDeps,
            include: [
                ...new Set([
                    ...(config.optimizeDeps?.include ?? []),
                    '@storybook/vue3',
                    'storybook/theming',
                ]),
            ],
        };
        return config;
    },
};

export default config;
