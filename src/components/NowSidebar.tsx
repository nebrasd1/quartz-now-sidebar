import type {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "@quartz-community/types";
import style from "./styles/nowSidebar.scss";
import { NOW_SLUG, STATUS_FIELDS, resolveEntry, toList } from "./nowUtils";

const NowSidebar: QuartzComponentConstructor = () => {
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

    return (
      <div class="now-sidebar">
        <p class="now-sidebar__heading">Now</p>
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
  return Component;
};

export default NowSidebar;
