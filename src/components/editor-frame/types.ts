import type { Component } from 'vue';

interface EditorSelection {
    value: string;
    start: number;
    end: number;
}

/** Instance-local API shared by toolbar extensions and custom editor surfaces. */
interface EditorFrameApi {
    readonly value: string;
    readonly disabled: boolean;
    readonly readonly: boolean;
    /**
     * Read the native textarea used by the editor.
     * @returns
     */
    getTextarea(): HTMLTextAreaElement | null;
    /**
     * Read the current editor value and selection bounds.
     * @returns
     */
    getSelection(): EditorSelection;
    /**
     * Replace the editor value.
     * @param value
     */
    setValue(value: string): void;
    /**
     * Apply new text selection bounds to the editor.
     * @param start
     * @param end
     * @returns
     */
    setSelection(start: number, end?: number): Promise<void>;
    /**
     * Replace the selected text and apply the requested caret position.
     * @param text
     * @returns
     */
    replaceSelection(text: string): Promise<void>;
    /**
     * Move focus to the relevant interactive element.
     */
    focus(): void;
    /**
     * Execute the selected action with its current context.
     * @param id
     */
    execute(id: string): void;
}

interface EditorFrameCommand {
    id: string;
    label: string;
    icon?: Component;
    /** Read-only commands such as preview may explicitly opt out of mutation guards. */
    mutates?: boolean;
    disabled?: boolean;
    active?: boolean;
    /**
     * Run the requested operation with its current configuration.
     * @param api
     * @returns
     */
    run(api: EditorFrameApi): void | Promise<void>;
}

interface EditorFrameExtension {
    id: string;
    commands?: readonly EditorFrameCommand[];
}

export type { EditorSelection, EditorFrameApi, EditorFrameCommand, EditorFrameExtension };
