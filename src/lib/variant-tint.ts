/** FakeStoreAPI returns one photo per product, so a colour choice recolours it with an SVG filter. */

export type TintRamp = { r: number[]; g: number[]; b: number[] };

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

function toRgb(hex: string): [number, number, number] | null {
  if (!HEX.test(hex)) return null;
  const value =
    hex.length === 4
      ? hex
          .slice(1)
          .split('')
          .map((char) => char + char)
          .join('')
      : hex.slice(1);
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16),
  ];
}

/** Three stops per channel: deep shadow, the colour itself in the mid-tones, white highlight. */
export function tintRamp(hex: string | null | undefined): TintRamp | null {
  if (!hex) return null;
  const rgb = toRgb(hex);
  if (!rgb) return null;
  const stops = rgb.map((channel) => {
    const value = channel / 255;
    return [Math.round(value * 0.15 * 100) / 100, Math.round(value * 0.85 * 100) / 100, 1];
  });
  return { r: stops[0], g: stops[1], b: stops[2] };
}
