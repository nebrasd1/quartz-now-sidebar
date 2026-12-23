export type {
  QuartzComponent,
  QuartzComponentProps,
  QuartzComponentConstructor,
  StringResource,
  QuartzTransformerPlugin,
  QuartzFilterPlugin,
  QuartzEmitterPlugin,
  QuartzPageTypePlugin,
  QuartzPageTypePluginInstance,
  PageMatcher,
  PageGenerator,
  VirtualPage,
} from "@quartz-community/types";

export type { WikiLink, ResolvedEntry } from "./components/nowUtils";

export interface NowSidebarOptions {
  /** Hide the block once the page's date is older than this many days. */
  maxAgeDays: number;
}
