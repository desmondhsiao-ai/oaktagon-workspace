import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { defaultSettings, type Entry, type Master, type Settings, type State } from '@/lib/stage/model';
import { loadState, saveState } from '@/lib/stage/storage';
type Context = { state: State; setState: React.Dispatch<React.SetStateAction<State>>; settings: Settings; setSettings: React.Dispatch<React.SetStateAction<Settings>>; selected: string | null; setSelected: (id: string | null) => void; captureOpen: boolean; setCaptureOpen: (v: boolean) => void; settingsOpen: boolean; setSettingsOpen: (v: boolean) => void; notice: string; setNotice: (s: string) => void; addEntry: (entry: Omit<Entry,'id'|'timestamp'>) => string; addMaster: (file: File, entryId: string) => Promise<void> };
const StageContext = createContext<Context | null>(null);
export function useStage() { const c = useContext(StageContext); if (!c) throw new Error('Stage context missing'); return c; }
export function StageProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ entries: [], masters: [] });
  const [settings, setSettings] = useState(defaultSettings);
  const [selected, setSelected] = useState<string | null>(null);
  const [captureOpen, setCaptureOpen] = useState(false); const [settingsOpen, setSettingsOpen] = useState(false);
  const [notice, setNotice] = useState('Device-local · ready'); const [ready, setReady] = useState(false); const queue = useRef(Promise.resolve());
  useEffect(() => { let active = true; loadState().then(s => { if (active) { if (s) setState(s); setReady(true); } }).catch(() => { if (active) { setNotice('Storage unavailable — records will not survive closing this page.'); setReady(true); } }); return () => { active = false; }; }, []);
  useEffect(() => { if (!ready) return; queue.current = queue.current.catch(() => {}).then(() => saveState(state)).catch(() => setNotice('Could not save records. Export a backup before closing.')); }, [state, ready]);
  function addEntry(entry: Omit<Entry,'id'|'timestamp'>) { if (!ready) throw new Error('Workspace is still loading.'); const id = crypto.randomUUID(); setState(s => ({ ...s, entries: [...s.entries, { ...entry, id, timestamp: new Date().toISOString() }] })); setSelected(id); return id; }
  async function addMaster(file: File, entryId: string) {
    if (file.size > 25 * 1024 * 1024) throw new Error('Choose a master file smaller than 25 MB.');
    const entry = state.entries.find(e => e.id === entryId); if (!entry) throw new Error('Select a decision log first.');
    const master: Master = { id: crypto.randomUUID(), name: file.name, size: file.size, bytes: file, locked: true, entryId, version: 1, objectives: entry.objectives.map(text => ({ id: crypto.randomUUID(), text, assignee: '', evidence: '', verified: false })) };
    setState(s => ({ ...s, masters: [...s.masters, master] })); setNotice(`Locked workspace copy: ${file.name}`);
  }
  return <StageContext.Provider value={{ state, setState, settings, setSettings, selected, setSelected, captureOpen, setCaptureOpen, settingsOpen, setSettingsOpen, notice, setNotice, addEntry, addMaster }}>{children}</StageContext.Provider>;
}
