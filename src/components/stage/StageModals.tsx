import { useEffect, useState } from 'react';
import { Clipboard, Monitor, Upload, Sparkles, Save, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useStage } from './StageProvider';
import { extract } from '@/lib/stage/ai';
import { fingerprint, type Vfl } from '@/lib/stage/vfl';
import { buildXml, makeGeid } from '@/lib/stage/geid';
import { VflTile } from './VflTile';
import { demoExtract, type Extraction, type EventType, type Settings } from '@/lib/stage/model';
const field = 'w-full min-w-0 rounded-sm border border-border-strong bg-surface-2 px-2 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary';
async function dataUrl(blob: Blob): Promise<string> { return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Image read failed.')); reader.onerror = () => reject(new Error('Image read failed.')); reader.readAsDataURL(blob); }); }
export function Confidence({ value }: { value?: number }) { const v = value ?? 0; const tone = v >= .75 ? 'border-chart-3 text-chart-3' : v >= .45 ? 'border-primary text-primary' : 'border-destructive text-destructive'; return <span className={'border px-1 font-mono text-[10px] ' + tone}>CONF {v.toFixed(2)}</span>; }
export function StageModals() {
  const { captureOpen, setCaptureOpen, settingsOpen, setSettingsOpen, settings, setSettings, state, selected, addEntry, setNotice } = useStage();
  const [text, setText] = useState(''); const [image, setImage] = useState<string>(); const [source, setSource] = useState('Manual');
  const [result, setResult] = useState<Extraction>(); const [type, setType] = useState<EventType>('Decision'); const [parent, setParent] = useState('');
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [draft, setDraft] = useState<Settings>(settings); const [confirmed, setConfirmed] = useState(false); const [vfl, setVfl] = useState<Vfl>();
  useEffect(() => { setVfl(undefined); if (!image) return; let on = true; fingerprint(image).then(f => { if (on) setVfl(f); }).catch(() => {}); return () => { on = false; }; }, [image]);
  useEffect(() => { if (settingsOpen) setDraft(settings); }, [settingsOpen, settings]);
  useEffect(() => { if (captureOpen) setParent(selected || ''); }, [captureOpen, selected]);
  function changeText(value: string) { setText(value); setResult(undefined); setConfirmed(false); }
  async function clipboard() {
    setError(''); try {
      if (!navigator.clipboard) throw new Error('Clipboard access is unavailable. Paste below or upload an image.');
      let content = ''; let picture: string | undefined;
      if (navigator.clipboard.read) { const items = await navigator.clipboard.read(); for (const item of items) { if (item.types.includes('text/plain')) content += await (await item.getType('text/plain')).text(); const mime = item.types.find(t => t.startsWith('image/')); if (mime) { const blob = await item.getType(mime); if (blob.size > 10 * 1024 * 1024) throw new Error('Clipboard image exceeds 10 MB.'); picture = await dataUrl(blob); } } }
      else content = await navigator.clipboard.readText();
      if (!content && !picture) throw new Error('No text or image in clipboard. Paste below or upload an image.');
      changeText(content); setImage(picture); setSource('Clipboard');
    } catch (e) { setError(e instanceof Error ? e.message : 'Clipboard permission was denied. Paste below instead.'); }
  }
  async function captureScreen() {
    setError(''); let stream: MediaStream | undefined;
    try {
      if (!navigator.mediaDevices?.getDisplayMedia) throw new Error('Screen capture is unavailable in this browser. Upload a screenshot instead.');
      stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
      const video = document.createElement('video'); video.srcObject = stream; video.muted = true; await video.play();
      if (!video.videoWidth) throw new Error('No screen frame available. Try again.');
      const scale = Math.min(1, 1920 / video.videoWidth); const canvas = document.createElement('canvas'); canvas.width = Math.round(video.videoWidth * scale); canvas.height = Math.round(video.videoHeight * scale);
      const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('Capture failed.'); ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      setImage(canvas.toDataURL('image/jpeg', .85)); changeText(''); setSource('Screen / window'); video.srcObject = null;
    } catch (e) { setError(e instanceof Error ? e.message : 'Screen capture was cancelled.'); } finally { stream?.getTracks().forEach(t => t.stop()); }
  }
  async function analyze() {
    setBusy(true); setError(''); setConfirmed(false);
    try { setResult(await extract(text, image, settings)); }
    catch (e) { const message = e instanceof Error ? e.message : 'Provider unavailable. Check CORS and local network permissions.'; setError(message); if (settings.fallback) setResult({ ...demoExtract(text), engine: 'Demo fallback · provider failed' }); }
    finally { setBusy(false); }
  }
  function save() {
    if (!result || !confirmed) return;
    const parentId = parent === 'selected' ? selected : parent || null;
    if (parentId && !state.entries.some(e => e.id === parentId)) { setError('The parent log is no longer available.'); return; }
    const geid = makeGeid(); const parentGeid = parentId ? state.entries.find(e => e.id === parentId)?.geid ?? null : null;
    const xml = buildXml({ ...result, geid, parentGeid, timestamp: new Date().toISOString(), eventType: type, source, contentType: result.contentType || 'unknown', vflHash: vfl?.hash });
    try { addEntry({ ...result, summary: result.summary.trim(), type, parentId, source, context: text, image, done: false, geid, parentGeid, xml, vfl }); setNotice('Context recorded · extraction reviewed'); setCaptureOpen(false); setResult(undefined); setText(''); setImage(undefined); setParent(''); setError(''); setConfirmed(false); } catch(e) { setError(e instanceof Error ? e.message : 'Could not save.'); }
  }
  return <>
    <Dialog open={captureOpen} onOpenChange={v => { if (!busy) setCaptureOpen(v); }}><DialogContent className="max-h-[90dvh] max-w-3xl overflow-y-auto gap-3 p-4">
      <DialogTitle className="text-sm">Log (Oaktagon)</DialogTitle><DialogDescription className="text-xs">Capture context · review extraction · connect a decision</DialogDescription>
      <div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" onClick={clipboard} disabled={busy}><Clipboard />Clipboard</Button><Button size="sm" variant="outline" onClick={captureScreen} disabled={busy}><Monitor />Screen / window</Button><Button size="sm" variant="outline" asChild><label className="cursor-pointer"><Upload />Image<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" aria-label="Upload capture image" onChange={async e => { const file = e.target.files?.[0]; if (!file) return; if (file.size > 10 * 1024 * 1024) { setError('Image exceeds 10 MB.'); return; } setImage(await dataUrl(file)); setResult(undefined); setSource('Image upload'); }} /></label></Button><span className="ml-auto self-center font-mono text-[10px] text-muted-foreground">{source}</span></div>
      <label className="text-xs">Context<textarea aria-label="Captured context" value={text} onChange={e => { changeText(e.target.value); setSource('Manual / pasted'); }} rows={5} className={field + ' mt-1 font-mono'} placeholder="Paste text or read your clipboard…" /></label>
      {image && <div className="flex gap-2 items-start"><img src={image} alt="Captured context preview" className="max-h-48 max-w-full object-contain border border-border" /><Button size="sm" variant="ghost" onClick={() => { setImage(undefined); setResult(undefined); }}>Remove image</Button>{vfl && <VflTile vfl={vfl} />}</div>}
      <Button size="sm" onClick={analyze} disabled={busy || (!text.trim() && !image)}>{busy ? <LoaderCircle className="animate-spin" /> : <Sparkles />}{busy ? 'Extracting…' : 'Extract context'}</Button>
      {error && <p role="alert" className="text-xs text-destructive">{error} {settings.provider === 'local' && 'Local servers need CORS enabled and browser permission for local network access.'}</p>}
      {result && <div className="space-y-2 border-t border-border pt-3">
        <div className="flex flex-wrap gap-2 font-mono text-[10px]"><span className="text-primary">{result.engine}</span><span className="border border-border px-1 text-muted-foreground">{result.contentType || 'unknown'}</span><Confidence value={result.confidence} /></div>
        {!!result.keyPoints?.length && <label className="block text-xs">Key points<textarea aria-label="Key points" className={field + ' mt-1'} rows={2} value={result.keyPoints.join('\n')} onChange={e => { setResult({ ...result, keyPoints: e.target.value.split('\n').filter(Boolean) }); setConfirmed(false); }} /></label>}
        <label className="block text-xs">Summary<textarea className={field + ' mt-1'} aria-label="Extracted summary" value={result.summary} onChange={e => { setResult({ ...result, summary: e.target.value }); setConfirmed(false); }} /></label>
        {(['decisions','objectives','quotes'] as const).map(k => <label key={k} className="block text-xs capitalize">{k === 'objectives' ? 'Assigned actions' : k === 'decisions' ? 'Explicit decisions' : 'Verbatim quotes'}<textarea aria-label={`Extracted ${k}`} className={field + ' mt-1'} rows={2} value={result[k].join('\n')} onChange={e => { setResult({ ...result, [k]: e.target.value.split('\n').filter(Boolean) }); setConfirmed(false); }} /></label>)}
        <div className="grid grid-cols-2 gap-2"><label className="text-xs">Event type<select className={field} value={type} onChange={e => setType(e.target.value as EventType)}>{['Decision','Instruction','Checkpoint','Blocker'].map(v => <option key={v}>{v}</option>)}</select></label><label className="text-xs">Parent decision<select aria-label="Parent decision" className={field} value={parent} onChange={e => setParent(e.target.value)}><option value="">New root</option>{state.entries.map((e,i) => <option key={e.id} value={e.id}>#{i+1} · {e.summary.slice(0,50)}</option>)}</select></label></div>
        <label className="flex items-start gap-2 text-xs"><input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />I reviewed the extraction and confirmed quoted text against the source.</label>
        <Button size="sm" onClick={save} disabled={!confirmed || !result.summary.trim()}><Save />Save log</Button>
      </div>}
    </DialogContent></Dialog>
    <Dialog open={settingsOpen} onOpenChange={v => { if (v) setDraft(settings); setSettingsOpen(v); }}><DialogContent className="max-w-lg gap-3 p-4"><DialogTitle className="text-sm">AI engine settings</DialogTitle><DialogDescription className="text-xs">Keys stay in this tab’s memory. Context goes directly to your selected provider only when you extract.</DialogDescription>
      <label className="text-xs">Provider<select aria-label="AI provider" className={field} value={draft.provider} onChange={e => setDraft({ ...draft, provider: e.target.value as Settings['provider'], key: '', model: '' })}>{[['demo','Demo · local rules'],['openai','OpenAI'],['gemini','Gemini'],['openrouter','OpenRouter'],['local','Local · Ollama / llama.cpp']].map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></label>
      {draft.provider !== 'demo' && <><label className="text-xs">API key{draft.provider === 'local' && ' (optional)'}<input aria-label="API key" type="password" autoComplete="off" className={field} value={draft.key} onChange={e => setDraft({ ...draft, key: e.target.value })} /></label><label className="text-xs">Model<input className={field} aria-label="AI model" value={draft.model} placeholder="Provider default" onChange={e => setDraft({ ...draft, model: e.target.value })} /></label>{draft.provider === 'local' && <label className="text-xs">OpenAI-compatible base URL<input aria-label="Local endpoint" className={field} value={draft.endpoint} onChange={e => setDraft({ ...draft, endpoint: e.target.value })} /></label>}<label className="flex gap-2 text-xs"><input type="checkbox" checked={draft.fallback} onChange={e => setDraft({ ...draft, fallback: e.target.checked })} />Allow clearly labelled demo fallback if the provider fails</label></>}
      <p className="text-xs text-muted-foreground">Demo uses text rules, not AI or image recognition. Local image extraction requires a vision model. Browser permissions and provider CORS policies may restrict direct requests.</p>
      <Button size="sm" onClick={() => { setSettings(draft); setSettingsOpen(false); setNotice(`AI engine: ${draft.provider} · session only`); }}>Apply settings</Button>
    </DialogContent></Dialog>
  </>;
}
