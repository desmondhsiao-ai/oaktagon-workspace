import { FileSpreadsheet, FileText, Mail, Receipt } from "lucide-react";

const items = [
  { icon: Mail, from: "ops@northwind.co", title: "Re: PO #44912 confirmation", time: "2m", tag: "email" },
  { icon: Receipt, from: "Scanned receipt", title: "Office Depot — $284.13", time: "14m", tag: "receipt" },
  { icon: FileSpreadsheet, from: "Upload", title: "warehouse_count_05_14.csv", time: "41m", tag: "csv" },
  { icon: FileText, from: "Fax bridge", title: "Vendor terms — Acme Mfg.", time: "1h", tag: "pdf" },
  { icon: Mail, from: "billing@stripe.com", title: "Payout 6,412.00 USD settled", time: "3h", tag: "email" },
];

export function RawInbox() {
  return (
    <ul className="divide-y divide-border">
      {items.map((it, i) => (
        <li key={i} className="flex items-start gap-3 px-3 py-2.5 hover:bg-row-hover">
          <it.icon className="mt-0.5 h-4 w-4 shrink-0 text-primary/80" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-foreground">{it.title}</p>
            <p className="truncate text-[11px] text-muted-foreground">{it.from}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{it.time}</span>
            <span className="rounded-sm border border-border-strong bg-surface-3 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-primary">
              {it.tag}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
