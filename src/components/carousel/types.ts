import type { EmblaOptionsType, EmblaCarouselType } from 'embla-carousel';
export type CarouselOptions = EmblaOptionsType;
export type CarouselEffect = 'slide' | 'fade' | 'scale' | 'parallax' | 'opacity';
export type CarouselPagination = 'dots' | 'numbers' | 'counter' | 'progress' | 'none';
export interface CarouselResponsive<T> {
    base?: T;
    sm?: T;
    md?: T;
    lg?: T;
    xl?: T;
}
/** Public template-ref methods. Vue unwraps the exposed API ref. */
export interface CarouselHandle {
    api: EmblaCarouselType | undefined;
    /**
     * Return to the previous item in the sequence.
     */
    previous: () => void;
    /**
     * Advance to the next item in the sequence.
     */
    next: () => void;
    /**
     * Navigate to the requested position or step.
     * @param index
     * @param instant
     */
    goTo: (index: number, instant?: boolean) => void;
    /**
     * Start automatic carousel playback.
     */
    play: () => void;
    /**
     * Pause the active playback or timer.
     */
    pause: () => void;
    /**
     * Reinitialize the component after its configuration changes.
     */
    reInit: () => void;
}
