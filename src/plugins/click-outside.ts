import type { ObjectDirective } from 'vue';

/**
 * Handle a pointer interaction outside the bound element.
 * @param event
 */
export type OutsideClickHandler = (event: MouseEvent) => void;
interface State {
    callback: OutsideClickHandler;
    once: boolean;
    fired: boolean;
    /**
     * Handle outside-click events for the registered element.
     * @param event
     */
    listener: (event: MouseEvent) => void;
}
const states = new WeakMap<HTMLElement, State>();
/** Click outside the element, including composed Shadow DOM paths. */
const directiveClickOutside: ObjectDirective<HTMLElement, OutsideClickHandler> = {
    /**
     * Initialize the binding after its element is mounted.
     * @param el
     * @param binding
     */
    mounted(el, binding) {
        const state: State = {
            callback: binding.value,
            once: !!binding.modifiers.once,
            fired: false,
            /**
             * Provide an inactive listener until the directive is mounted.
             */
            listener: () => {},
        };
        state.listener = (event) => {
            if (
                state.fired ||
                event.composedPath().includes(el) ||
                el.contains(event.target as Node)
            ) {
                return;
            }
            if (state.once) {
                state.fired = true;
                el.ownerDocument.removeEventListener('click', state.listener);
            }
            state.callback(event);
        };
        states.set(el, state);
        el.ownerDocument.addEventListener('click', state.listener);
    },
    /**
     * Refresh the binding after its value changes.
     * @param el
     * @param binding
     */
    updated(el, binding) {
        const state = states.get(el);
        if (!state) {
            return;
        }
        if (binding.value !== binding.oldValue || state.once !== !!binding.modifiers.once) {
            if (state.fired) {
                el.ownerDocument.addEventListener('click', state.listener);
            }
            state.fired = false;
        }
        state.callback = binding.value;
        state.once = !!binding.modifiers.once;
    },
    /**
     * Release the binding after its element is unmounted.
     * @param el
     */
    unmounted(el) {
        const state = states.get(el);
        if (state) {
            el.ownerDocument.removeEventListener('click', state.listener);
        }
        states.delete(el);
    },
};
export { directiveClickOutside, directiveClickOutside as vClickOutside };
export default directiveClickOutside;
