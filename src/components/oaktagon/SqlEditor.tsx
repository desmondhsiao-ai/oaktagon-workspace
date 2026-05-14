import { useState } from "react";
import { Database, Plus, Search } from "lucide-react";

const tables = ["products", "vendors", "orders", "customers"];

const columns = [
  { key: "product", label: "product_name", w: "minmax(220px, 2fr)" },
  { key: "sku", label: "sku", w: "160px" },
  { key: "qty", label: "quantity", w: "120px" },
  { key: "status", label: "status", w: "160px" },
  { key: "updated", label: "last_updated", w: "200px" },
];

const rows = [
  { product: "Product A — Brass Fitting 1/2\"", sku: "SKU-1042", qty: 47, status: "in_stock", updated: "2025-05-14 07:42" },
  { product: "Product B — Steel Hex Bolt M8", sku: "SKU-1043", qty: 312, status: "in_stock", updated: "2025-05-14 06:15" },
  { product: "Product C — Copper Coil 10m", sku: "SKU-1051", qty: 8, status: "low", updated: "2025-05-13 21:08" },
  { product: "Product D — Industrial Adhesive", sku: "SKU-1062", qty: 0, status: "backorder", updated: "2025-05-13 18:30" },
  { product: "Product E — Rubber Gasket Set", sku: "SKU-1078", qty: 4, status: "low", updated: "2025-05-13 14:55" },
  { product: "Product F — Aluminum Bracket L", sku: "SKU-1080", qty: 96, status: "in_stock", updated: "2025-05-12 09:20" },
  { product: "Product G — Galvanized Pipe 2m", sku: "SKU-1091", qty: 22, status: "in_stock", updated: "2025-05-12 08:01" },
  { product: "Product H — PTFE Tape Spool", sku: "SKU-1099", qty: 540, status: "in_stock", updated: "2025-05-11 16:44" },
];

const statusStyles: Record<string, string> = {
  in_stock: "text-chart-3",
  low: "text-primary",
  backorder: "text-destructive",
};

export function SqlEditor() {
  const [active, setActive] = useState("products");
  const [selected, setSelected] = useState<{ r: number; c: string } | null>({ r: 0, c: "qty" });
  const grid = `60px ${columns.map((c) => c.w).join(" ")}`;

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden border-t border-border-strong bg-surface">
      {/* Toolbar */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-border bg-surface-2 px-3">
        <div className="flex items-center gap-2">
          <Database className="h-3.5 w-3.5 text-primary" />
          <span className="font-mono text-[11px] text-muted-foreground">inventory.db</span>
          <span className="text-muted-foreground">·</span>
          <span className="font-mono text-[11px] text-foreground">{active}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-sm border border-border-strong bg-background px-2 py-1">
            <Search className="h-3 w-3 text-muted-foreground" />
            <input
              disabled
              placeholder="Filter rows…"
              className="w-44 bg-transparent font-mono text-[11px] placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
          <button className="rounded-sm border border-border-strong bg-surface-3 px-2 py-1 font-mono text-[11px] text-foreground hover:bg-row-hover">
            + Row
          </button>
          <button className="rounded-sm bg-primary px-2.5 py-1 font-mono text-[11px] font-semibold text-primary-foreground hover:bg-primary-glow">
            Run query
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex h-8 shrink-0 items-end gap-px border-b border-border-strong bg-background px-2">
        {tables.map((t) => (
          <button
            key={t}
            onClick={() => setActive(t)}
            className={`flex items-center gap-1.5 rounded-t-sm border border-b-0 px-3 py-1.5 font-mono text-[11px] transition-colors ${
              active === t
                ? "border-border-strong bg-surface text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <span className="text-muted-foreground">▸</span>
            {t}
          </button>
        ))}
        <button className="ml-1 flex h-6 w-6 items-center justify-center rounded-sm text-muted-foreground hover:bg-surface-2 hover:text-foreground">
          <Plus className="h-3 w-3" />
        </button>
      </div>

      {/* Grid */}
      <div className="min-h-0 flex-1 overflow-auto font-mono text-[12px]">
        {/* Header row */}
        <div
          className="sticky top-0 z-10 grid border-b border-border-strong bg-surface-2"
          style={{ gridTemplateColumns: grid }}
        >
          <div className="border-r border-border px-2 py-1.5 text-center text-[10px] uppercase tracking-wider text-muted-foreground">
            #
          </div>
          {columns.map((c) => (
            <div
              key={c.key}
              className="border-r border-border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground/80"
            >
              {c.label}
            </div>
          ))}
        </div>

        {/* Body rows */}
        {rows.map((row, i) => (
          <div
            key={i}
            className={`grid border-b border-border/70 ${i % 2 === 1 ? "bg-row-alt" : ""} hover:bg-row-hover`}
            style={{ gridTemplateColumns: grid }}
          >
            <div className="border-r border-border px-2 py-1.5 text-center text-muted-foreground">
              {i + 1}
            </div>
            {columns.map((c) => {
              const value = row[c.key as keyof typeof row];
              const isSelected = selected?.r === i && selected?.c === c.key;
              return (
                <div
                  key={c.key}
                  onClick={() => setSelected({ r: i, c: c.key })}
                  className={`cursor-cell truncate border-r border-border px-3 py-1.5 ${
                    isSelected ? "outline outline-2 -outline-offset-2 outline-primary" : ""
                  } ${c.key === "status" ? statusStyles[value as string] : "text-foreground"} ${
                    c.key === "qty" ? "text-right tabular-nums" : ""
                  }`}
                >
                  {String(value)}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Status bar */}
      <div className="flex h-7 shrink-0 items-center justify-between border-t border-border bg-surface-2 px-3 font-mono text-[10.5px] text-muted-foreground">
        <span>{rows.length} rows · {columns.length} columns</span>
        <span>READY · UTF-8 · sqlite 3.45</span>
      </div>
    </section>
  );
}
