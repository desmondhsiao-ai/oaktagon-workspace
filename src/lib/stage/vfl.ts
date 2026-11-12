export type VflProfile = { light: number; mid: number; dark: number; dominant: 'light' | 'mid-tone' | 'dark' };
export type Vfl = { hash: string; grid: number[]; profile: VflProfile; thumb: string; width: number; height: number };
const HEX = '0123456789ABCDEF';
/** Quantize 100 luminance values (0-255) into hex16 levels 0-F. */
export function quantize(lum: number[]): { hash: string; grid: number[] } {
  const grid = lum.map(l => Math.max(0, Math.min(15, Math.floor(l / 16))));
  return { grid, hash: grid.map(g => HEX[g]).join('') };
}
export function profile(grid: number[]): VflProfile {
  const light = grid.filter(g => g >= 11).length, dark = grid.filter(g => g <= 4).length, mid = grid.length - light - dark;
  const max = Math.max(light, mid, dark);
  return { light, mid, dark, dominant: max === light ? 'light' : max === dark ? 'dark' : 'mid-tone' };
}
/** Hamming-like distance between two hashes (sum of level differences, 0 = identical). */
export function distance(a: string, b: string) { let d = 0; for (let i = 0; i < 100; i++) d += Math.abs(HEX.indexOf(a[i] || '0') - HEX.indexOf(b[i] || '0')); return d; }
export function similarity(a: string, b: string) { return 1 - distance(a, b) / 1500; }
export async function fingerprint(src: string): Promise<Vfl> {
  const img = new Image(); img.src = src; await img.decode();
  const c = document.createElement('canvas'); c.width = 10; c.height = 10; const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.drawImage(img, 0, 0, 10, 10); const d = ctx.getImageData(0, 0, 10, 10).data; const lum: number[] = [];
  for (let i = 0; i < d.length; i += 4) lum.push(0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]);
  const q = quantize(lum);
  const t = document.createElement('canvas'); const s = Math.min(1, 160 / Math.max(img.width, img.height)); t.width = Math.max(1, Math.round(img.width * s)); t.height = Math.max(1, Math.round(img.height * s));
  t.getContext('2d')?.drawImage(img, 0, 0, t.width, t.height);
  return { ...q, profile: profile(q.grid), thumb: t.toDataURL('image/jpeg', .7), width: img.width, height: img.height };
}
