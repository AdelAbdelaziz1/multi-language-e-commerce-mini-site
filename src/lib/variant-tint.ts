/**
 * FakeStoreAPI returns one photo per product, so a colour choice cannot swap in
 * a real photo. Until the catalogue has per-colour images, the base photo is
 * recoloured: it is desaturated and re-mapped through a three-stop ramp built
 * from the swatch colour, which keeps the studio's white background white and
 * the product's shading intact.
 *
 * A variant that *does* carry an `image` skips the transform, so a catalogue
 * with real per-colour photos flows through with no change to the components.
 */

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
  // Three stops: shadows, mid-tones, highlights. The mid stop carries the colour,
  // which is what makes the change read on a pale product photo; the highlight
  // stop stays white so the studio background does not turn into a coloured panel.
  const stops = rgb.map((channel) => {
    const value = channel / 255;
    return [Math.round(value * 0.15 * 100) / 100, Math.round(value * 0.85 * 100) / 100, 1];
  });
  return { r: stops[0], g: stops[1], b: stops[2] };
}
