import type { TableAddressLike, TableStatusDefinition } from '../table/types';
import type {
    DataTableAdapterSelection,
    DataTableSource,
    ListPayload,
    ListActionConfiguration,
    ListState,
} from './contracts';
import type { DataTableFeatures } from './features';
import type { Cell, CellData, Column, ColumnDef, Row, RowData, Table } from '@tanstack/vue-table';
import type { Component, MaybeRefOrGetter } from 'vue';

export type DataTableText = MaybeRefOrGetter<string>;
export type DataTableRowData = RowData;

export type DataTableActionColor =
    'primary' | 'secondary' | 'accent' | 'danger' | 'warning' | 'success' | 'info';
export type DataTableActionPriority = 'primary' | 'secondary' | 'accent';

export interface DataTableConfirmation<TData extends RowData> {
    title: DataTableText;
    /**
     * Resolve the descriptive text for the current context.
     * @param rows
     * @returns
     */
    description: (rows: TData[]) => string;
    confirmLabel: DataTableText;
    cancelLabel: DataTableText;
    option?: {
        label: DataTableText;
        /**
         * Execute the selected action with its current context.
         * @param rows
         */
        execute: (rows: TData[]) => void;
    };
}

export interface DataTableRowAction<TData extends RowData> {
    key: string;
    label: DataTableText;
    icon?: Component;
    color?: DataTableActionColor;
    priority?: DataTableActionPriority;
    /**
     * Resolve whether the current item is disabled.
     * @param row
     * @returns
     */
    disabled?: (row: TData) => boolean;
    /**
     * Resolve whether the current item should be displayed.
     * @param row
     * @returns
     */
    visible?: (row: TData) => boolean;
    confirmation?: DataTableConfirmation<TData>;
    /**
     * Execute the selected action with its current context.
     * @param row
     */
    execute: (row: TData) => void;
}

export interface DataTableCountDefinition {
    key: string;
    labelKey: string;
    icon?: Component;
}

export type DataTableMoveDirection = 'up' | 'down';

/**
 * Move a table record in the requested direction.
 * @param item
 * @param direction
 * @returns
 */
export type DataTableMoveHandler<TData extends DataTableSortOrderRow> = (
    item: TData,
    direction: DataTableMoveDirection,
) => void | Promise<void>;

export interface DataTableSortOrderRow {
    can_reorder: boolean;
    id: string;
    sort_order: number;
    can_move_up: boolean;
    can_move_down: boolean;
}

export type DataTableAddressLike = TableAddressLike;
export type DataTableStatusDefinition = TableStatusDefinition;

export interface DataTableColumnMeta {
    component?: Component;
    label?: DataTableText;
    align?: 'left' | 'center' | 'right';
    sticky?: 'left' | 'right';
    mobileHidden?: boolean;
    defaultHidden?: boolean;
    mobileSize?: number;
    translationPrefix?: string;
    currencyKey?: string;
    dateTimeDisplay?: 'date' | 'time' | 'date-time';
    counts?: DataTableCountDefinition[];
    statuses?: Record<string, DataTableStatusDefinition>;
}

export type DataTableColumnDef<
    TData extends RowData,
    TValue extends CellData = CellData,
> = ColumnDef<DataTableFeatures, TData, TValue>;

export type DataTableInstance<TData extends RowData> = Table<DataTableFeatures, TData>;

export type DataTableColumn<TData extends RowData, TValue extends CellData = CellData> = Column<
    DataTableFeatures,
    TData,
    TValue
>;

export type DataTableCell<TData extends RowData, TValue extends CellData = CellData> = Cell<
    DataTableFeatures,
    TData,
    TValue
>;

export type DataTableRow<TData extends RowData> = Row<DataTableFeatures, TData>;

export interface DataTableProps<TData extends RowData> {
    tableKey: string;
    list: DataTableSource<TData>;
    /** Override the app-wide backend adapter, or use 'default' for native Miru lists. */
    dataAdapter?: DataTableAdapterSelection;
    rowKey?: string | ((item: TData, index: number) => string | number);
    /**
     * Check whether the current table row is disabled.
     * @param row
     * @returns
     */
    rowDisabled?: (row: TData) => boolean;
    /**
     * Check whether the current table row is busy.
     * @param row
     * @returns
     */
    rowLoading?: (row: TData) => boolean;
    loading?: boolean;
    loadingText?: string;
    emptyText?: string;
    /** Hide search for endpoints that only support configured filters. */
    searchable?: boolean;
    columns: DataTableColumnDef<TData>[];
    actions?: DataTableRowAction<TData>[];
    /** Action key(s) to execute on row activation, in priority order; confirmation actions are excluded. */
    rowAction?: string | string[];
    /**
     * Check whether the current table row permits selection.
     * @param row
     * @returns
     */
    rowSelectable?: (row: TData) => boolean;
    /**
     * Check whether the current table row permits expansion.
     * @param row
     * @returns
     */
    rowExpandable?: (row: TData) => boolean;
    disabled?: boolean;
    hasLeadingRows?: boolean;
    showToolbar?: boolean;
    showColumnToggle?: boolean;
    paginationPosition?: 'top' | 'bottom' | 'both' | 'none';
    variant?: 'default' | 'compact';
    /** Render flush inside an existing surface whose container owns scrolling. */
    embedded?: boolean;
    toolbarOffset?: string;
    additionalQuery?: Record<string, unknown>;
    /**
     * Override query serialization while retaining the configured navigation adapter.
     * @param state
     * @param filters
     * @returns
     */
    querySerializer?: (
        state: ListState,
        filters: Record<string, unknown>,
    ) => Record<string, unknown>;
    /** Partial-reload props; defaults come from the selected data adapter. */
    queryProps?: string[];
    /**
     * Override server bulk-action submission; selection contains values of selection_field (id by default).
     * @param action
     * @param selection
     * @returns
     */
    bulkActionHandler?: (
        action: ListActionConfiguration,
        selection: (string | number)[],
    ) => void | Promise<void>;
    /**
     * Handle the requested table query using the host callback.
     * @param state
     * @param filters
     */
    queryHandler?: (state: ListPayload<TData>['state'], filters: Record<string, unknown>) => void;
}
