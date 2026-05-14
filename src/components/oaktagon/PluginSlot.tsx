import { Puzzle } from "lucide-react";

export function PluginSlot({ label }: { label: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-md border border-dashed border-border-strong bg-surface-2">
        <Puzzle className="h-5 w-5 text-primary/70" />
      </div>
      <div>
        <p className="text-[13px] font-semibold text-foreground">{label}</p>
        <p className="mt-1 text-[11px] text-muted-foreground">
          Drop a plugin here to extend the workspace.
        </p>
      </div>
      <button
        disabled
        className="rounded-sm border border-border-strong bg-surface-3 px-2.5 py-1 text-[10px] uppercase tracking-wider text-muted-foreground"
      >
        Browse plugins
      </button>
    </div>
  );
}
