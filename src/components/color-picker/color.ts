import type { ColorPickerOutputFormat, ColorPickerSwatch } from './types';
import type { Color } from 'reka-ui';
import { colorToString, parseColor } from 'reka-ui';

/**
 * Accept the formats supported by Reka, while rejecting out-of-range external data.
 * @param value
 * @returns
 */
export function readColor(value: unknown): Color | undefined {
    if (typeof value !== 'string' || !value.trim()) {
        return;
    }
    try {
        const source = value.trim();
        const functional = source.match(/^(rgb|hsl|hs[bv])a?\((.*)\)$/i);
        if (!source.startsWith('#')) {
            if (!functional) {
                return;
            }
            const channels = functional[2]!
                .split(',')
                .map((channel) => Number(channel.trim().replace(/%$/, '')));
            const limits =
                functional[1]!.toLowerCase() === 'rgb' ? [255, 255, 255, 1] : [360, 100, 100, 1];
            if (
                channels.length < 3 ||
                channels.length > 4 ||
                !channels.every(
                    (channel, index) =>
                        Number.isFinite(channel) && channel >= 0 && channel <= limits[index]!,
                )
            ) {
                return;
            }
        }
        // Reka calls this space HSB; accept our public HSV spelling on input too.
        const color = parseColor(source.replace(/^hsv(a?)\(/i, 'hsb$1('));
        const values =
            color.space === 'rgb'
                ? [color.r, color.g, color.b]
                : color.space === 'hsl'
                  ? [color.h, color.s, color.l]
                  : [color.h, color.s, color.b];
        const maxima = color.space === 'rgb' ? [255, 255, 255] : [360, 100, 100];
        if (
            !values.every(
                (channel, index) =>
                    Number.isFinite(channel) && channel >= 0 && channel <= maxima[index]!,
            ) ||
            !Number.isFinite(color.alpha) ||
            color.alpha < 0 ||
            color.alpha > 1
        ) {
            return;
        }
        return color;
    } catch {
        return;
    }
}

/**
 * Format the color in the selected color representation.
 * @param color
 * @param format
 * @returns
 */
export function formatColor(color: Color, format: ColorPickerOutputFormat = 'hex'): string {
    return colorToString(color, format === 'hsv' ? 'hsb' : format).replace(/^hsb/, 'hsv');
}

/**
 * Normalize configured colors into selectable swatch entries.
 * @param values
 * @param alpha
 * @returns
 */
export function normalizeSwatches(
    values: readonly (string | ColorPickerSwatch)[],
    alpha: boolean,
): ColorPickerSwatch[] {
    const seen = new Set<string>();
    return values.flatMap((item) => {
        const color = readColor(typeof item === 'string' ? item : item.value);
        if (!color) {
            return [];
        }
        const value = formatColor(alpha ? color : { ...color, alpha: 1 });
        if (seen.has(value)) {
            return [];
        }
        seen.add(value);
        return [{ value, label: typeof item === 'string' ? item : item.label || item.value }];
    });
}
