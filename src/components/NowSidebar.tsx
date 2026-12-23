import type {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "@quartz-community/types";
import style from "./styles/nowSidebar.scss";
import { NOW_SLUG, STATUS_FIELDS, formatDay, resolveEntry, toList, updatedDay } from "./nowUtils";
import type { NowSidebarOptions } from "../types";

// The site is only rebuilt when something is published, so age is checked in the browser.
const HIDE_WHEN_OLD = `
document.addEventListener("nav", () => {
  for (const block of document.querySelectorAll(".now-sidebar[data-updated]")) {
    const age = Date.now() - Date.parse(block.dataset.updated);
    block.hidden = age > Number(block.dataset.maxAgeDays) * 86400000;
  }
});
`;

const NowSidebar: QuartzComponentConstructor<Partial<NowSidebarOptions>> = (userOpts) => {
  const maxAgeDays = userOpts?.maxAgeDays ?? 35;

  const Component: QuartzComponent = (props: QuartzComponentProps) => {
    const { allFiles } = props;


    const nowFile = allFiles.find(
      (f) => (f as Record<string, unknown>)["slug"] === NOW_SLUG,
    );
    if (!nowFile) return null;

    const frontmatter = nowFile.frontmatter as Record<string, unknown> | undefined;
    if (!frontmatter) return null;

    const renderedFields = STATUS_FIELDS.flatMap(({ key, label }) => {
      const entries = toList(frontmatter[key]).map((raw) => resolveEntry(raw, allFiles));
      if (entries.length === 0) return [];
      return [{ label, entries }];
    });

    if (renderedFields.length === 0) return null;

    const day = updatedDay(frontmatter);

    return (
      <div class="now-sidebar" data-updated={day} data-max-age-days={maxAgeDays}>
        <p class="now-sidebar__heading">Now</p>
        {day !== undefined && (
          <time class="now-sidebar__date" datetime={day}>
            as of {formatDay(day, props.cfg?.locale ?? "en-US")}
          </time>
        )}
        {renderedFields.map(({ label, entries }) => (
          <div class="now-sidebar__field">
            <span class="now-sidebar__label">{label}</span>
            <ul class="now-sidebar__entries">
              {entries.map(({ text, href }) => (
                <li class="now-sidebar__entry">
                  {href !== undefined ? <a href={href}>{text}</a> : <span>{text}</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <a class="now-sidebar__link" href={`/${NOW_SLUG}`}>
          → Now
        </a>
      </div>
    );
  };

  Component.css = style;
  Component.afterDOMLoaded = HIDE_WHEN_OLD;
  return Component;
};

export default NowSidebar;
