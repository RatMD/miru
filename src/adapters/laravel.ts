import type {
    DataTableBackendAdapter,
    DataTableSource,
    ListPagination,
    ListPayload,
    ListState,
} from '../components/data-table/contracts';
import { normalizePagination, serializeMiruQuery } from '../components/data-table/normalization';

/** A Laravel length-aware paginator, before Miru's extra list configuration. */
export interface LaravelPagination<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    path?: string;
    from?: number | null;
    to?: number | null;
    first_page_url?: string | null;
    last_page_url?: string | null;
    prev_page_url?: string | null;
    next_page_url?: string | null;
    links?: ListPagination<T>['links'];
}

export interface LaravelListPayload<T> {
    results: LaravelPagination<T>;
    filters: Record<string, unknown>;
    config: ListPayload<T>['config'];
    state?: Partial<ListState>;
}

/**
 * Accept Laravel's paginator without requiring first_page or non-null ranges.
 * @param pagination
 * @param path
 * @returns
 */
export function adaptLaravelPagination<T>(
    pagination: LaravelPagination<T>,
    path = '',
): ListPayload<T>['results'] {
    const normalized = normalizePagination(pagination, pagination.path || path);
    return {
        ...normalized,
        from: pagination.data.length ? (pagination.from ?? normalized.from) : 0,
        to: pagination.data.length ? (pagination.to ?? normalized.to) : 0,
        links: pagination.links ?? normalized.links,
    };
}

/**
 * Convert a Laravel list response to the native DataTable contract.
 * @param list
 * @param path
 * @returns
 */
export function adaptLaravelList<T>(list: LaravelListPayload<T>, path = ''): ListPayload<T> {
    const results = adaptLaravelPagination(list.results, path);
    const search =
        list.state?.search ??
        (typeof list.filters.search === 'string' ? list.filters.search : null);
    return {
        results,
        config: list.config,
        filters: { ...list.filters, search: list.filters.search ?? search ?? undefined },
        state: {
            page: list.state?.page ?? results.current_page,
            per_page: list.state?.per_page ?? results.per_page,
            order_by: list.state?.order_by ?? '',
            order: list.state?.order ?? 'ASC',
            search,
        },
    };
}

/**
 * Select Laravel data conventions independently of the transport.
 * @returns
 */
export function laravelAdapter(): DataTableBackendAdapter {
    return {
        format: 'laravel',
        /**
         * Convert the input into the contract expected by the consumer.
         * @param source
         * @param path
         * @returns
         */
        normalize: <T>(source: DataTableSource<T>, path?: string) =>
            adaptLaravelList(source as LaravelListPayload<T>, path),
        serializeQuery: serializeMiruQuery,
        queryProps: ['list'],
    };
}
