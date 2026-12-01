import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import AttachmentExamples from '../../../.storybook/stories/AttachmentExamples.vue';
import { AttachmentListDocs } from '../../../.storybook/stories/AttachmentListDocs';
import { componentDescription } from '../../../.storybook/stories/component-descriptions';
import { attachmentApiCopy } from '../../../docs/shared/attachment-documentation';
import { AttachmentList } from './index';
const boolean = { control: 'boolean' as const };

/**
 * Select the requested item and update the public value.
 * @param options
 * @returns
 */
const select = (options: readonly string[]) => ({
    control: 'select' as const,
    options,
});

const meta: Meta = {
    title: 'Components/AttachmentList',
    component: AttachmentList,
    parameters: {
        layout: 'padded',
        docs: {
            page: AttachmentListDocs,
            description: { component: componentDescription('AttachmentList') },
        },
    },
    args: {
        layout: 'list',
        sortable: false,
        dragHandle: true,
        moveButtons: true,
        removable: false,
        editable: false,
        disabled: false,
        showPrimary: false,
        showType: true,
        showMime: true,
        showSize: true,
    },
    argTypes: {
        layout: select(['list', 'grid', 'row']),
        sortable: boolean,
        dragHandle: boolean,
        moveButtons: boolean,
        removable: boolean,
        editable: boolean,
        disabled: boolean,
        showPrimary: boolean,
        showType: boolean,
        showMime: boolean,
        showSize: boolean,
        modelValue: { table: { disable: true } },
        locales: { table: { disable: true } },
    },
    /**
     * Render the attachment list example.
     * @param args
     * @param param1
     * @returns
     */
    render: (args, { globals }) => ({
        components: { AttachmentExamples },
        /**
         * Initialize attachment list state and expose its bindings.
         * @returns
         */
        setup: () => ({ args, locale: globals.locale || 'en' }),
        template: '<AttachmentExamples mode="list" :args="args" :locale="locale"/>',
    }),
};
// Keep the existing example controls while sharing the API descriptions.
for (const [name, control] of Object.entries(meta.argTypes ?? {})) {
    if (!control) {
        continue;
    }
    const description = attachmentApiCopy.AttachmentList.props[name];
    const preview: Record<string, string> = {
        status: 'The example upload state stored on item.status.',
        progress: 'The example upload progress stored on item.progress.',
    };
    Object.assign(control, {
        description: description ?? preview[name],
        table: {
            ...control.table,
            category: description ? 'AttachmentList props' : 'Example content',
        },
    });
}
for (const [name, description] of Object.entries(attachmentApiCopy.AttachmentList.props)) {
    meta.argTypes ??= {};
    const control = meta.argTypes[name] ?? {};
    meta.argTypes[name] = {
        ...control,
        description,
        ...(name === 'class' || name === 'listClass' ? { control: 'text' } : {}),
        table: { ...control.table, category: 'AttachmentList props' },
    };
}
export default meta;
export const Default: StoryObj = {};
export const Grid: StoryObj = { args: { layout: 'grid', showPrimary: true } };
export const HorizontalRow: StoryObj = {
    args: { layout: 'row', showPrimary: true },
};
export const Sortable: StoryObj = {
    args: { sortable: true, removable: true },
    /**
     * Verify the attachment list story interactions.
     * @param param0
     * @returns
     */
    play: async ({ canvasElement }) => {
        const list = canvasElement.querySelector('[data-slot="attachment-list-items"]')!;
        const first = list.querySelector('[data-id]')!;
        await userEvent.click(
            within(first as HTMLElement).getByRole('button', {
                name: /Move .* later|nach hinten verschieben/,
            }),
        );
        await waitFor(() => expect(list.children[1]).toHaveAttribute('data-id', 'image'));
        const handle = list.children[1]!.querySelector('[data-slot="attachment-drag-handle"]')!;
        await userEvent.click(handle);
        await userEvent.keyboard('{ArrowLeft}');
        await waitFor(() => expect(list.children[0]).toHaveAttribute('data-id', 'image'));
        await userEvent.click(list.children[0]!.querySelector('[data-slot="attachment-remove"]')!);
        await waitFor(() => expect(list.children).toHaveLength(5));
    },
};
export const MoveButtonsOnly: StoryObj = {
    args: { sortable: true, dragHandle: false, moveButtons: true },
};
export const DragHandleOnly: StoryObj = {
    args: { layout: 'grid', sortable: true, moveButtons: false },
};
export const Editable: StoryObj = {
    args: { layout: 'grid', editable: true, removable: true },
};
export const Multilingual: StoryObj = {
    args: { editable: true, multilingual: true },
};
export const Disabled: StoryObj = {
    args: { sortable: true, removable: true, disabled: true },
};
