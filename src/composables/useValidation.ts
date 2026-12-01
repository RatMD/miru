import type {
    CustomValidationFactories,
    ValidationContext,
    ValidationFactories,
    ValidationFactory,
} from '../plugins/validation';
import { inject } from 'vue';
import { z } from 'zod';
import { validateFactories, validationKey } from '../plugins/validation';
import { isValidCreditCard } from '../support/creditCard';
import { isValidMailAddress } from '../support/emailAddress';
import { isValidGtin } from '../support/gtin';
import { isValidIban } from '../support/iban';
import { useI18n } from './useI18n';

interface ValidationSchemaOptions {
    /** A fixed message or a callback evaluated for each failed validation. */
    error?: string | (() => string);
}

type BoundValidationFactories<T> = {
    [Key in keyof T]: T[Key] extends (
        context: ValidationContext,
        ...args: infer Args
    ) => infer Schema
        ? (...args: Args) => Schema
        : never;
};

/**
 * Bind a string predicate to a standard Zod schema with a localized error.
 * @param context
 * @param check
 * @param key
 * @param options
 * @returns
 */
function stringSchema(
    context: ValidationContext,
    check: (value: string) => boolean,
    key: string,
    options: ValidationSchemaOptions = {},
): z.ZodString {
    const error = options.error ?? (() => context.t(key));

    return z.string({ error }).refine(check, { error });
}

/**
 * Create schema factories for Miru's built-in string validators.
 * @param context
 * @returns
 */
function createBuiltinValidators(context: ValidationContext) {
    return {
        /**
         * Create a localized email-address validator.
         * @param options
         * @returns
         */
        mailAddress: (options?: ValidationSchemaOptions) =>
            stringSchema(context, isValidMailAddress, 'common.validation.mail_address', options),
        /**
         * Create a localized GTIN checksum validator.
         * @param options
         * @returns
         */
        gtin: (options?: ValidationSchemaOptions) =>
            stringSchema(context, isValidGtin, 'common.validation.gtin', options),
        /**
         * Create a localized IBAN checksum validator.
         * @param options
         * @returns
         */
        iban: (options?: ValidationSchemaOptions) =>
            stringSchema(context, isValidIban, 'common.validation.iban', options),
        /**
         * Create a localized credit-card checksum validator.
         * @param options
         * @returns
         */
        creditCard: (options?: ValidationSchemaOptions) =>
            stringSchema(context, isValidCreditCard, 'common.validation.credit_card', options),
    };
}

type BuiltinValidators = ReturnType<typeof createBuiltinValidators>;
type ValidationResult<T> = {
    validators: BuiltinValidators &
        BoundValidationFactories<Omit<CustomValidationFactories, keyof T> & T>;
};

/**
 * Access built-in, app-registered and optional local Zod schema factories.
 * @param factories
 * @returns
 */
function useValidation<T extends ValidationFactories>(factories: T): ValidationResult<T>;

/**
 * Create validator factories and localized validation messages.
 * @returns
 */
function useValidation<T extends ValidationFactories = Record<never, never>>(): ValidationResult<T>;

/**
 * Create validator factories and localized validation messages.
 * @param factories
 * @returns
 */
function useValidation<T extends ValidationFactories = Record<never, never>>(
    factories?: T,
): ValidationResult<T> {
    const registered = inject(validationKey, {});
    const local = factories ?? {};
    validateFactories(local);
    const i18n = useI18n();
    const context: ValidationContext = { z, locale: i18n.locale, t: i18n.t, tc: i18n.tc };
    const validators: Record<string, unknown> = { ...createBuiltinValidators(context) };

    for (const [name, factory] of Object.entries({ ...registered, ...local }) as [
        string,
        ValidationFactory,
    ][]) {
        validators[name] = (...args: unknown[]) => {
            const schema = factory(context, ...args);

            if (!schema || typeof schema.safeParseAsync !== 'function') {
                throw new TypeError(
                    `Validation factory '${name}' must return a Zod schema synchronously.`,
                );
            }

            return schema;
        };
    }

    return { validators: Object.freeze(validators) as ValidationResult<T>['validators'] };
}

// Export module
export { useValidation };
export type { BuiltinValidators, BoundValidationFactories, ValidationSchemaOptions };
export type {
    ValidationContext,
    ValidationFactory,
    ValidationFactories,
    CustomValidationFactories,
} from '../plugins/validation';
