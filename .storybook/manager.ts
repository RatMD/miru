import { GLOBALS_UPDATED, SET_GLOBALS, STORY_ARGS_UPDATED } from 'storybook/internal/core-events';
import { addons } from 'storybook/manager-api';
import { themes } from 'storybook/theming';
import branding from './branding-assets.json' with { type: 'json' };

const miruThemes = {
    light: {
        ...themes.light,
        brandTitle: 'miru. Storybook',
        brandImage: branding.light.logo,
        brandUrl: 'https://miru.at',
        brandTarget: '_blank',
    },
    dark: {
        ...themes.dark,
        brandTitle: 'miru. Storybook',
        brandImage: branding.dark.logo,
        brandUrl: 'https://miru.at',
        brandTarget: '_blank',
    },
};

// Use the existing demo theme switcher for the sidebar, toolbar and addon panels too.
addons.register('miru/interface-theme', (api) => {
    /**
     * Apply the theme for manager.
     * @param param0
     */
    const applyTheme = ({ globals }: { globals: Record<string, unknown> }) => {
        const mode = globals.theme === 'dark' ? 'dark' : 'light';
        addons.setConfig({ theme: miruThemes[mode] });
        // Keep all icon candidates aligned with the explicit Storybook theme switch.
        for (const icon of document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]')) {
            icon.href = branding[mode].favicon;
        }
    };
    applyTheme({ globals: api.getGlobals() });
    addons.getChannel().on(SET_GLOBALS, applyTheme);
    addons.getChannel().on(GLOBALS_UPDATED, applyTheme);
});

// Refresh the manager view after its story index receives Vue-driven Args updates.
addons.register('miru/controls-refresh', (api) => {
    let revision = 0;
    addons.getChannel().on(STORY_ARGS_UPDATED, () => {
        void api.setAddonState('miru/controls-refresh', { revision: ++revision });
    });
});
