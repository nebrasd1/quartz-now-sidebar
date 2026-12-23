import { QuartzPluginData } from '@quartz-community/types';

interface WikiLink {
    pageName: string;
    displayText: string;
}
interface ResolvedEntry {
    text: string;
    href?: string;
}
declare function parseWikiLink(raw: string): WikiLink | null;
declare function toList(val: unknown): string[];
declare function resolveEntry(raw: string, allFiles: (QuartzPluginData & Record<string, unknown>)[]): ResolvedEntry;
declare const NOW_SLUG = "site-meta/now";
declare const STATUS_FIELDS: readonly [{
    readonly key: "reading";
    readonly label: "Reading";
}, {
    readonly key: "watching";
    readonly label: "Watching";
}, {
    readonly key: "playing";
    readonly label: "Playing";
}, {
    readonly key: "listening";
    readonly label: "Listening";
}, {
    readonly key: "thinking";
    readonly label: "Thinking about";
}];

interface NowSidebarOptions {
    /** Hide the block once the page's date is older than this many days. */
    maxAgeDays: number;
}

export { type NowSidebarOptions as N, type ResolvedEntry as R, STATUS_FIELDS as S, type WikiLink as W, NOW_SLUG as a, parseWikiLink as p, resolveEntry as r, toList as t };
