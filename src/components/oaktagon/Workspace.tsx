import { useRef, useState } from "react";
import { Rnd } from "react-rnd";
import {
  Activity,
  AlignStartVertical,
  Bell,
  Bookmark,
  Clipboard,
  Database,
  Folder,
  Grid3x3,
  LayoutGrid,
  Magnet,
  MessageSquare,
  Settings,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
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
  chrome?: boolean;
};

const initialWindows: WindowDef[] = [
  { id: "files",     title: "File Explorer",             icon: Folder,        body: <FileExplorer />,                       x: 8,    y: 8,   w: 320, h: 420, chrome: true },
  { id: "ai",        title: "AI / Agent",                icon: MessageSquare, body: <AIChat />,                              x: 340,  y: 8,   w: 520, h: 420, chrome: true },
  { id: "prompts",   title: "Prompt & Template Manager", icon: Bookmark,      body: <PluginSlot label="Saved Prompts" />,    x: 870,  y: 8,   w: 360, h: 200, chrome: true },
  { id: "clipboard", title: "Clipboard Manager",         icon: Clipboard,     body: <RawInbox />,                            x: 870,  y: 218, w: 360, h: 210, chrome: true },
  { id: "sql",       title: "SQLite Editor",             icon: Database,      body: <SqlEditor />,                           x: 8,    y: 440, w: 850, h: 360, chrome: false },
  { id: "log",       title: "GEID — Activity Log",       icon: Activity,      body: <ActivityLog />,                         x: 870,  y: 440, w: 360, h: 360, chrome: true },
];

const GRID = 16;
const SNAP_THRESHOLD = 8;
const snap = (v: number) => Math.round(v / GRID) * GRID;

type Guide = { type: "v" | "h"; pos: number };

