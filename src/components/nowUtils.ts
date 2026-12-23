import type { QuartzPluginData } from "@quartz-community/types";
import { slugifyPath } from "@quartz-community/utils";

export interface WikiLink {
  pageName: string;
  displayText: string;
}

export interface ResolvedEntry {
  text: string;
  href?: string;
}

const WIKI_LINK_RE = /^\[\[([^\]|]+?)(?:\|([^\]]+?))?\]\]$/;

export function parseWikiLink(raw: string): WikiLink | null {
  const match = WIKI_LINK_RE.exec(raw.trim());
  if (!match) return null;
  const pageName = match[1]!.trim();
  const displayText = (match[2] ?? pageName).trim();
  return { pageName, displayText };
}

export function toList(val: unknown): string[] {
  if (val === null || val === undefined) return [];
  if (Array.isArray(val)) {
    return (val as unknown[])
      .filter((v) => v !== null && v !== undefined && String(v).trim() !== "")
      .map(String);
  }
  const s = String(val).trim();
  return s === "" ? [] : [s];
}

export function resolveEntry(
  raw: string,
  allFiles: (QuartzPluginData & Record<string, unknown>)[],
): ResolvedEntry {
  const wikiLink = parseWikiLink(raw);
  if (!wikiLink) return { text: raw.trim() };

  const { pageName, displayText } = wikiLink;

  // Slugify exactly as Quartz does: slugifyPath is _sluggify on file paths
  const candidate = slugifyPath(pageName);

  const target = allFiles.find((f) => {
    const slug = f.slug as string | undefined;
    if (!slug) return false;
    return slug === candidate || slug.endsWith(`/${candidate}`);
  });

  if (!target) return { text: displayText };
  return { text: displayText, href: `/${target.slug as string}` };
}

export const NOW_SLUG = "site-meta/now";

export const STATUS_FIELDS = [
  { key: "reading", label: "Reading" },
  { key: "watching", label: "Watching" },
  { key: "playing", label: "Playing" },
  { key: "listening", label: "Listening" },
  { key: "thinking", label: "Thinking about" },
] as const;

/** The page's date as YYYY-MM-DD: `updated`, else `modified`. */
export function updatedDay(frontmatter: Record<string, unknown>): string | undefined {
  for (const value of [frontmatter["updated"], frontmatter["modified"]]) {
    const text = value instanceof Date ? value.toISOString() : String(value ?? "");
    const day = /^\d{4}-\d{2}-\d{2}/.exec(text.trim())?.[0];
    if (day && !Number.isNaN(Date.parse(day))) return day;
  }
  return undefined;
}

export function formatDay(day: string, locale: string): string {
  return new Date(day).toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
