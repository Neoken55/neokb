// Shared wiki-link resolver used by the remark plugin (render time)
// and by src/lib/kb.ts (backlinks + graph). Mirrors Astro's glob-loader ids.
import fs from 'node:fs';
import path from 'node:path';
import { slug as githubSlug } from 'github-slugger';

export const DOCS_DIR = path.resolve('src/content/docs');
export const LOCALES = ['th']; // non-root locales (root = English)
export const WIKILINK_RE = /(!?)\[\[([^\]|#]+)(#[^\]|]*)?(?:\|([^\]]*))?\]\]/g;

/** Astro-style id for a file path relative to the docs dir, e.g. "notes/My Note.md" -> "notes/my-note". */
export function toId(rel) {
  const noExt = rel.replace(/\.(md|mdx)$/i, '');
  const id = noExt.split(/[\\/]/).map((s) => githubSlug(s)).join('/').replace(/\/index$/, '');
  return id || 'index';
}

function walk(dir, base = dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name.startsWith('.') || ent.name.startsWith('_')) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, base, out);
    else if (/\.(md|mdx)$/i.test(ent.name)) out.push(path.relative(base, full));
  }
  return out;
}

const norm = (s) => s.trim().toLowerCase().replace(/\.(md|mdx)$/i, '');

/**
 * Index of notes. baseId = id without locale prefix (shared by translations).
 * keys: basename, path without extension, and id all map to baseId.
 */
let cache = { at: 0, index: null };
export function getIndex() {
  if (cache.index && Date.now() - cache.at < 1500) return cache.index;
  const keys = new Map(); // key -> baseId
  const ids = new Map(); // baseId -> Set(locales present: 'root' | 'th')
  for (const rel of walk(DOCS_DIR)) {
    const parts = rel.split(path.sep);
    const locale = LOCALES.includes(parts[0]) ? parts[0] : 'root';
    const relBase = locale === 'root' ? rel : parts.slice(1).join('/');
    const baseId = toId(relBase);
    if (!ids.has(baseId)) ids.set(baseId, new Set());
    ids.get(baseId).add(locale);
    const noExt = norm(relBase.split(path.sep).join('/'));
    const file = noExt.split('/').pop();
    const candidates = [noExt, baseId, file];
    if (file === 'index') candidates.push(noExt.split('/').slice(-2, -1)[0] ?? 'index');
    for (const k of candidates) if (k && !keys.has(k)) keys.set(k, baseId);
    for (const k of candidates) if (k && locale === 'root') keys.set(k, baseId); // English wins ties
  }
  cache = { at: Date.now(), index: { keys, ids } };
  return cache.index;
}

/** Resolve "[[target]]" to a baseId, or null. */
export function resolve(target) {
  const { keys } = getIndex();
  const t = norm(target);
  return keys.get(t) ?? keys.get(toId(t)) ?? keys.get(t.split('/').pop()) ?? null;
}

/** URL for a baseId in a locale ('root' | 'th'). Falls back to the locale that exists. */
export function urlFor(baseId, locale = 'root') {
  const { ids } = getIndex();
  const have = ids.get(baseId) ?? new Set(['root']);
  const loc = locale === 'root' && !have.has('root') ? [...have][0] : locale;
  const prefix = loc === 'root' ? '' : '/' + loc;
  return baseId === 'index' ? prefix + '/' : `${prefix}/${baseId}/`;
}

export function localeOfPath(absPath) {
  const rel = path.relative(DOCS_DIR, absPath || '');
  const first = rel.split(path.sep)[0];
  return LOCALES.includes(first) ? first : 'root';
}

/** Extract resolved link targets (baseIds) from raw markdown. */
export function extractLinks(md) {
  const out = new Set();
  const body = (md || '').replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
  for (const m of body.matchAll(WIKILINK_RE)) {
    if (m[1]) continue; // embeds
    const id = resolve(m[2]);
    if (id) out.add(id);
  }
  return out;
}
