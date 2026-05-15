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
import { PanelGroup, Panel as RPanel, PanelResizeHandle } from "react-resizable-panels";

const VHandle = () => (
  <PanelResizeHandle className="relative w-px shrink-0 bg-border-strong cursor-col-resize after:absolute after:inset-y-0 after:-left-1 after:-right-1 after:content-[''] hover:bg-primary/60 data-[resize-handle-state=drag]:bg-primary transition-colors" />
);
const HHandle = () => (
  <PanelResizeHandle className="relative h-px shrink-0 bg-border-strong cursor-row-resize after:absolute after:inset-x-0 after:-top-1 after:-bottom-1 after:content-[''] hover:bg-primary/60 data-[resize-handle-state=drag]:bg-primary transition-colors" />
);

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

      {/* Resizable workspace */}
      <div className="min-h-0 flex-1 bg-border-strong">
        <PanelGroup direction="vertical" className="flex h-full w-full flex-col">
          <RPanel defaultSize={66} minSize={20} className="min-h-0">
            <PanelGroup direction="horizontal" className="flex h-full w-full">
              <RPanel defaultSize={28} minSize={12} className="min-w-0">
                <Panel title="File Explorer" icon={Folder}>
                  <FileExplorer />
                </Panel>
              </RPanel>
              <VHandle />
              <RPanel defaultSize={44} minSize={20} className="min-w-0">
                <Panel title="AI / Agent" icon={MessageSquare}>
                  <AIChat />
                </Panel>
              </RPanel>
              <VHandle />
              <RPanel defaultSize={28} minSize={14} className="min-w-0">
                <PanelGroup direction="vertical" className="flex h-full w-full flex-col">
                  <RPanel defaultSize={45} minSize={15} className="min-h-0">
                    <Panel title="Prompt & Template Manager" icon={Bookmark}>
                      <PluginSlot label="Saved Prompts / Templates" />
                    </Panel>
                  </RPanel>
                  <HHandle />
                  <RPanel defaultSize={55} minSize={15} className="min-h-0">
                    <Panel title="Clipboard Manager" icon={Clipboard}>
                      <RawInbox />
                    </Panel>
                  </RPanel>
                </PanelGroup>
              </RPanel>
            </PanelGroup>
          </RPanel>

          <HHandle />

          <RPanel defaultSize={34} minSize={15} className="min-h-0">
            <PanelGroup direction="horizontal" className="flex h-full w-full">
              <RPanel defaultSize={72} minSize={30} className="min-w-0">
                <SqlEditor />
              </RPanel>
              <VHandle />
              <RPanel defaultSize={28} minSize={14} className="min-w-0">
                <Panel title="GEID — Activity Log" icon={Activity}>
                  <ActivityLog />
                </Panel>
              </RPanel>
            </PanelGroup>
          </RPanel>
        </PanelGroup>
      </div>
    </div>
  );
}
