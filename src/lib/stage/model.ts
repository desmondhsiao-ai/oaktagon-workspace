export type EventType = 'Decision' | 'Instruction' | 'Checkpoint' | 'Blocker';
import { classify, headerField } from './geid';
import type { Vfl } from './vfl';
export type Extraction = { summary: string; decisions: string[]; objectives: string[]; quotes: string[]; engine: string; contentType?: string; keyPoints?: string[]; rationale?: string; confidence?: number; meta?: { sender?: string; recipients?: string; subject?: string; documentDate?: string } };
export type Entry = Extraction & { id: string; timestamp: string; type: EventType; parentId: string | null; source: string; context: string; image?: string; done: boolean; geid?: string; parentGeid?: string | null; xml?: string; vfl?: Vfl };
export type Objective = { id: string; text: string; assignee: string; evidence: string; verified: boolean };
export type Master = { id: string; name: string; size: number; bytes: Blob; locked: boolean; entryId: string; objectives: Objective[]; version: number };
export type State = { entries: Entry[]; masters: Master[] };
export type Settings = { provider: 'demo' | 'openai' | 'gemini' | 'openrouter' | 'local'; key: string; endpoint: string; model: string; fallback: boolean };
export const defaultSettings: Settings = { provider: 'demo', key: '', endpoint: 'http://localhost:11434/v1', model: '', fallback: false };
export function ancestors(entries: Entry[], id: string): Entry[] {
  const result: Entry[] = []; const seen = new Set([id]);
  let current = entries.find(e => e.id === id);
  while (current?.parentId) {
    const parent = entries.find(e => e.id === current?.parentId);
    if (!parent || seen.has(parent.id)) break;
    seen.add(parent.id); result.unshift(parent); current = parent;
  }
  return result;
}
export function canUnlock(master: Master) { return master.locked && master.objectives.length > 0 && master.objectives.every(o => o.verified && o.assignee.trim() && o.evidence.trim()); }
export function verify(o: Objective): Objective {
  if (!o.assignee.trim() || !o.evidence.trim()) throw new Error('Assign an owner and record completion evidence before verification.');
  return { ...o, verified: true };
}
export function unlock(master: Master): Master {
  if (!canUnlock(master)) throw new Error('Every assigned objective must have verified completion evidence before unlocking.');
  return { ...master, locked: false, version: master.version + 1 };
}
export function demoExtract(text: string): Extraction {
  const sentences = text.split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(Boolean);
  const body = sentences.filter(s => !/^(from|to|cc|subject|date):/i.test(s));
  const decisions = body.filter(s => /\b(approved|decided|agreed|we will|selected|confirmed)\b/i.test(s));
  const objectives = body.filter(s => /\b(must|please|need to|shall|action:|assigned to|by (mon|tue|wed|thu|fri|eod|\d))/i.test(s));
  return { summary: body.slice(0, 2).join(' ') || (text.trim() ? 'NA' : 'Image captured. Add a transcription or use a vision-capable AI model.'), keyPoints: body.slice(0, 5), decisions, objectives, quotes: body.slice(0, 3), contentType: classify(text), rationale: 'Demo rules: verbatim sentence extraction, no inference.', confidence: text.trim() ? 0.4 : 0, meta: { sender: headerField(text, 'From'), recipients: headerField(text, 'To'), subject: headerField(text, 'Subject'), documentDate: headerField(text, 'Date') }, engine: 'Demo · zero-speculation rules' };
}
