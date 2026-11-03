import { describe, expect, test } from 'bun:test';
import { ancestors, canUnlock, demoExtract, unlock, verify, type Entry, type Master } from './model';
const objective = { id:'o1', text:'Verify completion before unlocking', assignee:'', evidence:'', verified:false };
function master(): Master { return { id:'m', name:'master.txt', size:0, bytes:new Blob(), locked:true, entryId:'root', objectives:[{...objective}], version:1 }; }
describe('Stage Lock', () => {
  test('cannot unlock before all objectives are verified', () => { expect(canUnlock(master())).toBe(false); expect(() => unlock(master())).toThrow(); });
  test('verification requires assigned owner and completion evidence', () => { expect(() => verify(objective)).toThrow(); expect(() => verify({...objective,assignee:'Desmond'})).toThrow(); expect(verify({...objective,assignee:'Desmond',evidence:'Reviewed source document'}).verified).toBe(true); });
  test('unlock succeeds after verified completion and preserves file bytes', () => { const m=master(); m.objectives=[verify({...objective,assignee:'Desmond',evidence:'Checked objective'})]; expect(unlock(m).locked).toBe(false); expect(unlock(m).bytes).toBe(m.bytes); });
  test('an empty objective set cannot unlock', () => { expect(canUnlock({...master(), objectives:[]})).toBe(false); });
});
function entry(id: string,parentId: string|null): Entry { return {id,parentId,timestamp:'2026-11-03T06:44:00Z',type:'Decision',summary:id,decisions:[],objectives:[],quotes:[],engine:'demo',source:'Manual',context:id,done:false}; }
test('decision chain preserves parent-child lineage', () => { const rows=[entry('root',null),entry('child','root'),entry('leaf','child')]; expect(ancestors(rows,'leaf').map(e=>e.id)).toEqual(['root','child']); });
test('cyclic lineage traversal terminates without including itself', () => { expect(ancestors([entry('a','b'),entry('b','a')],'a').map(e=>e.id)).toEqual(['b']); });
test('demo quotes are verbatim source text', () => { const text='We approved Vendor A. Please verify completion before unlocking.'; const r=demoExtract(text); expect(r.quotes).toEqual(['We approved Vendor A.','Please verify completion before unlocking.']); expect(r.objectives).toEqual(['Please verify completion before unlocking.']); });
