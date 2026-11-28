---
title: Writing in Obsidian
description: How to write, link and publish neokb notes from Obsidian.
tags: [neokb, obsidian]
status: growing
created: 2026-11-28
---

## Setup (once)

1. Clone the repo: `git clone https://github.com/Neoken55/neokb`
2. In Obsidian: **Open folder as vault** → choose `neokb/src/content/docs`.
3. Optional: install the community plugin **Obsidian Git** to commit and push from inside Obsidian.

The vault already includes settings: wiki-links on, "shortest path" link format, templates in `_templates`, attachments in `assets`.

## Write a note

1. Create the file in a folder: `notes/` (ideas), `guides/` (how-to), `resources/` (references), `start-here/` (orientation).
2. Insert the template **_note** (command: *Templates: Insert template*).
3. Fill `title`, `description`, `tags`, `status`. Link freely with [[Wiki-links]].

## Thai version (optional)

Create the same path under `th/`, e.g. `notes/Atomic notes.md` → `th/notes/Atomic notes.md`. Keep the **same file name** so the pages pair up; translate the title and body.

## Publish

Commit and push to `main`. GitHub Actions builds the site and deploys it to Cloudflare Pages in about a minute.

Files or folders starting with `_` (like `_templates`) are never published.
