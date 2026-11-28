import { getCollection, type CollectionEntry } from 'astro:content';
import { slug as githubSlug } from 'github-slugger';
// @ts-ignore - plain JS module shared with the remark plugin
import { extractLinks, urlFor } from '../plugins/wikilinks-core.mjs';

export type Locale = 'root' | 'th';
export interface KbNode { id: string; title: string; url: string; tags: string[]; description?: string }
export interface Kb { nodes: KbNode[]; edges: { source: string; target: string }[]; backlinks: Map<string, KbNode[]>; tags: Map<string, KbNode[]> }

export const t = {
  root: { backlinks: 'Linked from', tags: 'Tags', allTags: 'All tags', graph: 'Knowledge graph', graphIntro: 'Every note and how it links. Drag to move, scroll to zoom, click a node to open it.', taggedWith: 'Notes tagged', notes: 'notes' },
  th: { backlinks: 'หน้าที่ลิงก์มาที่นี่', tags: 'แท็ก', allTags: 'แท็กทั้งหมด', graph: 'กราฟความรู้', graphIntro: 'บันทึกทั้งหมดและการเชื่อมโยงกัน ลากเพื่อย้าย เลื่อนเพื่อซูม คลิกเพื่อเปิด', taggedWith: 'บันทึกที่มีแท็ก', notes: 'บันทึก' },
} as const;

export const baseIdOf = (id: string) => (id.startsWith('th/') ? id.slice(3) : id);
export const tagUrl = (tag: string, locale: Locale) => `${locale === 'th' ? '/th' : ''}/tags/${githubSlug(tag)}/`;

const cache = new Map<Locale, Promise<Kb>>();
export function getKb(locale: Locale): Promise<Kb> {
  if (!cache.has(locale) || import.meta.env.DEV) cache.set(locale, build(locale));
  return cache.get(locale)!;
}

async function build(locale: Locale): Promise<Kb> {
  const all = await getCollection('docs');
  const byBase = new Map<string, CollectionEntry<'docs'>>();
  for (const e of all) {
    const isTh = e.id.startsWith('th/') || e.id === 'th';
    const base = e.id === 'th' ? 'index' : baseIdOf(e.id);
    if (isTh && locale !== 'th') { if (!byBase.has(base)) byBase.set(base, e); continue; }
    if (!isTh && byBase.has(base) && locale === 'th') continue;
    byBase.set(base, e);
  }
  const nodes: KbNode[] = [];
  const index = new Map<string, KbNode>();
  for (const [id, e] of byBase) {
    const n: KbNode = { id, title: e.data.title, url: urlFor(id, locale), tags: e.data.tags ?? [], description: e.data.description };
    nodes.push(n); index.set(id, n);
  }
  const edges: Kb['edges'] = [];
  const backlinks = new Map<string, KbNode[]>();
  for (const [id, e] of byBase) {
    for (const target of extractLinks(e.body ?? '') as Set<string>) {
      if (target === id || !index.has(target)) continue;
      edges.push({ source: id, target });
      if (!backlinks.has(target)) backlinks.set(target, []);
      backlinks.get(target)!.push(index.get(id)!);
    }
  }
  const tags = new Map<string, KbNode[]>();
  for (const n of nodes) for (const tag of n.tags) { if (!tags.has(tag)) tags.set(tag, []); tags.get(tag)!.push(n); }
  for (const list of [...backlinks.values(), ...tags.values()]) list.sort((a, b) => a.title.localeCompare(b.title));
  return { nodes, edges, backlinks, tags };
}
