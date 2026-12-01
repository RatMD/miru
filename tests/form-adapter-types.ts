import type { FormAdapter, InertiaFormOptions } from '@rat.md/miru';
import type * as Miru from '@rat.md/miru';
import type { LucidListPayload } from '@rat.md/miru/adapters/adonis';
import type { LaravelListPayload } from '@rat.md/miru/adapters/laravel';
import type { MiruAdapter } from '@rat.md/miru/miru';
import { z } from 'zod';
import { adonisAdapter } from '@rat.md/miru/adapters/adonis';
import { ajaxAdapter, createAjaxFormAdapter } from '@rat.md/miru/adapters/ajax';
import { createInertiaFormAdapter, inertiaAdapter } from '@rat.md/miru/adapters/inertia';
import { laravelAdapter } from '@rat.md/miru/adapters/laravel';
import { useDataTableAdapter } from '@rat.md/miru/composables/useDataTableAdapter';
import { useForm } from '@rat.md/miru/composables/useForm';
import { createMiru } from '@rat.md/miru/miru';
// @ts-expect-error Framework-specific payload types belong to their adapter entry point.
type CoreLucidPayload = Miru.LucidListPayload<unknown>;

useDataTableAdapter(adonisAdapter({ perPageKey: 'limit' }));
useDataTableAdapter(laravelAdapter());
useDataTableAdapter('default');
// @ts-expect-error Backend selection requires an explicitly imported adapter.
useDataTableAdapter('lucid');
// @ts-expect-error Navigation transports do not implement the DataTable adapter contract.
useDataTableAdapter(ajaxAdapter());

const adapter: FormAdapter = {
    /**
     * Submit the current payload through the configured adapter.
     * @param context
     * @returns
     */
    async submit(context) {
        const method: 'get' | 'post' | 'put' | 'patch' | 'delete' = context.method;
        return { status: 'success', result: { id: 1, method } };
    },
};
createMiru({ formAdapter: adapter });
createMiru({ adapter: inertiaAdapter({ preserveScroll: true }) });
createMiru({ adapter: ajaxAdapter(), dataTable: adonisAdapter({ perPageKey: 'limit' }) });
createMiru({ adapter: inertiaAdapter(), dataTable: laravelAdapter() });
// @ts-expect-error Backend list adapters do not provide a transport integration.
createMiru({ adapter: adonisAdapter() });
// @ts-expect-error Transport adapters do not normalize backend list payloads.
createMiru({ dataTable: inertiaAdapter() });
const hostAdapter: MiruAdapter = {
    formAdapter: adapter,
    navigation: {
        /**
         * Navigate to the requested URL using the configured transport.
         */
        visit() {},
    },
};
createMiru({ adapter: hostAdapter });
// @ts-expect-error Integration adapters carry form/navigation settings, not a submit method directly.
createMiru({ adapter });
createMiru({ formAdapter: createAjaxFormAdapter({ credentials: 'include' }) });
createMiru({ formAdapter: createInertiaFormAdapter({ preserveScroll: true }) });
// @ts-expect-error Only the built-in adapter names or adapter objects are accepted.
createMiru({ formAdapter: 'missing' });

const schema = z.object({ name: z.string() });
const visitOptions: InertiaFormOptions = {
    preserveScroll: true,
    /**
     * Handle before events for form adapter types.
     * @param visit
     */
    onBefore: (visit) => {
        const method: string = visit.method;
        // @ts-expect-error The optional adapter preserves the full host visit type.
        const invalid: number = visit.method;
    },
};
useForm<typeof schema, { id: number }>({
    schema,
    initialValues: { name: 'Ada' },
    submit: '/api/profile',
    adapter,
    /**
     * Resolve transport options for the pending form submission.
     * @returns
     */
    visitOptions: () => visitOptions,
    /**
     * Build the request options for the current form values.
     * @param param0
     * @returns
     */
    requestOptions: ({ values }) => ({ headers: { 'X-Name': values.name } }),
    /**
     * Handle success events for form adapter types.
     * @param param0
     */
    onSuccess: ({ result, values }) => {
        const name: string = values.name;
        if (result.status === 'success') {
            const id: number = result.result.id;
            // @ts-expect-error Result IDs retain the declared response type.
            const invalid: string = result.result.id;
        }
    },
});
