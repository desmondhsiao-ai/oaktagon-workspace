import type { Vfl } from '@/lib/stage/vfl';
export function VflTile({ vfl, compact }: { vfl: Vfl; compact?: boolean }) {
  const cell = compact ? 'h-1.5 w-1.5' : 'h-3 w-3';
  return <div className="flex items-start gap-2 font-mono text-[10px]">
    <div className="grid grid-cols-10 border border-border-strong" aria-label="VFL 10x10 fingerprint">{vfl.grid.map((g, i) => <span key={i} className={cell} style={{ backgroundColor: `color-mix(in oklch, var(--foreground) ${Math.round(g / 15 * 100)}%, var(--background))` }} />)}</div>
    <div className="min-w-0 text-muted-foreground"><div className="text-primary">VFL · {vfl.profile.dominant}</div>{!compact && <><div>{vfl.width}×{vfl.height}px</div><div>L{vfl.profile.light} M{vfl.profile.mid} D{vfl.profile.dark}</div></>}<div className="break-all" title={vfl.hash}>{compact ? vfl.hash.slice(0, 24) + '…' : vfl.hash}</div></div>
  </div>;
}
