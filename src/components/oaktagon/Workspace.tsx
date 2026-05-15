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
import { Group, Panel as RPanel, Separator } from "react-resizable-panels";

const VHandle = () => (
  <Separator className="w-px shrink-0 bg-border-strong hover:bg-primary/60 transition-colors data-[resize-handle-state=drag]:bg-primary cursor-col-resize" />
);
const HHandle = () => (
  <Separator className="h-px shrink-0 bg-border-strong hover:bg-primary/60 transition-colors data-[resize-handle-state=drag]:bg-primary cursor-row-resize" />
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
        <ResizablePanelGroup direction="vertical">
          {/* Top region: File Explorer | AI | (Prompt / Clipboard) */}
          <ResizablePanel defaultSize={66} minSize={20}>
            <ResizablePanelGroup direction="horizontal">
              <ResizablePanel defaultSize={28} minSize={12}>
                <Panel title="File Explorer" icon={Folder}>
                  <FileExplorer />
                </Panel>
              </ResizablePanel>
              <ResizableHandle />
              <ResizablePanel defaultSize={44} minSize={20}>
                <Panel title="AI / Agent" icon={MessageSquare}>
                  <AIChat />
                </Panel>
              </ResizablePanel>
              <ResizableHandle />
              <ResizablePanel defaultSize={28} minSize={14}>
                <ResizablePanelGroup direction="vertical">
                  <ResizablePanel defaultSize={45} minSize={15}>
                    <Panel title="Prompt & Template Manager" icon={Bookmark}>
                      <PluginSlot label="Saved Prompts / Templates" />
                    </Panel>
                  </ResizablePanel>
                  <ResizableHandle />
                  <ResizablePanel defaultSize={55} minSize={15}>
                    <Panel title="Clipboard Manager" icon={Clipboard}>
                      <RawInbox />
                    </Panel>
                  </ResizablePanel>
                </ResizablePanelGroup>
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>

          <ResizableHandle />

          {/* Bottom region: SqlEditor | GEID */}
          <ResizablePanel defaultSize={34} minSize={15}>
            <ResizablePanelGroup direction="horizontal">
              <ResizablePanel defaultSize={72} minSize={30}>
                <SqlEditor />
              </ResizablePanel>
              <ResizableHandle />
              <ResizablePanel defaultSize={28} minSize={14}>
                <Panel title="GEID — Activity Log" icon={Activity}>
                  <ActivityLog />
                </Panel>
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}
