import { Database, FileText, Folder, FolderOpen } from "lucide-react";

const tree = [
  {
    name: "databases",
    open: true,
    icon: FolderOpen,
    children: [
      { name: "inventory.db", icon: Database, size: "2.4 MB", active: true },
      { name: "customers.db", icon: Database, size: "1.1 MB" },
      { name: "vendors.db", icon: Database, size: "412 KB" },
    ],
  },
  {
    name: "documents",
    open: true,
    icon: FolderOpen,
    children: [
      { name: "Q4_invoice_run.pdf", icon: FileText, size: "184 KB" },
      { name: "supplier_terms.docx", icon: FileText, size: "62 KB" },
      { name: "stock_audit_2025.xlsx", icon: FileText, size: "98 KB" },
    ],
  },
  {
    name: "archive",
    open: false,
    icon: Folder,
    children: [],
  },
];

export function FileExplorer() {
  return (
    <ul className="py-1.5 font-mono text-[12px] leading-6">
      {tree.map((group) => (
        <li key={group.name}>
          <div className="flex items-center gap-1.5 px-3 text-muted-foreground">
            <group.icon className="h-3.5 w-3.5 text-primary/80" />
            <span className="uppercase tracking-wider text-[10px]">{group.name}</span>
          </div>
          {group.open && (
            <ul>
              {group.children.map((f) => (
                <li
                  key={f.name}
                  className={`group flex cursor-default items-center justify-between pl-9 pr-3 hover:bg-row-hover ${
                    "active" in f && f.active ? "bg-row-hover text-primary" : ""
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <f.icon className="h-3.5 w-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{f.name}</span>
                  </span>
                  <span className="text-[10px] text-muted-foreground">{f.size}</span>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}
