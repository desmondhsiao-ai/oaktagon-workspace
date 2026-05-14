import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface PanelProps {
  title: string;
  icon: LucideIcon;
  children: ReactNode;
  actions?: ReactNode;
}

export function Panel({ title, icon: Icon, children, actions }: PanelProps) {
  return (
    <section className="flex min-h-0 flex-col overflow-hidden rounded-md border border-border bg-surface shadow-[var(--shadow-panel)]">
      <header className="flex h-9 shrink-0 items-center justify-between border-b border-border bg-surface-2 px-3">
        <div className="flex items-center gap-2">
          <Icon className="h-3.5 w-3.5 text-primary" strokeWidth={2.25} />
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground/90">
            {title}
          </h2>
        </div>
        {actions ? <div className="flex items-center gap-1.5">{actions}</div> : null}
      </header>
      <div className="min-h-0 flex-1 overflow-auto">{children}</div>
    </section>
  );
}
