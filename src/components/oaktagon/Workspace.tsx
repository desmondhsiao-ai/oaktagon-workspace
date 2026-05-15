import {
  Activity,
  Bell,
  Bookmark,
  Clipboard,
  Folder,
  MessageSquare,
  Settings,
} from "lucide-react";
import { Panel } from "./Panel";
import { FileExplorer } from "./FileExplorer";
import { AIChat } from "./AIChat";
import { RawInbox } from "./RawInbox";
import { PluginSlot } from "./PluginSlot";
import { ActivityLog } from "./ActivityLog";
import { SqlEditor } from "./SqlEditor";

export function Workspace() {
  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-background text-foreground">
      {/* App chrome */}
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

      {/* Main grid: 3 cols x 3 rows
          col 1: File Explorer (rows 1-2)   | col 2: AI (rows 1-2)   | col 3: Saved (1), Clipboard (2)
          row 3: SQLite editor (cols 1-2)                                            | GEID (col 3)
      */}
      <div className="grid min-h-0 flex-1 grid-cols-3 grid-rows-[1fr_1fr_1fr] gap-px bg-border-strong p-px">
        <div className="col-start-1 row-span-2 min-h-0">
          <Panel title="File Explorer" icon={Folder}>
            <FileExplorer />
          </Panel>
        </div>

        <div className="col-start-2 row-span-2 min-h-0">
          <Panel title="AI / Agent" icon={MessageSquare}>
            <AIChat />
          </Panel>
        </div>

        <div className="col-start-3 row-start-1 min-h-0">
          <Panel title="Prompt & Template Manager" icon={Bookmark}>
            <PluginSlot label="Saved Prompts / Templates" />
          </Panel>
        </div>

        <div className="col-start-3 row-start-2 min-h-0">
          <Panel title="Clipboard Manager" icon={Clipboard}>
            <RawInbox />
          </Panel>
        </div>

        <div className="col-span-2 col-start-1 row-start-3 min-h-0">
          <SqlEditor />
        </div>

        <div className="col-start-3 row-start-3 min-h-0">
          <Panel title="GEID — Activity Log" icon={Activity}>
            <ActivityLog />
          </Panel>
        </div>
      </div>
    </div>
  );
}
