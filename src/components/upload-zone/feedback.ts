import { ref } from 'vue';

/**
 * A new attempt cancels old feedback; only success expires automatically.
 * @param successDuration
 * @returns
 */
export function createUploadFeedback(successDuration = 3000) {
    const state = ref<'idle' | 'success' | 'error'>('idle');
    let timer: ReturnType<typeof setTimeout> | undefined;

    /**
     * Restore the initial value and interaction state.
     */
    function reset(): void {
        clearTimeout(timer);
        timer = undefined;
        state.value = 'idle';
    }

    /**
     * Show upload success feedback and schedule its reset.
     */
    function success(): void {
        reset();
        state.value = 'success';
        timer = setTimeout(reset, successDuration);
    }

    /**
     * Show upload error feedback until it is cleared.
     */
    function error(): void {
        reset();
        state.value = 'error';
    }
    return { state, reset, success, error };
}
