import type { DataTableAdapterSelection } from '../components/data-table/contracts';
import type { MaybeRefOrGetter } from 'vue';
import { computed, inject, toValue } from 'vue';
import { defaultDataTableAdapter } from '../components/data-table/normalization';
import { miruOptionsKey } from '../miru';

/**
 * Explicit table adapters take precedence over app configuration and the native default.
 * @param adapter
 * @returns
 */
export function useDataTableAdapter(
    adapter?: MaybeRefOrGetter<DataTableAdapterSelection | undefined>,
) {
    const config = inject(miruOptionsKey, {});
    return computed(() => {
        const explicitAdapter = toValue(adapter);
        if (explicitAdapter === 'default') {
            return defaultDataTableAdapter;
        }
        return explicitAdapter ?? config.dataTable ?? defaultDataTableAdapter;
    });
}
