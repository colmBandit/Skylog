// Shared chart helpers.

// Validated against the card surface (#0f1829) with the dataviz palette checker:
// blue = this period / single series, orange = comparison period.
export const SERIES_COLORS = { primary: '#1d9bdb', comparison: '#d95926' };

// Axis ticks on a clean 1 / 2 / 5 x 10^n step (0, 2, 4, 6 rather than 0, 1.3, 2.5...).
export const niceTicks = (peak, target = 4) => {
  const raw = Math.max(peak, 1) / target;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((s) => s * magnitude).find((s) => s >= raw);
  const count = Math.ceil(Math.max(peak, 1) / step);
  return Array.from({ length: count + 1 }, (_, i) => +(i * step).toFixed(6));
};

// Hours for axis ticks and short labels: 0, 2.5, 12
export const formatHours = (h) => (Number.isInteger(h) || h >= 10 ? h.toFixed(0) : h.toFixed(1));
