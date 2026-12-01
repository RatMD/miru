import type { NavigationAdapter } from '../adapters/ajax';
import { inject } from 'vue';
import { browserNavigation } from '../adapters/ajax';
import { miruOptionsKey } from '../miru';

/**
 * Use the navigation integration belonging to the current Vue application.
 * @returns
 */
export function useNavigation(): NavigationAdapter {
    const config = inject(miruOptionsKey, {});
    return {
        /**
         * Read the optional link component supplied by the navigation adapter.
         * @returns
         */
        get link() {
            return config.navigation?.link;
        },
        /**
         * Navigate to the requested URL using the configured transport.
         * @param url
         * @param options
         */
        visit(url, options) {
            (config.navigation ?? browserNavigation).visit(url, options);
        },
    };
}
