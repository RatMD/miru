import type { ListPayload } from './contracts';
import type { ComputedRef, InjectionKey } from 'vue';
export const dataTableListKey: InjectionKey<ComputedRef<ListPayload<unknown>>> =
    Symbol('MiruDataTableList');

/** Keep already-open portalled action menus subject to the current table/row locks. */
export const dataTableInteractionKey: InjectionKey<{
    disabled: ComputedRef<boolean>;
    /**
     * Check whether the current table row is disabled.
     * @param item
     * @returns
     */
    rowDisabled: (item: unknown) => boolean;
}> = Symbol('MiruDataTableInteraction');
