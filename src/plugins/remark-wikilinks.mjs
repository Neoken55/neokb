// Turns Obsidian-style [[Note]], [[Note|alias]], [[Note#Heading]] into links.
import { visit, SKIP } from 'unist-util-visit';
import { slug as githubSlug } from 'github-slugger';
import { WIKILINK_RE, resolve, urlFor, localeOfPath } from './wikilinks-core.mjs';

export default function remarkWikilinks() {
  return (tree, file) => {
    const locale = localeOfPath(file.path || file.history?.[0]);
    visit(tree, 'text', (node, index, parent) => {
      if (!parent || index == null || !node.value.includes('[[')) return;
      const parts = [];
      let last = 0;
      for (const m of node.value.matchAll(new RegExp(WIKILINK_RE.source, 'g'))) {
        const [raw, embed, target, heading, alias] = m;
        if (m.index > last) parts.push({ type: 'text', value: node.value.slice(last, m.index) });
        last = m.index + raw.length;
        if (embed) { parts.push({ type: 'text', value: raw }); continue; }
        const label = (alias ?? target + (heading ? ' > ' + heading.slice(1) : '')).trim();
        const id = resolve(target);
        if (!id) {
          parts.push({ type: 'html', value: `<span class="wikilink wikilink-missing" title="Not written yet">${label.replace(/</g, '&lt;')}</span>` });
          continue;
        }
        const hash = heading ? '#' + githubSlug(heading.slice(1)) : '';
        parts.push({ type: 'link', url: urlFor(id, locale) + hash, data: { hProperties: { className: ['wikilink'] } }, children: [{ type: 'text', value: label }] });
      }
      if (!parts.length) return;
      if (last < node.value.length) parts.push({ type: 'text', value: node.value.slice(last) });
      parent.children.splice(index, 1, ...parts);
      return [SKIP, index + parts.length];
    });
  };
}