export function Workspace() {
  const [wins, setWins] = useState(initialWindows);
  const [order, setOrder] = useState(initialWindows.map((w) => w.id));
  const [snapGrid, setSnapGrid] = useState(true);
  const [snapObj, setSnapObj] = useState(true);
  const [guides, setGuides] = useState<Guide[]>([]);
  const canvasRef = useRef<HTMLDivElement>(null);

  const bringToFront = (id: string) =>
    setOrder((o) => [...o.filter((x) => x !== id), id]);

  const update = (id: string, patch: Partial<WindowDef>) =>
    setWins((ws) => ws.map((w) => (w.id === id ? { ...w, ...patch } : w)));

  // Snap a moving rect against the other windows' edges
  const snapRect = (
    id: string,
    x: number,
    y: number,
    w: number,
    h: number,
  ): { x: number; y: number; guides: Guide[] } => {
    let nx = snapGrid ? snap(x) : x;
    let ny = snapGrid ? snap(y) : y;
    const g: Guide[] = [];
    if (!snapObj) return { x: nx, y: ny, guides: g };

    const targets = wins.filter((o) => o.id !== id);
    const vEdges = [0]; // left wall
    const hEdges = [0];
    targets.forEach((o) => {
      vEdges.push(o.x, o.x + o.w);
      hEdges.push(o.y, o.y + o.h);
    });

    const myV = [nx, nx + w];
    const myH = [ny, ny + h];

    let bestV = SNAP_THRESHOLD + 1;
    let bestVDelta = 0;
    let bestVPos = 0;
    vEdges.forEach((e) => {
      myV.forEach((mv, i) => {
        const d = e - mv;
        if (Math.abs(d) < bestV) {
          bestV = Math.abs(d);
          bestVDelta = d;
          bestVPos = i === 0 ? e : e;
        }
      });
    });
    if (bestV <= SNAP_THRESHOLD) {
      nx += bestVDelta;
      g.push({ type: "v", pos: bestVPos });
    }

    let bestH = SNAP_THRESHOLD + 1;
    let bestHDelta = 0;
    let bestHPos = 0;
    hEdges.forEach((e) => {
      myH.forEach((mh, i) => {
        const d = e - mh;
        if (Math.abs(d) < bestH) {
          bestH = Math.abs(d);
          bestHDelta = d;
          bestHPos = i === 0 ? e : e;
        }
      });
    });
    if (bestH <= SNAP_THRESHOLD) {
      ny += bestHDelta;
      g.push({ type: "h", pos: bestHPos });
    }

    return { x: nx, y: ny, guides: g };
  };

  // Auto-align: snap every window to the grid
  const autoAlign = () => {
    setWins((ws) =>
      ws.map((w) => ({
        ...w,
        x: snap(w.x),
        y: snap(w.y),
        w: snap(w.w),
        h: snap(w.h),
      })),
    );
  };

  // Auto-arrange: tile in a grid sized to canvas
  const autoArrange = () => {
    const c = canvasRef.current;
    if (!c) return;
    const W = c.clientWidth;
    const H = c.clientHeight;
    const n = wins.length;
    const cols = Math.ceil(Math.sqrt(n));
    const rows = Math.ceil(n / cols);
    const cellW = Math.floor(W / cols);
    const cellH = Math.floor(H / rows);
    setWins((ws) =>
      ws.map((w, i) => {
        const r = Math.floor(i / cols);
        const c2 = i % cols;
        return {
          ...w,
          x: snap(c2 * cellW + 4),
          y: snap(r * cellH + 4),
          w: snap(cellW - 8),
          h: snap(cellH - 8),
        };
      }),
    );
  };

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

        <div className="flex items-center gap-1">
          <ToolbarButton onClick={autoAlign} icon={AlignStartVertical} label="Auto align" />
          <ToolbarButton onClick={autoArrange} icon={LayoutGrid} label="Auto arrange" />
          <ToolbarToggle
            active={snapGrid}
            onClick={() => setSnapGrid((v) => !v)}
            icon={Grid3x3}
            label="Snap to grid"
          />
          <ToolbarToggle
            active={snapObj}
            onClick={() => setSnapObj((v) => !v)}
            icon={Magnet}
            label="Snap to object"
          />
          <span className="mx-2 h-4 w-px bg-border" />
          <span className="font-mono text-[10.5px] text-muted-foreground">connected · 3 dbs</span>
          <Bell className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
          <Settings className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
        </div>
      </header>

      <div
        ref={canvasRef}
        className="relative min-h-0 flex-1 overflow-hidden"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0)",
          backgroundSize: `${GRID}px ${GRID}px`,
        }}
      >
        {/* Snap guides */}
        {guides.map((g, i) =>
          g.type === "v" ? (
            <div
              key={i}
              className="pointer-events-none absolute top-0 bottom-0 w-px bg-primary/70"
              style={{ left: g.pos, zIndex: 9999 }}
            />
          ) : (
            <div
              key={i}
              className="pointer-events-none absolute right-0 left-0 h-px bg-primary/70"
              style={{ top: g.pos, zIndex: 9999 }}
            />
          ),
        )}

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
              dragGrid={snapGrid ? [1, 1] : undefined}
              resizeGrid={snapGrid ? [GRID, GRID] : undefined}
              dragHandleClassName={`drag-${w.id}`}
              onDragStart={() => bringToFront(w.id)}
              onMouseDown={() => bringToFront(w.id)}
              onDrag={(_e, d) => {
                const r = snapRect(w.id, d.x, d.y, w.w, w.h);
                setGuides(r.guides);
                if (r.x !== d.x) d.x = r.x;
                if (r.y !== d.y) d.y = r.y;
              }}
              onDragStop={(_, d) => {
                const r = snapRect(w.id, d.x, d.y, w.w, w.h);
                update(w.id, { x: r.x, y: r.y });
                setGuides([]);
              }}
              onResize={(_e, _dir, ref, _delta, pos) => {
                const r = snapRect(w.id, pos.x, pos.y, ref.offsetWidth, ref.offsetHeight);
                setGuides(r.guides);
              }}
              onResizeStop={(_e, _dir, ref, _delta, pos) => {
                update(w.id, {
                  w: snapGrid ? snap(ref.offsetWidth) : ref.offsetWidth,
                  h: snapGrid ? snap(ref.offsetHeight) : ref.offsetHeight,
                  x: pos.x,
                  y: pos.y,
                });
                setGuides([]);
              }}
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

function ToolbarButton({
  onClick,
  icon: Icon,
  label,
}: {
  onClick: () => void;
  icon: LucideIcon;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      className="flex items-center gap-1.5 rounded-sm border border-transparent px-2 py-1 font-mono text-[10.5px] text-foreground/80 hover:border-border hover:bg-surface-3"
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

function ToolbarToggle({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: LucideIcon;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={`flex items-center gap-1.5 rounded-sm border px-2 py-1 font-mono text-[10.5px] transition-colors ${
        active
          ? "border-primary/60 bg-primary/15 text-primary"
          : "border-transparent text-muted-foreground hover:border-border hover:bg-surface-3"
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}
