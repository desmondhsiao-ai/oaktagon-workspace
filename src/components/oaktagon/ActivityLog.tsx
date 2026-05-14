const events = [
  { time: "10:42:18", level: "ok", text: "inventory.db synced (3 rows updated)" },
  { time: "10:39:02", level: "info", text: "User edited products.SKU-1042 — quantity 50 → 47" },
  { time: "10:31:55", level: "warn", text: "Low stock threshold reached: SKU-1078" },
  { time: "10:14:09", level: "info", text: "Generated invoice INV-2025-0418.pdf" },
  { time: "09:58:33", level: "ok", text: "Imported warehouse_count_05_14.csv (124 rows)" },
  { time: "09:42:00", level: "err", text: "Vendor sync failed: Acme Mfg. (timeout)" },
];

const dot = {
  ok: "bg-chart-3",
  info: "bg-chart-2",
  warn: "bg-primary",
  err: "bg-destructive",
} as const;

export function ActivityLog() {
  return (
    <ul className="font-mono text-[11.5px] leading-6">
      {events.map((e, i) => (
        <li key={i} className="flex items-start gap-2.5 border-b border-border/60 px-3 py-1.5">
          <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${dot[e.level as keyof typeof dot]}`} />
          <span className="text-muted-foreground">{e.time}</span>
          <span className="flex-1 text-foreground/90">{e.text}</span>
        </li>
      ))}
    </ul>
  );
}
