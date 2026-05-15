import { useState } from "react";
import { Rnd } from "react-rnd";
import {
  Activity,
  Bell,
  Bookmark,
  Clipboard,
  Database,
  Folder,
  MessageSquare,
  Settings,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Panel } from "./Panel";
import { FileExplorer } from "./FileExplorer";
import { AIChat } from "./AIChat";
import { RawInbox } from "./RawInbox";
import { PluginSlot } from "./PluginSlot";
import { ActivityLog } from "./ActivityLog";
import { SqlEditor } from "./SqlEditor";

type WindowDef = {
  id: string;
  title: string;
  icon: LucideIcon;
  body: React.ReactNode;
  x: number;
  y: number;
  w: number;
  h: number;
  chrome?: boolean; // wrap in Panel chrome
};

const initialWindows: WindowDef[] = [
  { id: "files",     title: "File Explorer",            icon: Folder,        body: <FileExplorer />,                       x: 8,    y: 8,   w: 320, h: 420, chrome: true },
  { id: "ai",        title: "AI / Agent",               icon: MessageSquare, body: <AIChat />,                              x: 340,  y: 8,   w: 520, h: 420, chrome: true },
  { id: "prompts",   title: "Prompt & Template Manager",icon: Bookmark,      body: <PluginSlot label="Saved Prompts" />,    x: 870,  y: 8,   w: 360, h: 200, chrome: true },
  { id: "clipboard", title: "Clipboard Manager",        icon: Clipboard,     body: <RawInbox />,                            x: 870,  y: 218, w: 360, h: 210, chrome: true },
  { id: "sql",       title: "SQLite Editor",            icon: Database,      body: <SqlEditor />,                           x: 8,    y: 440, w: 850, h: 360, chrome: false },
  { id: "log",       title: "GEID — Activity Log",      icon: Activity,      body: <ActivityLog />,                         x: 870,  y: 440, w: 360, h: 360, chrome: true },
];

export function Workspace() {
  const [wins, setWins] = useState(initialWindows);
  const [order, setOrder] = useState(initialWindows.map((w) => w.id));

  const bringToFront = (id: string) =>
    setOrder((o) => [...o.filter((x) => x !== id), id]);

  const update = (id: string, patch: Partial<WindowDef>) =>
    setWins((ws) => ws.map((w) => (w.id === id ? { ...w, ...patch } : w)));

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-background text-foreground">
      <header className="flex h-10 shrink-0 items-center justify-between border-b border-border-strong bg-surface-2 px-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-5 w-5 items-center justify-center rounded-sm bg-primary text-primary-foreground">
            <span className="font-mono text-[10px] font-bold">O</span>
          </div>
          <span className="text-[13px] font-semibold tracking-tight">Oaktagon</span>
          <span className="text-muted-foreground">/</span>
          <span className="font-mono text-[11px] text-muted-foreground">workspace · acme-co</span>
        </div>
        <div className="flex items-center gap-3 text-muted-foreground">
          <span className="font-mono text-[10.5px]">connected · 3 dbs</span>
          <Bell className="h-3.5 w-3.5" />
          <Settings className="h-3.5 w-3.5" />
        </div>
      </header>

      {/* Floating workspace canvas */}
      <div
        className="relative min-h-0 flex-1 overflow-hidden"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0)",
          backgroundSize: "16px 16px",
        }}
      >
        {wins.map((w) => {
          const z = order.indexOf(w.id) + 10;
          const Icon = w.icon;
          return (
            <Rnd
              key={w.id}
              size={{ width: w.w, height: w.h }}
              position={{ x: w.x, y: w.y }}
              minWidth={240}
              minHeight={140}
              bounds="parent"
              dragHandleClassName={`drag-${w.id}`}
              onDragStart={() => bringToFront(w.id)}
              onMouseDown={() => bringToFront(w.id)}
              onDragStop={(_, d) => update(w.id, { x: d.x, y: d.y })}
              onResizeStop={(_e, _dir, ref, _delta, pos) =>
                update(w.id, {
                  w: ref.offsetWidth,
                  h: ref.offsetHeight,
                  x: pos.x,
                  y: pos.y,
                })
              }
              style={{ zIndex: z }}
              className="overflow-hidden rounded-md border border-border-strong bg-surface shadow-[var(--shadow-panel)]"
            >
              {w.chrome ? (
                <div className="flex h-full min-h-0 flex-col">
                  <header
                    className={`drag-${w.id} flex h-9 shrink-0 cursor-move items-center justify-between border-b border-border bg-surface-2 px-3 select-none`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="h-3.5 w-3.5 text-primary" strokeWidth={2.25} />
                      <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground/90">
                        {w.title}
                      </h2>
                    </div>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {Math.round(w.w)}×{Math.round(w.h)}
                    </span>
                  </header>
                  <div className="min-h-0 flex-1 overflow-auto">{w.body}</div>
                </div>
              ) : (
                // SqlEditor brings its own toolbar; add a thin drag strip on top
                <div className="flex h-full min-h-0 flex-col">
                  <div
                    className={`drag-${w.id} flex h-5 shrink-0 cursor-move items-center justify-between border-b border-border bg-surface-3 px-2 select-none`}
                  >
                    <span className="font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
                      {w.title}
                    </span>
                    <span className="font-mono text-[9.5px] text-muted-foreground">
                      {Math.round(w.w)}×{Math.round(w.h)}
                    </span>
                  </div>
                  <div className="min-h-0 flex-1 overflow-hidden">{w.body}</div>
                </div>
              )}
            </Rnd>
          );
        })}
      </div>
    </div>
  );
}
