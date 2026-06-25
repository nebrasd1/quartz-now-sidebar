import type { QuartzPluginData } from "@quartz-community/types";

type MockFileData = QuartzPluginData & Record<string, unknown>;

export function makeFile(slug: string, frontmatter: Record<string, unknown> = {}): MockFileData {
  return { slug, frontmatter } as MockFileData;
}

export function makeNowFile(frontmatter: Record<string, unknown>): MockFileData {
  return makeFile("site-meta/now", { title: "Now", publish: true, ...frontmatter });
}
