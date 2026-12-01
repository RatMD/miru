import type { ComputedRef, InjectionKey } from 'vue';
export interface StepperRegistration {
    disabled: ComputedRef<boolean>;
    titleId: string;
}
export interface StepperContext {
    id: string;
    current: ComputedRef<number>;
    orientation: ComputedRef<'horizontal' | 'vertical'>;
    disabled: ComputedRef<boolean>;
    busy: ComputedRef<boolean>;
    error: ComputedRef<string>;
    steps: Map<number, StepperRegistration>;
    next: ComputedRef<number | undefined>;
    previous: ComputedRef<number | undefined>;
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
}
export interface StepperItemContext {
    step: ComputedRef<number>;
    completed: ComputedRef<boolean>;
    error: ComputedRef<string | boolean>;
    titleId: string;
}
export const stepperKey: InjectionKey<StepperContext> = Symbol('Stepper');
export const stepperItemKey: InjectionKey<StepperItemContext> = Symbol('StepperItem');
