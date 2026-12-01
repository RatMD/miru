export interface ListPagination<T> {
    data: T[];
    current_page: number;
    first_page: number;
    last_page: number;
    from: number;
    to: number;
    per_page: number;
    total: number;
    path: string;
    first_page_url: null | string;
    last_page_url: null | string;
    prev_page_url: null | string;
    next_page_url: null | string;
    links: {
        active: boolean;
        label: null | string;
        url: null | string;
    }[];
}

export type ListOrder = 'ASC' | 'DESC';

export interface ListState {
    page: number;
    per_page: number;
    order_by: string;
    order: ListOrder;
    search: string | null;
}

export interface ListFilterOption {
    label?: string;
    label_key?: string;
    value: string;
    emoji?: string | null;
    depth?: number;
    path?: string;
    parent_id?: string | null;
    disabled?: boolean;
}

export interface ListFilterConfiguration {
    label?: string;
    label_key?: string;
    type:
        | 'select'
        | 'multiselect'
        | 'checkbox'
        | 'switch'
        | 'category'
        | 'date-range'
        | 'number-range';
    searchable?: boolean;
    options: ListFilterOption[];
    /** Bounds for number ranges; date ranges use ISO calendar dates. */
    min?: string | number;
    max?: string | number;
    step?: string | number;
}

export type ListActionMethod = 'post' | 'put' | 'patch' | 'delete';

export interface ListActionConfirmationConfiguration {
    title?: string;
    title_key?: string;
    description?: string;
    description_key?: string;
    confirm_label?: string;
    confirm_label_key?: string;
    cancel_label?: string;
    cancel_label_key?: string;
}

export interface ListActionConfiguration {
    key: string;
    label?: string;
    label_key?: string;
    method: ListActionMethod;
    url: string;
    selection_key?: string;
    selection_field?: string;
    min_selection?: number;
    max_selection?: number;
    color?: 'primary' | 'secondary' | 'accent' | 'danger' | 'warning' | 'success' | 'info';
    confirmation?: ListActionConfirmationConfiguration;
}

export interface ListPayload<T> {
    results: ListPagination<T>;
    filters: Record<string, unknown>;
    config: {
        filters: Record<string, ListFilterConfiguration>;
        actions: ListActionConfiguration[];
        searchable: string[];
        sortable: string[];
    };
    state: ListState;
}

/** Normalize at the host boundary, then pass the regular list and serializer props. */
export interface DataTableAdapter<TSource, TData> {
    /**
     * Convert the input into the contract expected by the consumer.
     * @param source
     * @returns
     */
    normalize: (source: TSource) => ListPayload<TData>;
    /**
     * Serialize table state and filters using the selected backend conventions.
     * @param state
     * @param filters
     * @returns
     */
    serializeQuery?: (
        state: ListState,
        filters: Record<string, unknown>,
    ) => Record<string, unknown>;
}

/** A range stays structured until the host serializes its own query parameters. */
export interface ListFilterRange {
    from?: string | number;
    to?: string | number;
}

/** Minimum row envelope accepted at the adapter boundary; framework metadata belongs to adapters. */
export interface DataTableSource<T> {
    results: { data: T[] };
}

/** Backend data conventions, independent of framework payloads and navigation transports. */
export interface DataTableBackendAdapter {
    /** Informational identifier; the core never switches on framework names. */
    format: string;
    /**
     * Convert the input into the contract expected by the consumer.
     * @param source
     * @param path
     * @returns
     */
    normalize<T>(source: DataTableSource<T>, path?: string): ListPayload<T>;
    /**
     * Serialize table state and filters using the selected backend conventions.
     * @param state
     * @param filters
     * @returns
     */
    serializeQuery(state: ListState, filters: Record<string, unknown>): Record<string, unknown>;
    /** Optional partial-reload prop defaults for navigation integrations. */
    queryProps?: string[];
}

/** Use an explicit adapter, inherit app configuration, or opt into the native list contract. */
export type DataTableAdapterSelection = DataTableBackendAdapter | 'default';
