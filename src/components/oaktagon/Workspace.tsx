import {
  Activity,
  Bell,
  Folder,
  Inbox,
  MessageSquare,
  Puzzle,
  Settings,
} from "lucide-react";
import { Panel } from "./Panel";
import { FileExplorer } from "./FileExplorer";
import { RawInbox } from "./RawInbox";
import { AIChat } from "./AIChat";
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

      {/* Top 60% — 3x2 grid */}
      <div className="grid min-h-0 shrink-0 basis-[60%] grid-cols-3 grid-rows-2 gap-2 p-2">
        <Panel title="File Explorer" icon={Folder}>
          <FileExplorer />
        </Panel>
        <Panel title="Raw Data Inbox" icon={Inbox}>
          <RawInbox />
        </Panel>
        <Panel title="AI Chat / Tasks" icon={MessageSquare}>
          <AIChat />
        </Panel>
        <Panel title="Plugin Slot A" icon={Puzzle}>
          <PluginSlot label="Plugin Slot A" />
        </Panel>
        <Panel title="Plugin Slot B" icon={Puzzle}>
          <PluginSlot label="Plugin Slot B" />
        </Panel>
        <Panel title="Notifications / Activity" icon={Activity}>
          <ActivityLog />
        </Panel>
      </div>

      {/* Bottom 40% — SQLite editor */}
      <div className="min-h-0 flex-1">
        <SqlEditor />
      </div>
    </div>
  );
}
