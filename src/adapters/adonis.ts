import type {
    DataTableBackendAdapter,
    DataTableSource,
    ListPayload,
    ListState,
} from '../components/data-table/contracts';
import { normalizePagination } from '../components/data-table/normalization';

export interface LucidPagination<T> {
    data: T[];
    meta: {
        currentPage: number;
        firstPage?: number;
        lastPage: number;
        perPage: number;
        total: number;
        firstPageUrl?: string | null;
        lastPageUrl?: string | null;
        previousPageUrl?: string | null;
        nextPageUrl?: string | null;
    };
}

export interface LucidListState {
    page?: number;
    perPage?: number;
    orderBy?: string;
    order?: 'asc' | 'desc';
    search?: string | null;
}

export interface LucidListPayload<T> {
    results: LucidPagination<T>;
    filters: Record<string, unknown>;
    config: ListPayload<T>['config'];
    state?: LucidListState;
}

/**
 * Convert Lucid pagination metadata to the native DataTable contract.
 * @param pagination
 * @param path
 * @returns
 */
export function adaptLucidPagination<T>(
    pagination: LucidPagination<T>,
    path = '',
): ListPayload<T>['results'] {
    const { data, meta } = pagination;
    return normalizePagination(
        {
            data,
            current_page: meta.currentPage,
            first_page: meta.firstPage,
            last_page: meta.lastPage,
            per_page: meta.perPage,
            total: meta.total,
            first_page_url: meta.firstPageUrl,
            last_page_url: meta.lastPageUrl,
            prev_page_url: meta.previousPageUrl,
            next_page_url: meta.nextPageUrl,
        },
        path,
    );
}

/**
 * Normalize once at the boundary; rendering and all column factories use the same contract.
 * @param list
 * @param path
 * @returns
 */
export function adaptLucidList<T>(list: LucidListPayload<T>, path = ''): ListPayload<T> {
    const results = adaptLucidPagination(list.results, path);
    return {
        results,
        config: list.config,
        filters: {
            ...list.filters,
            search: list.filters.search ?? list.state?.search ?? undefined,
        },
        state: {
            page: list.state?.page ?? results.current_page,
            per_page: list.state?.perPage ?? results.per_page,
            order_by: list.state?.orderBy ?? '',
            order: list.state?.order === 'desc' ? 'DESC' : 'ASC',
            search:
                list.state?.search ??
                (typeof list.filters.search === 'string' ? list.filters.search : null),
        },
    };
}

export interface LucidQueryOptions {
    /** Applications choose their endpoint's page-size parameter, e.g. perPage or limit. */
    perPageKey?: string;
    /**
     * Flatten ranges, encode multi-values or apply domain-specific names in the host.
     * @param filters
     * @returns
     */
    serializeFilters?: (filters: Record<string, unknown>) => Record<string, unknown>;
}

/**
 * Lucid supplies pagination metadata, not an endpoint query convention; these defaults are configurable.
 * @param state
 * @param filters
 * @param options
 * @returns
 */
export function serializeLucidQuery(
    state: ListState,
    filters: Record<string, unknown>,
    options: LucidQueryOptions = {},
): Record<string, unknown> {
    return {
        ...(options.serializeFilters?.(filters) ?? filters),
        page: state.page,
        [options.perPageKey ?? 'perPage']: state.per_page,
        orderBy: state.order_by,
        order: state.order.toLowerCase(),
        search: state.search,
    };
}

/**
 * Select Adonis/Lucid data conventions independently of the transport.
 * @param options
 * @returns
 */
export function adonisAdapter(options: LucidQueryOptions = {}): DataTableBackendAdapter {
    return {
        format: 'lucid',
        /**
         * Convert the input into the contract expected by the consumer.
         * @param source
         * @param path
         * @returns
         */
        normalize: <T>(source: DataTableSource<T>, path?: string) =>
            adaptLucidList(source as LucidListPayload<T>, path),
        /**
         * Serialize table state and filters using the selected backend conventions.
         * @param state
         * @param filters
         * @returns
         */
        serializeQuery: (state, filters) => serializeLucidQuery(state, filters, options),
    };
}
