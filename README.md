# neokb

A public knowledge base / digital garden at **https://neokb.pages.dev**, built with Astro + Starlight and hosted on Cloudflare Pages.

- Write in **Obsidian**: open `src/content/docs` as a vault.
- `[[Wiki-links]]` resolve by file name; every page shows its **backlinks**.
- **Graph** at `/graph/`, **tags** at `/tags/`.
- **English** at `/`, optional **Thai** translations under `th/` (same file path). Missing translations fall back to English.

See the in-site guide: [Writing in Obsidian](https://neokb.pages.dev/guides/writing-in-obsidian/).

## Develop

```sh
npm ci
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
```

## How it works

| Piece | File |
| --- | --- |
| Wiki-link resolver (shared) | `src/plugins/wikilinks-core.mjs` |
| Wiki-link → HTML link | `src/plugins/remark-wikilinks.mjs` |
| Backlinks, tags, graph data | `src/lib/kb.ts` |
| Backlinks + tags under each page | `src/components/MarkdownContent.astro` |
| Graph page (d3-force) | `src/pages/[...lang]/graph.astro` |
| Tag pages | `src/pages/[...lang]/tags/` |

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds and runs `wrangler pages deploy`.
It needs two repository secrets: `CLOUDFLARE_API_TOKEN` (permission: *Account → Cloudflare Pages → Edit*) and `CLOUDFLARE_ACCOUNT_ID`.

Manual deploy: `npx wrangler login && npm run deploy`.
