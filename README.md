# quartz-now-sidebar

A [Quartz v5](https://quartz.jzhao.xyz/) component plugin that renders a compact "Now" status block in the left sidebar. Content is read entirely from your `content/Site Meta/Now.md` frontmatter — nothing is hardcoded.

## What it renders

```
NOW

READING
  Star Wars - Thrawn Trilogy

WATCHING
  Jury Duty Presents

PLAYING
  The Witcher 3
  Nova Drift

→ Now
```

## Date and staleness

The block shows the page's date under the heading, from `updated` in the frontmatter (or `modified` if there's no `updated`). Once that date is more than 35 days old, the block hides itself. The check runs in the browser, so it works even if the site hasn't been rebuilt. Without a date, it always shows.

Change the limit in `quartz.config.yaml`:

```yaml
options:
  maxAgeDays: 60
```

## Installation

```bash
npx quartz plugin add github:nebrasd1/quartz-now-sidebar
```

This creates a symlink under `.quartz/plugins/`, updates `quartz.lock.json`, and auto-adds the plugin entry to `quartz.config.yaml`.

## Now.md frontmatter schema

The component reads five fields from `content/Site Meta/Now.md`:

| Field | Sidebar label |
|---|---|
| `reading` | Reading |
| `watching` | Watching |
| `playing` | Playing |
| `listening` | Listening |
| `thinking` | Thinking about |

Fields not present in frontmatter are silently skipped. If the file is missing entirely, or has no frontmatter, the component renders nothing.

### Single value or list — both work

Each field accepts either a scalar string or a YAML list. Both are normalized to a list internally; entries are stacked one per line, never comma-joined.

```yaml
# scalar — one entry
reading: "Star Wars - Thrawn Trilogy"

# YAML list — multiple entries stacked
playing:
  - The Witcher 3
  - Nova Drift
```

### Wiki-link or plain text — per entry

Each entry is resolved independently:

- **`[[Page]]`** — resolved against Quartz's `allFiles`. If found (i.e. the page exists and is published), rendered as a clickable link. If not found, rendered as plain text using the page name.
- **`[[Page|Alias]]`** — same resolution; the alias is used as the display text.
- **Plain text** — rendered as plain text, no link attempted.

```yaml
watching:
  - "[[The Bear (TV Series)|The Bear]]"   # link if published, else plain text
  - Jury Duty Presents                     # always plain text
```

Only files that pass Quartz's publish filters (e.g. `explicit-publish`) appear in `allFiles`. Wiki-links to unpublished or private notes correctly fall back to plain text — no dead links.

## quartz.config.yaml placement

The plugin auto-adds itself at `position: left, priority: 45`. To control where it appears relative to other left-sidebar components, adjust `priority` — lower numbers render higher in the sidebar. The `recent-notes` plugin defaults to priority 40; setting this to 45 places Now directly below Recent Output.

```yaml
- source: github:nebrasd1/quartz-now-sidebar
  enabled: true
  options: {}
  order: 50
  layout:
    position: left
    priority: 45
```

## License

MIT
