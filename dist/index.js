import { createRequire } from 'module';

createRequire(import.meta.url);

// src/components/styles/nowSidebar.scss
var nowSidebar_default = ".now-sidebar {\n  display: flex;\n  flex-direction: column;\n  gap: 0.5rem;\n  padding: 0.5rem 0 0.75rem;\n}\n.now-sidebar[hidden] {\n  display: none;\n}\n.now-sidebar .now-sidebar__date {\n  font-size: 0.7rem;\n  color: var(--gray);\n  margin-top: -0.4rem;\n}\n.now-sidebar .now-sidebar__heading {\n  font-size: 0.7rem;\n  font-weight: 700;\n  letter-spacing: 0.06em;\n  text-transform: uppercase;\n  color: var(--gray);\n  margin: 0 0 0.125rem;\n}\n.now-sidebar .now-sidebar__field {\n  display: flex;\n  flex-direction: column;\n  gap: 0.1rem;\n}\n.now-sidebar .now-sidebar__label {\n  font-size: 0.65rem;\n  font-weight: 600;\n  letter-spacing: 0.05em;\n  text-transform: uppercase;\n  color: var(--gray);\n}\n.now-sidebar .now-sidebar__entries {\n  list-style: none;\n  margin: 0;\n  padding: 0 0 0 0.625rem;\n}\n.now-sidebar .now-sidebar__entry {\n  font-size: 0.8rem;\n  line-height: 1.45;\n  color: var(--darkgray);\n}\n.now-sidebar .now-sidebar__entry a {\n  color: var(--secondary);\n  text-decoration: none;\n}\n.now-sidebar .now-sidebar__entry a:hover {\n  text-decoration: underline;\n}\n.now-sidebar .now-sidebar__entry span {\n  color: var(--darkgray);\n}\n.now-sidebar .now-sidebar__link {\n  display: inline-block;\n  margin-top: 0.2rem;\n  font-size: 0.73rem;\n  color: var(--gray);\n  text-decoration: none;\n  transition: color 0.15s ease;\n}\n.now-sidebar .now-sidebar__link:hover {\n  color: var(--secondary);\n}";
var l;
l = { __e: function(n2, l2, u3, t2) {
  for (var i2, r2, o2; l2 = l2.__; ) if ((i2 = l2.__c) && !i2.__) try {
    if ((r2 = i2.constructor) && null != r2.getDerivedStateFromError && (i2.setState(r2.getDerivedStateFromError(n2)), o2 = i2.__d), null != i2.componentDidCatch && (i2.componentDidCatch(n2, t2 || {}), o2 = i2.__d), o2) return i2.__E = i2;
  } catch (l3) {
    n2 = l3;
  }
  throw n2;
} }, "function" == typeof Promise ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, Math.random().toString(8);

// node_modules/preact/jsx-runtime/dist/jsxRuntime.mjs
var f2 = 0;
function u2(e2, t2, n2, o2, i2, u3) {
  t2 || (t2 = {});
  var a2, c2, p2 = t2;
  if ("ref" in p2) for (c2 in p2 = {}, t2) "ref" == c2 ? a2 = t2[c2] : p2[c2] = t2[c2];
  var l2 = { type: e2, props: p2, key: n2, ref: a2, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --f2, __i: -1, __u: 0, __source: i2, __self: u3 };
  if ("function" == typeof e2 && (a2 = e2.defaultProps)) for (c2 in a2) void 0 === p2[c2] && (p2[c2] = a2[c2]);
  return l.vnode && l.vnode(l2), l2;
}

