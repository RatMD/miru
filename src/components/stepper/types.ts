export type StepperVariant = 'default' | 'bordered';
export type StepperColor =
    'default' | 'primary' | 'secondary' | 'accent' | 'info' | 'success' | 'warning' | 'danger';
export type StepperMobileLayout = 'vertical' | 'compact' | 'scroll' | 'same';
export interface StepperTransition {
    from: number;
    to: number | undefined;
    action: 'next' | 'previous' | 'select' | 'complete';
}

/**
 * Accept or reject a requested step transition.
 * @param transition
 * @returns
 */
export type StepperGuard = (
    transition: StepperTransition,
) => boolean | string | void | Promise<boolean | string | void>;
export interface StepperApi {
    /**
     * Advance to the next available step.
     * @returns
     */
    nextStep: () => Promise<boolean>;
    /**
     * Return to the previous available step.
     * @returns
     */
    prevStep: () => Promise<boolean>;
    /**
     * Activate the requested step when navigation is allowed.
     * @param step
     * @returns
     */
    goToStep: (step: number) => Promise<boolean>;
    /**
     * Complete the stepper after the final step is accepted.
     * @returns
     */
    complete: () => Promise<boolean>;
    /**
     * Clear the current validation or operation error.
     */
    clearError: () => void;
    readonly modelValue: number;
    readonly busy: boolean;
}
