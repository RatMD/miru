import type {
    DataTableBackendAdapter,
    DataTableSource,
    ListPagination,
    ListPayload,
    ListState,
} from './contracts';

/** Required page facts plus optional native metadata, without backend-specific fields. */
export type ListPaginationInput<T> = Pick<
    ListPagination<T>,
    'data' | 'current_page' | 'last_page' | 'per_page' | 'total'
> &
    Partial<Omit<ListPagination<T>, 'from' | 'to'>> & { from?: number | null; to?: number | null };

/**
 * Complete native pagination metadata and synthesize missing page URLs.
 * @param pagination
 * @param path
 * @returns
 */
export function normalizePagination<T>(
    pagination: ListPaginationInput<T>,
    path = '',
): ListPagination<T> {
    const { data, current_page, per_page, total } = pagination;
    path = pagination.path || path;
    const last_page = Math.max(1, pagination.last_page);

    /**
     * Build a page URL while preserving the existing query parameters.
     * @param page
     * @returns
     */
    const pageUrl = (page: number): string => {
        const [pathname, query = ''] = path.split('?');
        const parameters = new URLSearchParams(query);
        parameters.set('page', String(page));
        return pathname + '?' + parameters.toString();
    };
    return {
        data,
        current_page,
        first_page: pagination.first_page ?? 1,
        last_page,
        per_page,
        total,
        from: total ? (pagination.from ?? (current_page - 1) * per_page + 1) : 0,
        to: total ? (pagination.to ?? Math.min(current_page * per_page, total)) : 0,
        path,
        first_page_url: pagination.first_page_url ?? pageUrl(1),
        last_page_url: pagination.last_page_url ?? pageUrl(last_page),
        prev_page_url:
            current_page > 1 ? pagination.prev_page_url || pageUrl(current_page - 1) : null,
        next_page_url:
            current_page < last_page ? pagination.next_page_url || pageUrl(current_page + 1) : null,
        links: pagination.links ?? [],
    };
}

/**
 * Serialize native DataTable state and filters for navigation.
 * @param state
 * @param filters
 * @returns
 */
export function serializeMiruQuery(state: ListState, filters: Record<string, unknown>) {
    return {
        page: state.page,
        per_page: state.per_page,
        order_by: state.order_by,
        order: state.order,
        filters,
    };
}

/** Native list handling; importing the core does not load backend adapters. */
export const defaultDataTableAdapter: DataTableBackendAdapter = {
    format: 'default',
    /**
     * Convert the input into the contract expected by the consumer.
     * @param source
     * @returns
     */
    normalize: <T>(source: DataTableSource<T>) => source as ListPayload<T>,
    serializeQuery: serializeMiruQuery,
    queryProps: ['list'],
};

/**
 * Normalize through an explicitly supplied adapter or retain the native list as-is.
 * @param source
 * @param adapter
 * @returns
 */
export function normalizeDataTableList<T>(
    source: DataTableSource<T>,
    adapter: DataTableBackendAdapter = defaultDataTableAdapter,
): ListPayload<T> {
    return adapter.normalize(source);
}
