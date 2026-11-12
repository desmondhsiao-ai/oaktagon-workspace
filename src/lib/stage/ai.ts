import { AUDITOR_PROMPT } from './geid';
import { demoExtract, type Extraction, type Settings } from './model';
const instruction = AUDITOR_PROMPT;
export async function extract(text: string, image: string | undefined, s: Settings): Promise<Extraction> {
  if (s.provider === 'demo') return demoExtract(text);
  if (s.provider !== 'local' && !s.key.trim()) throw new Error('Add your API key in Settings first.');
  const model = s.model.trim() || ({ openai: 'gpt-4o-mini', gemini: 'gemini-2.5-flash', openrouter: 'openai/gpt-4o-mini', local: 'llama3.2' }[s.provider]);
  let url: string; let body: unknown; let headers: Record<string,string> = { 'Content-Type': 'application/json' };
  if (s.provider === 'gemini') {
    url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    headers['x-goog-api-key'] = s.key;
    const parts: unknown[] = [{ text: instruction + '\n\n' + text }];
    if (image) { const [meta, data] = image.split(','); parts.push({ inlineData: { mimeType: meta.slice(5).split(';')[0], data } }); }
    body = { contents: [{ parts }], generationConfig: { responseMimeType: 'application/json' } };
  } else {
    const base = s.provider === 'openai' ? 'https://api.openai.com/v1' : s.provider === 'openrouter' ? 'https://openrouter.ai/api/v1' : s.endpoint.replace(/\/$/, '');
    const parsed = new URL(base);
    if (parsed.username || parsed.password || !['https:', 'http:'].includes(parsed.protocol)) throw new Error('Use an HTTP(S) endpoint without embedded credentials.');
    if (parsed.protocol === 'http:' && !['localhost','127.0.0.1','[::1]'].includes(parsed.hostname)) throw new Error('Non-local endpoints must use HTTPS.');
    url = base + '/chat/completions';
    if (s.key) headers.Authorization = `Bearer ${s.key}`;
    body = { model, messages: [{ role: 'system', content: instruction }, { role: 'user', content: image ? [{ type: 'text', text: text || 'Extract visible workplace context.' }, { type: 'image_url', image_url: { url: image } }] : text }] };
  }
  const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(60000), credentials: 'omit' });
  if (!response.ok) throw new Error(`Provider returned ${response.status}. Check your key, model, quota and endpoint permissions.`);
  const result = await response.json();
  const raw = s.provider === 'gemini' ? result.candidates?.[0]?.content?.parts?.map((p: {text?:string}) => p.text || '').join('') : result.choices?.[0]?.message?.content;
  if (typeof raw !== 'string') throw new Error('The provider returned no extraction.');
  const parsed = JSON.parse(raw.replace(/^\s*```(?:json)?\s*/, '').replace(/\s*```\s*$/, ''));
  if (typeof parsed.summary !== 'string' || !['decisions','objectives','quotes'].every(k => Array.isArray(parsed[k]) && parsed[k].every((v: unknown) => typeof v === 'string'))) throw new Error('The provider returned an invalid extraction.');
  const arr = (k: string) => Array.isArray(parsed[k]) ? parsed[k].filter((x: unknown) => typeof x === 'string') : [];
  const conf = Number(parsed.confidence);
  return { summary: parsed.summary, decisions: parsed.decisions, objectives: parsed.objectives, keyPoints: arr('keyPoints'), contentType: typeof parsed.contentType === 'string' ? parsed.contentType : 'unknown', rationale: typeof parsed.rationale === 'string' ? parsed.rationale : 'NA', confidence: Number.isFinite(conf) ? Math.max(0, Math.min(1, conf)) : 0, meta: { sender: String(parsed.sender ?? 'NA'), recipients: String(parsed.recipients ?? 'NA'), subject: String(parsed.subject ?? 'NA'), documentDate: String(parsed.documentDate ?? 'NA') }, quotes: image ? parsed.quotes : parsed.quotes.filter((q: string) => text.includes(q)), engine: `${s.provider} · ${model}` };
}
