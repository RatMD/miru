import type { Args, ArgTypes } from '@storybook/vue3-vite';
import { avatarColorVariants } from '../../src/components/avatar';
import { buttonColorVariants } from '../../src/components/button';
import { dialogSizes } from '../../src/components/dialog';
import { inlineColorVariants } from '../../src/components/inline-variants';
import { progressColorVariants } from '../../src/components/progress';
type Definition = { args: Args; argTypes: ArgTypes; parts?: Record<string, readonly string[]> };

/**
 * Select the requested item and update the public value.
 * @param options
 * @param description
 * @returns
 */
const select = (options: readonly string[], description?: string) => ({
    control: { type: 'select' as const },
    options,
    description,
});
const boolean = { control: { type: 'boolean' as const } };
const text = { control: { type: 'text' as const } };

/**
 * Create the default number configuration.
 * @param min
 * @param max
 * @param step
 * @returns
 */
const number = (min = 0, max = 1000, step = 1) => ({
    control: { type: 'number' as const, min, max, step },
});

/**
 * Create the default preview configuration.
 * @param control
 * @returns
 */
const preview = (control: object) => ({
    ...control,
    table: { category: 'Example content / Vorschau' },
});

const badgeColors = buttonColorVariants;
const badge = { variant: select(badgeColors), size: select(['default', 'lg']) };
const sides = ['top', 'right', 'bottom', 'left'];
const align = ['start', 'center', 'end'];
const title = { title: text, description: text };
const titleArgs = {
    title: 'Project activity',
    description: 'Shared components with themeable styles.',
};
const definitions: Record<string, Definition> = {
    Overlay: {
        args: {
            drawerMaxHeight: '90dvh',
            ...titleArgs,
            size: '2xl',
            open: false,
            loading: false,
            dismissible: true,
            wide: false,
            flush: false,
            fixedFrame: false,
        },
        argTypes: {
            drawerMaxHeight: text,
            size: select(dialogSizes),
            ...title,
            open: boolean,
            loading: boolean,
            dismissible: boolean,
            wide: boolean,
            flush: boolean,
            fixedFrame: boolean,
        },
        parts: {
            root: [
                'drawerMaxHeight',
                'size',
                'title',
                'description',
                'loading',
                'dismissible',
                'wide',
                'flush',
                'fixedFrame',
            ],
        },
    },
    OverlayChoice: {
        args: {
            ...titleArgs,
            size: 'lg',
            open: false,
            variant: 'default',
            disabled: false,
            loading: false,
            error: '',
            closeOnConfirm: true,
            dismissible: true,
        },
        argTypes: {
            size: select(dialogSizes),
            ...title,
            open: boolean,
            variant: select(['default', 'danger']),
            disabled: boolean,
            loading: boolean,
            error: text,
            closeOnConfirm: boolean,
            dismissible: boolean,
        },
        parts: {
            root: [
                'size',
                'title',
                'description',
                'variant',
                'disabled',
                'loading',
                'error',
                'closeOnConfirm',
                'dismissible',
            ],
        },
    },
    OverlayNotice: {
        args: {
            ...titleArgs,
            size: 'lg',
            open: false,
            variant: 'default',
            loading: false,
            dismissible: true,
        },
        argTypes: {
            size: select(dialogSizes),
            ...title,
            open: boolean,
            variant: select(['default', 'danger']),
            loading: boolean,
            dismissible: boolean,
        },
        parts: { root: ['size', 'title', 'description', 'variant', 'loading', 'dismissible'] },
    },
    OverlayDetails: {
        args: {
            ...titleArgs,
            size: '5xl',
            open: false,
            loading: false,
            error: '',
            dismissible: true,
            format: true,
            lineNumbers: true,
            maxHeight: 'min(55dvh,32rem)',
        },
        argTypes: {
            size: select(dialogSizes),
            ...title,
            open: boolean,
            loading: boolean,
            error: text,
            dismissible: boolean,
            format: boolean,
            lineNumbers: boolean,
            maxHeight: text,
            class: text,
        },
        parts: {
            root: [
                'size',
                'title',
                'description',
                'loading',
                'error',
                'dismissible',
                'format',
                'lineNumbers',
                'maxHeight',
            ],
        },
    },
    CodePanel: {
        args: {
            value: '{"status":"ready","items":[1,2,3]}',
            language: 'json',
            format: true,
            condensed: false,
            lineNumbers: true,
            maxHeight: '24rem',
            label: '',
            class: '',
        },
        argTypes: {
            value: text,
            language: select(['json', 'html', 'text']),
            format: boolean,
            condensed: boolean,
            lineNumbers: boolean,
            maxHeight: text,
            label: text,
            class: text,
        },
    },
    ButtonAction: {
        args: {
            statusDot: false,
            statusDotPulse: false,
            statusDotPing: false,
            variant: 'primary',
            size: 'default',
            shape: 'default',
            borderless: 'no',
            iconOnly: true,
            muted: false,
            label: '',
            title: 'Edit',
            disabled: false,
            loading: false,
        },
        argTypes: {
            statusDot: { control: 'select', options: [false, true, ...buttonColorVariants] },
            statusDotPulse: boolean,
            statusDotPing: boolean,
            variant: select(buttonColorVariants.filter((v) => v !== 'ghost' && v !== 'ghostly')),
            size: select(['xs', 'sm', 'default', 'lg']),
            shape: select(['default', 'round']),
            borderless: select(['no', 'effect', 'yes']),
            muted: boolean,
            iconOnly: boolean,
            label: text,
            title: text,
            disabled: boolean,
            loading: boolean,
        },
    },
    ButtonShadow: {
        args: {
            statusDot: false,
            statusDotPulse: false,
            statusDotPing: false,
            statusRing: false,
            timerRing: false,
            timerDuration: 5000,
            timerProgress: null,
            timerPaused: false,
            variant: 'default',
            size: 'default',
            muted: false,
            label: 'Edit',
            disabled: false,
            loading: false,
        },
        argTypes: {
            statusDot: { control: 'select', options: [false, true, ...buttonColorVariants] },
            statusDotPulse: boolean,
            statusDotPing: boolean,
            statusRing: { control: 'select', options: [false, true, ...buttonColorVariants] },
            timerRing: boolean,
            timerDuration: number(100, 60000, 100),
            timerProgress: number(0, 100),
            timerPaused: boolean,
            iconColor: { control: 'select', options: [undefined, ...buttonColorVariants] },
            timerColor: { control: 'select', options: [undefined, ...buttonColorVariants] },
            variant: select(buttonColorVariants),
            size: select(['xs', 'sm', 'default', 'lg']),
            muted: boolean,
            label: text,
            disabled: boolean,
            loading: boolean,
        },
    },
    Form: {
        args: { title: 'Example profile', description: '', loading: false, formError: '' },
        argTypes: { ...title, loading: boolean, formError: text },
    },
    Field: {
        args: {
            disabled: false,
            loading: false,
            ariaInvalid: false,
            ariaValid: false,
            showValidation: true,
            orientation: 'vertical',
            class: '',
        },
        argTypes: {
            disabled: {
                ...preview(boolean),
                description: 'Disable the composed Input; explicitly bound by this example.',
            },
            loading: {
                ...preview(boolean),
                description:
                    'Show a spinner, mark the field busy and disable its Input in this example.',
            },
            ariaInvalid: {
                ...boolean,
                type: { name: 'boolean' },
                name: 'aria-invalid',
                description: 'Validation state of Field, mirrored explicitly to the Input.',
            },
            ariaValid: {
                ...boolean,
                type: { name: 'boolean' },
                name: 'aria-valid',
                description:
                    'Success-state input alias. Output uses data-valid; invalid takes precedence.',
            },
            showValidation: boolean,
            orientation: select(['vertical', 'horizontal', 'responsive']),
            class: text,
        },
        parts: { root: ['showValidation', 'ariaInvalid', 'ariaValid', 'orientation', 'class'] },
    },
    Label: {
        args: {
            required: false,
            showValidation: false,
            valid: false,
            invalid: false,
            label: 'Display name',
            class: '',
        },
        argTypes: {
            required: boolean,
            showValidation: boolean,
            valid: boolean,
            invalid: boolean,
            label: preview(text),
            class: text,
        },
    },
    InputGroup: {
        args: { size: 'default', class: '' },
        argTypes: { size: select(['sm', 'default', 'lg']), class: text },
    },
    Alert: {
        args: {
            open: true,
            dismissable: false,
            variant: 'default',
            appearance: 'default',
            ...titleArgs,
            showIcon: true,
            class: '',
        },
        argTypes: {
            open: boolean,
            dismissable: boolean,
            variant: select(['default', 'accent', 'info', 'success', 'warning', 'danger']),
            appearance: select(['default', 'soft']),
            ...title,
            showIcon: preview(boolean),
            class: text,
        },
        parts: { root: ['variant', 'appearance', 'class', 'showIcon', 'dismissable'] },
    },
    Avatar: {
        args: { size: 'default', shape: 'round', tone: 'default', initials: 'SH', class: '' },
        argTypes: {
            size: select(['xs', 'sm', 'default', 'lg', 'xl']),
            shape: select(['round', 'square', 'squircle', 'hexagon']),
            tone: select(avatarColorVariants),
            initials: preview(text),
            class: text,
        },
        parts: { root: ['size', 'shape', 'tone', 'class'] },
    },
    Accordion: {
        args: {
            iconMode: 'default',
            type: 'single',
            collapsible: true,
            disabled: false,
            modelValue: '',
            showDescription: false,
            showBadges: false,
            showActions: true,
            mutedActions: true,
            badgesPosition: 'inline',
            maxHeight: '',
            class: '',
        },
        argTypes: {
            iconMode: select(['default', 'modern', 'operator']),
            type: select(['single', 'multiple']),
            collapsible: { ...boolean, if: { arg: 'type', eq: 'single' } },
            disabled: boolean,
            showDescription: preview(boolean),
            showBadges: preview(boolean),
            showActions: preview(boolean),
            mutedActions: preview(boolean),
            badgesPosition: select(['inline', 'below']),
            maxHeight: {
                ...text,
                description:
                    'AccordionContent maxHeight, e.g. 12rem or 240px; empty means no limit.',
            },
            class: text,
        },
        parts: { root: ['type', 'collapsible', 'disabled', 'iconMode', 'class'] },
    },
    Badge: {
        args: {
            variant: 'default',
            appearance: 'auto',
            size: 'default',
            label: 'Ready',
            as: 'span',
            href: '',
            showIcon: false,
            class: '',
        },
        argTypes: {
            ...badge,
            appearance: select(['auto', 'solid', 'soft']),
            as: select(['span', 'link']),
            href: text,
            label: preview(text),
            showIcon: preview(boolean),
            class: text,
        },
        parts: { root: ['variant', 'appearance', 'size', 'as', 'href', 'class'] },
    },
    BadgeCopy: {
        args: {
            content: 'SH-2026-001',
            label: 'Copy reference',
            variant: 'default',
            appearance: 'auto',
            size: 'default',
            iconPosition: 'left',
            wrapper: true,
            showIcon: true,
            class: '',
        },
        argTypes: {
            content: text,
            label: text,
            ...badge,
            appearance: select(['auto', 'solid', 'soft']),
            iconPosition: select(['left', 'right']),
            wrapper: boolean,
            showIcon: preview(boolean),
            class: text,
        },
        parts: {
            root: [
                'content',
                'label',
                'variant',
                'appearance',
                'size',
                'iconPosition',
                'wrapper',
                'class',
            ],
        },
    },
    Breadcrumb: {
        args: {
            current: 'MIRU',
            showOverflow: false,
            showMenu: true,
            showArrow: true,
            align: 'center',
            class: '',
        },
        argTypes: {
            current: preview(text),
            showOverflow: preview(boolean),
            showMenu: preview(boolean),
            showArrow: boolean,
            align: select(align),
            class: text,
        },
        parts: { root: ['class'] },
    },
    Card: {
        args: {
            ...titleArgs,
            border: true,
            headerBorder: false,
            headerAside: 'badge',
            showFooter: true,
            class: '',
        },
        argTypes: {
            title: preview(text),
            description: preview(text),
            border: boolean,
            headerBorder: {
                ...boolean,
                description: 'CardHeader.border: optional divider below the header.',
            },
            headerAside: preview(select(['badge', 'buttons', 'both', 'none'])),
            showFooter: preview(boolean),
            class: text,
        },
        parts: { root: ['class', 'border'] },
    },
    CardChart: {
        args: {
            ...titleArgs,
            empty: false,
            emptyLabel: 'No data available',
            contentClass: '',
            emptyClass: 'flex h-72 items-center justify-center text-sm text-muted-foreground',
        },
        argTypes: {
            ...title,
            empty: boolean,
            emptyLabel: text,
            contentClass: text,
            emptyClass: text,
        },
    },
    Marker: {
        args: { ...titleArgs, showIcon: true, class: '' },
        argTypes: {
            title: preview(text),
            description: preview(text),
            showIcon: preview(boolean),
            class: text,
        },
        parts: { root: ['class'] },
    },
    Pagination: {
        args: {
            page: 1,
            itemsPerPage: 10,
            total: 100,
            siblingCount: 1,
            showEdges: true,
            disabled: false,
            size: 'default',
            mode: 'full',
            variant: 'ghost',
            connected: false,
            class: '',
        },
        argTypes: {
            class: text,
            connected: boolean,
            mode: select(['full', 'compact', 'navigation', 'simple']),
            variant: select(['outline', 'ghost']),
            page: number(1),
            itemsPerPage: number(1),
            total: number(0, 100000),
            siblingCount: number(0, 5),
            showEdges: boolean,
            disabled: boolean,
            size: {
                ...select(['xs', 'sm', 'default', 'lg']),
                description: 'Size of the Pagination controls.',
            },
        },
        parts: {
            root: [
                'class',
                'itemsPerPage',
                'total',
                'siblingCount',
                'showEdges',
                'disabled',
                'size',
                'mode',
                'variant',
                'connected',
            ],
        },
    },
    Progress: {
        args: { modelValue: 64, max: 100, variant: 'default', animated: false, class: '' },
        argTypes: {
            modelValue: number(),
            max: number(1),
            variant: select(progressColorVariants),
            animated: boolean,
            class: text,
        },
    },
    ApexChart: {
        args: { type: 'line', height: 300, width: '100%' },
        argTypes: {
            type: select(['line', 'area', 'bar']),
            height: number(100, 800, 10),
            width: text,
        },
    },
    Copy: {
        args: {
            content: 'MIRU',
            label: 'Copy reference',
            type: 'text/plain',
            wrapper: true,
            class: '',
        },
        argTypes: {
            content: text,
            label: text,
            type: select(['text/plain', 'text/html']),
            wrapper: boolean,
            class: text,
        },
    },
    Collapsible: {
        args: { open: false, disabled: false, class: '' },
        argTypes: { open: boolean, disabled: boolean, class: text },
        parts: { root: ['disabled', 'class'] },
    },
    DropdownMenu: {
        args: { open: false, modal: true, dir: 'ltr', checked: true },
        argTypes: {
            open: boolean,
            modal: boolean,
            dir: select(['ltr', 'rtl']),
            checked: preview(boolean),
        },
        parts: { root: ['modal', 'dir'] },
    },
    ScrollArea: {
        args: {
            type: 'hover',
            orientation: 'vertical',
            scrollHideDelay: 600,
            fitContent: false,
            height: 224,
            class: '',
        },
        argTypes: {
            type: select(['auto', 'always', 'scroll', 'hover']),
            orientation: select(['vertical', 'horizontal', 'both']),
            scrollHideDelay: number(0, 3000, 100),
            fitContent: boolean,
            height: preview(number(80, 600, 10)),
            class: text,
        },
        parts: { root: ['type', 'orientation', 'scrollHideDelay', 'fitContent', 'class'] },
    },
    Separator: {
        args: { orientation: 'horizontal', decorative: true, class: '' },
        argTypes: {
            orientation: select(['horizontal', 'vertical']),
            decorative: boolean,
            class: text,
        },
    },
    Skeleton: {
        args: { width: 256, height: 24, rounded: true, class: '' },
        argTypes: {
            width: preview(number(16, 800, 8)),
            height: preview(number(8, 400, 8)),
            rounded: preview(boolean),
            class: text,
        },
        parts: { root: ['class'] },
    },
    Dialog: {
        args: { ...titleArgs, size: 'lg', open: false, modal: true, footerBorder: false },
        argTypes: {
            size: select(dialogSizes),
            footerBorder: preview(boolean),
            title: preview(text),
            description: preview(text),
            open: boolean,
            modal: boolean,
        },
        parts: { root: ['modal'] },
    },
    Description: {
        args: {
            ...titleArgs,
            details: 'Additional information',
            open: false,
            align: 'start',
            alignOffset: undefined,
            arrowPadding: 8,
            side: 'bottom',
        },
        argTypes: {
            ...title,
            details: text,
            open: boolean,
            align: select(align),
            alignOffset: number(-32, 32, 1),
            arrowPadding: number(0, 32, 1),
            side: select(sides),
        },
        parts: {
            root: [
                'title',
                'description',
                'details',
                'align',
                'alignOffset',
                'arrowPadding',
                'side',
            ],
        },
    },
    Tabs: {
        args: {
            modelValue: 'overview',
            variant: 'primary',
            appearance: 'line',
            bordered: false,
            activeIndicator: false,
            drawerShowAllTabs: true,
            orientation: 'horizontal',
            inset: false,
            collapseOverflow: true,
            content: true,
            unmountOnHide: true,
            contentClass: '',
        },
        argTypes: {
            modelValue: select(['overview', 'activity']),
            variant: select(inlineColorVariants),
            appearance: select(['line', 'buttons']),
            bordered: boolean,
            activeIndicator: boolean,
            drawerShowAllTabs: boolean,
            orientation: select(['horizontal', 'vertical']),
            inset: boolean,
            collapseOverflow: boolean,
            content: boolean,
            unmountOnHide: boolean,
            contentClass: text,
        },
        parts: {
            root: [
                'variant',
                'appearance',
                'bordered',
                'activeIndicator',
                'drawerShowAllTabs',
                'orientation',
                'inset',
                'collapseOverflow',
                'content',
                'unmountOnHide',
                'contentClass',
            ],
        },
    },
    Popover: {
        args: { open: false, modal: false, side: 'bottom', align: 'center', sideOffset: 4 },
        argTypes: {
            open: boolean,
            modal: boolean,
            side: { ...select(sides), description: 'PopoverContent.side' },
            align: { ...select(align), description: 'PopoverContent.align' },
            sideOffset: number(0, 40),
        },
        parts: { root: ['modal'], content: ['side', 'align', 'sideOffset'] },
    },
    Sheet: {
        args: { ...titleArgs, open: false, modal: true, side: 'right' },
        argTypes: {
            title: preview(text),
            description: preview(text),
            open: boolean,
            modal: boolean,
            side: { ...select(sides), description: 'SheetContent.side' },
        },
        parts: { root: ['modal'], content: ['side'] },
    },
    Tooltip: {
        args: {
            variant: 'default',
            align: 'center',
            open: false,
            delayDuration: 100,
            disableHoverableContent: false,
            side: 'top',
            sideOffset: 4,
        },
        argTypes: {
            open: boolean,
            delayDuration: number(0, 3000, 100),
            disableHoverableContent: boolean,
            variant: select(buttonColorVariants),
            align: select(align),
            side: { ...select(sides), description: 'TooltipContent.side' },
            sideOffset: number(0, 40),
        },
        parts: {
            root: ['delayDuration', 'disableHoverableContent'],
            content: ['side', 'align', 'variant', 'sideOffset'],
        },
    },
    Toast: {
        args: {
            inline: true,
            appearance: 'frost',
            position: 'bottom-right',
            closeButton: true,
            richColors: false,
            expand: false,
            duration: 4000,
            visibleToasts: 3,
            theme: 'system',
            swipeDirection: 'right',
            disableSwipe: false,
            swipeThreshold: 50,
        },
        argTypes: {
            inline: boolean,
            appearance: select(['flat', 'frost', 'graphite']),
            position: select([
                'top-left',
                'top-center',
                'top-right',
                'bottom-left',
                'bottom-center',
                'bottom-right',
            ]),
            closeButton: boolean,
            richColors: boolean,
            expand: boolean,
            duration: number(500, 30000, 500),
            visibleToasts: number(1, 10),
            theme: select(['light', 'dark', 'system']),
            swipeDirection: select(['up', 'down', 'left', 'right']),
            disableSwipe: boolean,
            swipeThreshold: number(10, 200, 10),
        },
    },
    DataTable: {
        args: {
            disabled: false,
            showToolbar: true,
            showColumnToggle: true,
            paginationPosition: 'bottom',
            variant: 'default',
            embedded: false,
        },
        argTypes: {
            disabled: boolean,
            showToolbar: boolean,
            showColumnToggle: boolean,
            paginationPosition: select(['top', 'bottom', 'both', 'none']),
            variant: select(['default', 'compact']),
            embedded: boolean,
        },
    },
};

/**
 * Resolve the Storybook control definition for a property.
 * @param name
 * @returns
 */
export function controlDefinition(name: string): Definition {
    return definitions[name] ?? { args: {}, argTypes: {} };
}

/**
 * Build Storybook controls from the component metadata.
 * @param name
 * @returns
 */
export function componentControls(name: string): Pick<Definition, 'args' | 'argTypes'> {
    const { args, argTypes } = controlDefinition(name);
    return { args, argTypes };
}

/**
 * List the properties exposed as component controls.
 * @param name
 * @returns
 */
export function controlNames(name: string): string[] {
    return Object.keys(controlDefinition(name).argTypes);
}