// node_modules/@quartz-community/utils/dist/index.js
function slugifyPath(s2) {
  return s2.split("/").map(
    (segment) => segment.replace(/\s/g, "-").replace(/&/g, "-and-").replace(/%/g, "-percent").replace(/\?/g, "").replace(/#/g, "").replace(/[<>:"|*]/g, "").toLowerCase()
  ).join("/").replace(/\/$/, "");
}

// src/components/nowUtils.ts
var WIKI_LINK_RE = /^\[\[([^\]|]+?)(?:\|([^\]]+?))?\]\]$/;
function parseWikiLink(raw) {
  const match = WIKI_LINK_RE.exec(raw.trim());
  if (!match) return null;
  const pageName = match[1].trim();
  const displayText = (match[2] ?? pageName).trim();
  return { pageName, displayText };
}
function toList(val) {
  if (val === null || val === void 0) return [];
  if (Array.isArray(val)) {
    return val.filter((v2) => v2 !== null && v2 !== void 0 && String(v2).trim() !== "").map(String);
  }
  const s2 = String(val).trim();
  return s2 === "" ? [] : [s2];
}
function resolveEntry(raw, allFiles) {
  const wikiLink = parseWikiLink(raw);
  if (!wikiLink) return { text: raw.trim() };
  const { pageName, displayText } = wikiLink;
  const candidate = slugifyPath(pageName);
  const target = allFiles.find((f3) => {
    const slug2 = f3.slug;
    if (!slug2) return false;
    return slug2 === candidate || slug2.endsWith(`/${candidate}`);
  });
  if (!target) return { text: displayText };
  return { text: displayText, href: `/${target.slug}` };
}
var NOW_SLUG = "site-meta/now";
var STATUS_FIELDS = [
  { key: "reading", label: "Reading" },
  { key: "watching", label: "Watching" },
  { key: "playing", label: "Playing" },
  { key: "listening", label: "Listening" },
  { key: "thinking", label: "Thinking about" }
];
function updatedDay(frontmatter) {
  for (const value of [frontmatter["updated"], frontmatter["modified"]]) {
    const text = value instanceof Date ? value.toISOString() : String(value ?? "");
    const day = /^\d{4}-\d{2}-\d{2}/.exec(text.trim())?.[0];
    if (day && !Number.isNaN(Date.parse(day))) return day;
  }
  return void 0;
}
function formatDay(day, locale) {
  return new Date(day).toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC"
  });
}

// src/components/NowSidebar.tsx
var HIDE_WHEN_OLD = `
document.addEventListener("nav", () => {
  for (const block of document.querySelectorAll(".now-sidebar[data-updated]")) {
    const age = Date.now() - Date.parse(block.dataset.updated);
    block.hidden = age > Number(block.dataset.maxAgeDays) * 86400000;
  }
});
`;
var NowSidebar = (userOpts) => {
  const maxAgeDays = userOpts?.maxAgeDays ?? 35;
  const Component = (props) => {
    const { allFiles } = props;
    const nowFile = allFiles.find(
      (f3) => f3["slug"] === NOW_SLUG
    );
    if (!nowFile) return null;
    const frontmatter = nowFile.frontmatter;
    if (!frontmatter) return null;
    const renderedFields = STATUS_FIELDS.flatMap(({ key, label }) => {
      const entries = toList(frontmatter[key]).map((raw) => resolveEntry(raw, allFiles));
      if (entries.length === 0) return [];
      return [{ label, entries }];
    });
    if (renderedFields.length === 0) return null;
    const day = updatedDay(frontmatter);
    return /* @__PURE__ */ u2("div", { class: "now-sidebar", "data-updated": day, "data-max-age-days": maxAgeDays, children: [
      /* @__PURE__ */ u2("p", { class: "now-sidebar__heading", children: "Now" }),
      day !== void 0 && /* @__PURE__ */ u2("time", { class: "now-sidebar__date", datetime: day, children: [
        "as of ",
        formatDay(day, props.cfg?.locale ?? "en-US")
      ] }),
      renderedFields.map(({ label, entries }) => /* @__PURE__ */ u2("div", { class: "now-sidebar__field", children: [
        /* @__PURE__ */ u2("span", { class: "now-sidebar__label", children: label }),
        /* @__PURE__ */ u2("ul", { class: "now-sidebar__entries", children: entries.map(({ text, href }) => /* @__PURE__ */ u2("li", { class: "now-sidebar__entry", children: href !== void 0 ? /* @__PURE__ */ u2("a", { href, children: text }) : /* @__PURE__ */ u2("span", { children: text }) })) })
      ] })),
      /* @__PURE__ */ u2("a", { class: "now-sidebar__link", href: `/${NOW_SLUG}`, children: "\u2192 Now" })
    ] });
  };
  Component.css = nowSidebar_default;
  Component.afterDOMLoaded = HIDE_WHEN_OLD;
  return Component;
};
var NowSidebar_default = NowSidebar;

export { NOW_SLUG, NowSidebar_default as NowSidebar, STATUS_FIELDS, parseWikiLink, resolveEntry, toList };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map