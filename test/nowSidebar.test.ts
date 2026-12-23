import { describe, it, expect } from "vitest";
import { render } from "preact-render-to-string";
import { h } from "preact";
import type { QuartzComponentProps, QuartzPluginData } from "@quartz-community/types";
import { parseWikiLink, toList, resolveEntry, updatedDay, NOW_SLUG } from "../src/components/nowUtils";
import NowSidebarConstructor from "../src/components/NowSidebar";
import { makeFile, makeNowFile } from "./helpers";

// ---------------------------------------------------------------------------
// Pure function tests
// ---------------------------------------------------------------------------

describe("parseWikiLink", () => {
  it("parses a plain wiki-link", () => {
    const result = parseWikiLink("[[Some Book]]");
    expect(result).toEqual({ pageName: "Some Book", displayText: "Some Book" });
  });

  it("parses a wiki-link with alias", () => {
    const result = parseWikiLink("[[Some Book|Display Text]]");
    expect(result).toEqual({ pageName: "Some Book", displayText: "Display Text" });
  });

  it("returns null for plain text", () => {
    expect(parseWikiLink("plain text")).toBeNull();
    expect(parseWikiLink("not a link")).toBeNull();
  });
});

describe("toList", () => {
  it("wraps a single string in an array", () => {
    expect(toList("single value")).toEqual(["single value"]);
  });

  it("returns an array as-is (filtering empty)", () => {
    expect(toList(["a", "b", "c"])).toEqual(["a", "b", "c"]);
  });

  it("returns empty array for null", () => {
    expect(toList(null)).toEqual([]);
  });

  it("returns empty array for undefined", () => {
    expect(toList(undefined)).toEqual([]);
  });

  it("returns empty array for an empty string", () => {
    expect(toList("")).toEqual([]);
  });

  it("treats an empty list as absent (returns [])", () => {
    expect(toList([])).toEqual([]);
  });

  it("filters blank strings out of arrays", () => {
    expect(toList(["a", "", "b"])).toEqual(["a", "b"]);
  });
});

describe("resolveEntry", () => {
  const bookFile = makeFile("information/books/some-book");
  const allFiles = [bookFile, makeFile("site-meta/now")];

  it("resolves a wiki-link to a found page", () => {
    const result = resolveEntry("[[Some Book]]", allFiles);
    expect(result.href).toBe("/information/books/some-book");
    expect(result.text).toBe("Some Book");
  });

  it("uses alias as display text when resolving", () => {
    const result = resolveEntry("[[Some Book|My Alias]]", allFiles);
    expect(result.href).toBe("/information/books/some-book");
    expect(result.text).toBe("My Alias");
  });

  it("falls back to plain text when target not in allFiles", () => {
    const result = resolveEntry("[[Unknown Page]]", allFiles);
    expect(result.href).toBeUndefined();
    expect(result.text).toBe("Unknown Page");
  });

  it("uses alias display text even when target not found", () => {
    const result = resolveEntry("[[Unknown Page|Display]]", allFiles);
    expect(result.href).toBeUndefined();
    expect(result.text).toBe("Display");
  });

  it("renders plain text entries without href", () => {
    const result = resolveEntry("Just plain text", allFiles);
    expect(result.href).toBeUndefined();
    expect(result.text).toBe("Just plain text");
  });
});

// ---------------------------------------------------------------------------
// Component rendering tests
// ---------------------------------------------------------------------------

function makeProps(
  nowFrontmatter: Record<string, unknown> | null,
  extraFiles: (QuartzPluginData & Record<string, unknown>)[] = [],
): QuartzComponentProps {
  const allFiles = nowFrontmatter
    ? [makeNowFile(nowFrontmatter), ...extraFiles]
    : extraFiles;

  return {
    ctx: {},
    externalResources: { css: [], js: [], additionalHead: [] },
    fileData: {} as QuartzPluginData & Record<string, unknown>,
    cfg: {},
    children: [],
    tree: {},
    allFiles,
  } as unknown as QuartzComponentProps;
}

const NowSidebar = NowSidebarConstructor();

function renderNow(
  nowFrontmatter: Record<string, unknown> | null,
  extraFiles: (QuartzPluginData & Record<string, unknown>)[] = [],
): string {
  const props = makeProps(nowFrontmatter, extraFiles);
  const vnode = NowSidebar(props);
  if (vnode === null || vnode === undefined) return "";
  return render(h(() => vnode as ReturnType<typeof h>, {}));
}

