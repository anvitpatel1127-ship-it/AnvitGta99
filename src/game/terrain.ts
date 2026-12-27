export const VALLEY_RADIUS = 88;
export const MOUNTAIN_RADIUS = 128;
export const WATER_LEVEL = 0.05;
export const POND_CENTER_X = -22;
export const POND_CENTER_Z = -18;
export const POND_RADIUS = 16;

export function groundHeightAt(x: number, z: number): number {
  const dist = Math.hypot(x, z);

  // Gentle rolling mossy forest hills
  let h =
    Math.sin(x * 0.042) * Math.cos(z * 0.036) * 1.45 +
    Math.sin(x * 0.09 + z * 0.07) * 0.38 +
    Math.cos(x * 0.024 - z * 0.028) * 0.85 +
    1.15;

  // Flatten central base camp clearing near cabin & campfire
  const campDist = Math.hypot(x, z - 4);
  if (campDist < 16) {
    const t = Math.min(1, Math.max(0, (campDist - 6) / 10));
    h = 1.25 * (1 - t) + h * t;
  }

  // Carve alpine pond basin
  const pd = Math.hypot(x - POND_CENTER_X, z - POND_CENTER_Z);
  if (pd < POND_RADIUS + 8) {
    const t = Math.max(0, Math.min(1, 1 - (pd - (POND_RADIUS - 3)) / 11));
    const smooth = t * t * (3 - 2 * t);
    h = h * (1 - smooth) - 1.35 * smooth;
  }

  // Towering surrounding pine mountain ridge (natural outdoor perimeter!)
  if (dist > VALLEY_RADIUS - 14) {
    const t = Math.min(1.6, (dist - (VALLEY_RADIUS - 14)) / 36);
    const ridgeNoise =
      1 + 0.35 * Math.sin(Math.atan2(z, x) * 7) + 0.2 * Math.cos(Math.atan2(z, x) * 13);
    h += t * t * 18.5 * ridgeNoise;
  }

  return h;
}
