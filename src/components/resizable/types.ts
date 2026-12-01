export interface ResizablePanelApi {
    /**
     * Collapse the selected panel or item.
     */
    collapse: () => void;
    /**
     * Expand the selected panel or item.
     */
    expand: () => void;
    /**
     * Apply the requested dimensions to the active panel.
     * @param size
     */
    resize: (size: number) => void;
    /**
     * Resolve the current size of the requested item.
     * @returns
     */
    getSize: () => number;
    readonly isCollapsed: boolean;
    readonly isExpanded: boolean;
}
export type ResizableDirection = 'horizontal' | 'vertical';
