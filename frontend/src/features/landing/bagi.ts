/**
 * Splits whole rupiah between people. Integer division plus the remainder
 * spread over the first few, so the shares always add back up to the total.
 * CLAUDE.md: money is whole rupiah, never a float.
 */
export function bagi(total: number, orang: readonly string[]): Map<string, number> {
  const dasar = Math.floor(total / orang.length);
  const sisa = total - dasar * orang.length;
  return new Map(orang.map((nama, i) => [nama, dasar + (i < sisa ? 1 : 0)]));
}
