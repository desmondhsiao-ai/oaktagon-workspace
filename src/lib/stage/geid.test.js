import { describe, expect, test } from 'bun:test';
import { makeGeid, GEID_RE, classify, buildXml } from './geid';
import { quantize, profile, similarity } from './vfl';
import { demoExtract } from './model';
describe('GEID', () => {
  test('format geid:ai:YYYYMMDD:HHMM:XXXX', () => { const g = makeGeid(new Date(2026, 10, 12, 18, 5), () => 0); expect(g).toBe('geid:ai:20261112:1805:AAAA'); expect(GEID_RE.test(g)).toBe(true); });
  test('classifies email', () => expect(classify('From: a@b.c\nSubject: Hi\nBody')).toBe('email'));
  test('XML uses NA for missing parent', () => expect(buildXml({ geid:'g', timestamp:'t', eventType:'Decision', source:'s', contentType:'unknown', summary:'', decisions:[], objectives:[], quotes:[] })).toContain('<Parent_GEID>NA</Parent_GEID>'));
  test('demo does not invent decisions', () => expect(demoExtract('The sky is blue.').decisions).toEqual([]));
});
describe('VFL', () => {
  test('hex16 quantization', () => { const q = quantize(Array(100).fill(255)); expect(q.hash).toBe('F'.repeat(100)); expect(profile(q.grid).dominant).toBe('light'); });
  test('identical hashes are fully similar', () => expect(similarity('0'.repeat(100), '0'.repeat(100))).toBe(1));
});