describe("NowSidebar component", () => {
  it("renders nothing when Now.md is absent", () => {
    const html = renderNow(null);
    expect(html).toBe("");
  });

  it("renders nothing when frontmatter has no status fields", () => {
    const html = renderNow({ title: "Now" });
    expect(html).toBe("");
  });

  it("renders a single-value field as one entry", () => {
    const html = renderNow({ playing: "Outer Wilds" });
    expect(html).toContain("Playing");
    expect(html).toContain("Outer Wilds");
    const matches = html.match(/<li/g);
    expect(matches).toHaveLength(1);
  });

  it("renders a multi-entry list as stacked entries (one <li> each)", () => {
    const html = renderNow({ reading: ["Book A", "Book B", "Book C"] });
    expect(html).toContain("Reading");
    const items = html.match(/<li/g);
    expect(items).toHaveLength(3);
    expect(html).toContain("Book A");
    expect(html).toContain("Book B");
    expect(html).toContain("Book C");
  });

  it("renders wiki-links as <a> and plain text as <span> in the same list", () => {
    const bookFile = makeFile("books/my-book");
    const html = renderNow(
      { listening: ["[[My Book]]", "Plain Podcast"] },
      [bookFile],
    );
    expect(html).toContain('href="/books/my-book"');
    expect(html).toContain("My Book");
    // Plain text entry renders as <span>, not <a>
    expect(html).toContain("<span>Plain Podcast</span>");
    expect(html).not.toContain('href="Plain Podcast"');
  });

  it("renders a wiki-link with no matching page as plain text (no broken link)", () => {
    const html = renderNow({ watching: ["[[Missing Show]]"] });
    expect(html).toContain("Missing Show");
    // The unresolved entry must be a <span>, not an <a>
    expect(html).toContain("<span>Missing Show</span>");
    expect(html).not.toContain('href="Missing Show"');
  });

  it("omits a field block entirely when that field is absent from frontmatter", () => {
    const html = renderNow({ playing: "Celeste" });
    expect(html).not.toContain("Reading");
    expect(html).not.toContain("Watching");
    expect(html).not.toContain("Listening");
    expect(html).not.toContain("Thinking");
    expect(html).toContain("Playing");
  });

  it("treats an empty list as absent — omits the block", () => {
    const html = renderNow({ reading: [], playing: "Celeste" });
    expect(html).not.toContain("Reading");
    expect(html).toContain("Playing");
  });

  it("renders the → Now link to the Now page", () => {
    const html = renderNow({ thinking: "Something" });
    expect(html).toContain(`href="/${NOW_SLUG}"`);
    expect(html).toContain("→ Now");
  });

  it("resolves a wiki-link with alias and renders display text as the link label", () => {
    // en-dash in the title is preserved by slugifyPath (only \s → hyphen, not –)
    const showFile = makeFile("media/jury-duty-presents-(2023–2026)");
    const html = renderNow(
      { watching: ["[[Jury Duty Presents (2023–2026)|Jury Duty Presents]]"] },
      [showFile],
    );
    expect(html).toContain("Jury Duty Presents");
    expect(html).toContain('href="/media/jury-duty-presents-(2023–2026)"');
  });
});

describe("the page's date", () => {
  it("shows `updated`, and prefers it to `modified`", () => {
    const html = renderNow({ reading: "A", updated: "2026-12-25", modified: "2026-06-25" });
    expect(html).toContain("as of Dec 25, 2026");
    expect(html).toContain('data-updated="2026-12-25"');
    expect(html).toContain('data-max-age-days="35"');
  });

  it("falls back to `modified`, and reads parsed dates and timestamps", () => {
    expect(updatedDay({ modified: "2026-06-25" })).toBe("2026-06-25");
    expect(updatedDay({ updated: new Date("2026-12-25") })).toBe("2026-12-25");
    expect(updatedDay({ updated: "2026-12-25T10:00:00Z" })).toBe("2026-12-25");
  });

  it("shows no date, and never hides, without one", () => {
    expect(updatedDay({ updated: "someday" })).toBeUndefined();
    const html = renderNow({ reading: "A" });
    expect(html).not.toContain("as of");
    expect(html).not.toContain("data-updated");
  });
});
