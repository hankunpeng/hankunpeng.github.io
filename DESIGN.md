---
name: "豆哥在此"
description: "Paper and Cursor appearances for Chinese and English article reading."
colors:
  paper-clay: "#c96442"
  paper-link: "#a34a2b"
  paper-link-hover: "#8f3f24"
  paper-ivory: "#faf9f5"
  paper-ink: "#141413"
  paper-muted: "#6b6860"
  paper-linen: "#f5f3ec"
  paper-border: "rgba(20, 20, 19, 0.08)"
  paper-dark-clay: "#d97757"
  paper-dark-link-hover: "#ebb09a"
  paper-dark-background: "#181816"
  paper-dark-text: "#ece9e2"
  paper-dark-surface: "#21211e"
  paper-dark-border: "rgba(236, 233, 226, 0.1)"
  cursor-link: "#735431"
  cursor-ivory: "#f7f7f2"
  cursor-ink: "#25241e"
  cursor-muted: "#66645b"
  cursor-surface: "#eeeee6"
  cursor-border: "#dfdfd5"
  cursor-dark-link: "#d8b98a"
  cursor-dark-background: "#14120b"
  cursor-dark-text: "#e8e7df"
  cursor-dark-surface: "#1c1b14"
  cursor-dark-border: "#343228"
  reading-contents-backdrop: "rgba(0, 0, 0, 0.55)"
typography:
  paper-ui:
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', 'Microsoft YaHei', sans-serif"
  paper-heading:
    fontFamily: "'Cormorant Garamond', 'Songti SC', 'Source Han Serif SC', 'Noto Serif SC', 'Georgia', serif"
    fontWeight: 600
    letterSpacing: "-0.01em"
  paper-body:
    fontFamily: "'EB Garamond', 'Songti SC', 'Source Han Serif SC', 'Noto Serif SC', 'Georgia', -apple-system, 'PingFang SC', serif"
    fontSize: "1.2rem"
    lineHeight: 1.88
  paper-body-lora:
    fontFamily: "'Lora', 'Songti SC', 'Source Han Serif SC', 'Noto Serif SC', 'Georgia', -apple-system, 'PingFang SC', serif"
    fontSize: "1.08rem"
    lineHeight: 1.88
  paper-body-crimson:
    fontFamily: "'Crimson Pro', 'Songti SC', 'Source Han Serif SC', 'Noto Serif SC', 'Georgia', -apple-system, 'PingFang SC', serif"
    fontSize: "1.15rem"
    lineHeight: 1.86
  cursor-headline:
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Noto Sans SC', sans-serif"
    fontSize: "clamp(1.8rem, 2.8vw, 2.6rem)"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "-0.03em"
  cursor-title:
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Noto Sans SC', sans-serif"
    fontSize: "clamp(1.2rem, 1.5vw, 1.5rem)"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "-0.025em"
  cursor-body:
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Noto Sans SC', sans-serif"
    fontSize: "1.125rem"
    lineHeight: 1.85
  cursor-body-serif:
    fontFamily: "'Lora', 'Songti SC', 'Noto Serif SC', Georgia, serif"
    fontSize: "1.125rem"
    lineHeight: 1.85
  cursor-body-kai:
    fontFamily: "'LXGW WenKai Screen', 'Kaiti SC', 'STKaiti', 'KaiTi', 'Noto Serif SC', serif"
    fontSize: "1.125rem"
    lineHeight: 1.9
  reading-control:
    fontSize: "1rem"
  contents-shortcut-hint:
    fontSize: "0.8rem"
    fontWeight: 400
  contents-empty-notice:
    fontSize: "0.95rem"
    lineHeight: 1.6
  code:
    fontFamily: "'IBM Plex Mono', SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "0.88rem"
    lineHeight: 1.62
rounded:
  paper-ui: "8px"
  cursor-ui: "6px"
  detail: "4px"
  paper-overlay: "10px"
  cursor-overlay: "6px"
spacing:
  standard: "1rem"
  cursor-paragraph: "1.4rem"
  paper-paragraph: "1.45rem"
  cursor-card-inset: "1.65rem"
  desktop-gutter: "5vw"
components:
  appearance-toggle:
    backgroundColor: "var(--button-bg)"
    textColor: "var(--text-color)"
    rounded: "{rounded.paper-ui}"
    padding: "0.35rem 0.65rem"
  appearance-option:
    textColor: "var(--text-color)"
    rounded: "{rounded.paper-ui}"
    padding: "0.5rem 0.7rem"
  cursor-article-card:
    backgroundColor: "var(--card-bg)"
    rounded: "{rounded.cursor-ui}"
    padding: "{spacing.cursor-card-inset}"
  paper-article-card:
    backgroundColor: "var(--card-bg)"
    rounded: "{rounded.paper-ui}"
    padding: "1.75rem 1.75rem 1.25rem"
---

# Design system: 豆哥在此

## Overview

Paper and Cursor are selectable appearances of the same article site. [PRODUCT.md](PRODUCT.md) owns the identity, content, and navigation constraints. Paper uses editorial serifs and warm clay accents. Cursor follows the approved Cursor website and blog reference: sans-serif type, restrained surfaces, and fine boundaries. Both use the same responsive article width.

**Appearance ownership.** [_paper.scss](_sass/themes/_paper.scss) applies under `:root:not([data-site-theme="cursor"])`; [_cursor.scss](_sass/themes/_cursor.scss) applies under `:root[data-site-theme='cursor']`. [_reading.scss](_sass/themes/_reading.scss) owns shared layout, [_appearance.scss](_sass/themes/_appearance.scss) owns the picker, [_radius.scss](_sass/themes/_radius.scss) applies the uniform corner radius last, and [_hover.scss](_sass/themes/_hover.scss) supplies the shared card and sidebar utility hover behavior. Extend the appropriate owner.

## Colors

The frontmatter records the reused core palettes. Paper pairs ivory and linen with clay accents; its dark mode uses espresso surfaces and pale text. Cursor uses warm ivory or black surfaces, brown or warm gold links, muted metadata, and thin boundaries. Components consume the active CSS custom properties.

Paper keeps its clay accent separate from link text: light-mode links use `paper-link` and `paper-link-hover`, while blockquote borders, timeline nodes, and selected task markers retain `paper-clay`. Dark-mode link text retains `paper-dark-clay` with `paper-dark-link-hover` on hover. Paper overrides Chirpy's fixed hover orange for article and navigation links; directory highlights and text accents use the active link role. Both explicit color modes and the system fallback define these roles.

Paper's code labels, line numbers, and sidebar attribution use readable foreground colors without reducing the attribution group's opacity. Treat line numbers used to explain code as text with a 4.5:1 contrast floor; task-state markers and copy icons use a 3:1 floor. Copy icons inherit the button's foreground on hover, and copy-success checks retain a separate green with sufficient contrast in each mode.

`reading-contents-backdrop` dims the page behind the contents dialog. The floating side cards and the mobile right drawer use the active appearance's resting `--card-shadow` instead of a dedicated drawer shadow. The backdrop uses the same color in light and dark modes; its source is [_reading.scss](_sass/themes/_reading.scss).

[_config.yml](_config.yml) defaults `visual_theme` to `paper`. Light, dark, and system color modes remain independent. Both stylesheets honor `data-bs-theme` or `data-mode` attributes. Chirpy writes the resolved `data-bs-theme` even while following the system preference; these attributes alone do not identify a user-selected mode. When neither attribute is present, the stylesheets use the system media-query fallback.

## Typography

Paper's default Garamond scheme pairs Cormorant Garamond headings with EB Garamond body text. Lora and Crimson Pro use their selected family for both roles. The interface retains `paper-ui`. Cursor cycles through Inter with Chinese sans-serif fallbacks (`sans`), LXGW WenKai Screen (`kai`), and Lora with Chinese serif fallbacks (`serif`). These choices change the reading body; interface text, headings, tables, and code keep their existing faces and metrics. Kai uses 1.9 leading; the other two use 1.85. The body sizes remain equal across choices.

Shared reading controls retain the active appearance's interface font. The shortcut buttons are 36px square and share their 36px height with the appearance picker and desktop search field; below 850px the picker and icon buttons grow to 40px while search is hidden. Above 850px, the first visible topbar control's 36px button box sits flush with the article column edge; icons stay centered inside it. `reading-control` records the topbar buttons' base size; child SVG icons render at 30px and the Aa label keeps its own metrics. `contents-shortcut-hint` defines the normal-weight keyboard hint beside the dialog title. `contents-empty-notice` defines the explanation shown when an article has no heading directory. These roles describe auxiliary controls and messages, and their source is [_reading.scss](_sass/themes/_reading.scss).

[_includes/metadata-hook.html](_includes/metadata-hook.html) requests the web fonts. [site-appearance.js](assets/js/site-appearance.js) stores appearance in `preferred-site-theme`, Paper fonts in `preferred-font`, and Cursor fonts in `preferred-cursor-font`. It applies the selection in the page head. The schemes retain separate preferences.

The Kai choice loads the local [LXGW WenKai Screen stylesheet](assets/fonts/lxgw-wenkai-screen/font.css), copied with its WOFF2 subsets from `lxgw-wenkai-screen-web@1.321.0`. Its Unicode subsets use `font-display: swap`; the supplied face is Regular (400), so browsers synthesize bold and italic where requested. [The font author's screen-reading edition](https://github.com/lxgw/LxgwWenKai-Screen) and [the webfont package](https://github.com/CMBill/lxgw-wenkai-screen-web) describe its source. [OFL.txt](assets/fonts/lxgw-wenkai-screen/OFL.txt) accompanies the font assets. When the webfont is unavailable, the Kai system stack supplies the fallback.

## Layout

At 992px and above, the shared layout uses collapsible columns. Articles start with both panels closed; other layouts start open. Below that breakpoint, drawers start closed and the controller permits one open at a time. The right drawer is 300px wide, capped at 85vw and inset `1rem` from the viewport edges like the left drawer. Sources: [_reading.scss](_sass/themes/_reading.scss), [_layouts/default.html](_layouts/default.html), and [reading-mode.js](assets/js/reading-mode.js).

Article and tail widths belong to the shared layout. Articles follow Paper's fluid columns, with 5vw outer gutters on desktop and the same inherited responsive container gutters below 992px; non-post layouts (Home, Categories, Tags, Archives, About, and category/tag lists) replace the 5vw gutters with the content-sized rail recipe below. Where a side card is open on an article page, the gap between it and the article column is `--card-gap` (2rem — the card's own `1rem` outer margin plus the article column's `1rem`); where a card is collapsed, the article column expands into that space and keeps the same `2rem` from the viewport edge, so with both collapsed it spans `calc(100vw - 4rem)`. The 5vw value survives only as the reserved band behind the open right card on article pages, which is what keeps the `2rem` article gap without moving the card. Sidebar state changes the available width; appearance selection does not. Scrollbar thickness is shared to keep the reserved space consistent. Below 850px (849.98px in CSS), Cursor body type becomes 1.0625rem, article titles 1.75rem, and card padding 1.2rem. Shared controls become 40px square; both appearances hide the combined layout button and sticky title so the controls fit.

**Floating sidebars.** The left sidebar is one floating card inset `1rem` from the top, bottom, and left viewport edges. It uses the active appearance's card surface, border, shadow, and corner (Paper panel radius, Cursor card radius) and scrolls internally. The desktop column offsets and the drawer's hidden transform both include the inset, so the card neither overlaps the article column nor leaves a sliver when closed.

The right column mirrors it: a fixed card inset `1rem` from the top, bottom, and right viewport edges. On article pages it begins where the article column ends and spans the reserved panel width plus the outer gutter, keeping the `2rem` article gap while reaching the viewport edge. It scrolls internally with the same surface, border, corner, and shadow as the left card. The desktop topbar background ends at the card's left edge, and the article row is left-aligned so the fixed card cannot cover it. Its padding on article pages is `2rem` top, `1.5rem` sides, and `1rem` bottom, with the top inset setting where the first access heading starts. Recently Updated titles stay on one line and clip with an ellipsis; [reading-mode.js](assets/js/reading-mode.js) publishes each row's overflow, so a hovered or focused row slides exactly to its end while titles that already fit stay still, and the motion is disabled under `prefers-reduced-motion`. Entries keep `0.2rem` between them. Below 992px both drawers use the same card treatment; the right drawer stays 300px wide, capped at 85vw.

**Non-post column recipe (Home, Categories, Tags, Archives, About, and category/tag lists).** All non-post layouts share the same floating cards and retire the 5vw gutters in favour of `1rem` margins so switching primary navigation tabs never shifts either side rail. The middle column carries no side margin while a side card is open; when a side card is collapsed the middle takes `1rem` on that side, so the content sits `1rem` from the rail and `1rem` from the viewport edge on a collapsed side. On Home, post cards carry `0.5rem` above and below (cards sit `1rem` apart, and the first starts `0.5rem` under the topbar) and no side margin, which makes the card band equal to the column. Both side cards share `--rail-w`, and the middle column takes the remaining width between them — collapsing the left card moves the middle column's left edge to `1rem` from the viewport while its right edge, and therefore the right card, stay put; collapsing the right card lets the middle column run to `1rem` from the viewport edge. With both collapsed the column spans `calc(100vw - 2rem)`. The topbar keeps `1rem` above and below its controls and no side margin, so its shortcut buttons start on the middle column's left edge and its search box ends exactly on its right edge; the upper `1rem` is padding inside the strip rather than a margin, which lets the frosted backdrop reach the viewport top the way it does on article pages. The tail lines up with the middle column. The left rail is sized by its own content: [reading-mode.js](assets/js/reading-mode.js) measures the widest unbreakable line (site title, avatar, nav items, the three sidebar footer lines, and the icon row without its copyright block, so the icons stay on one line) and publishes it as `--sidebar-w`, floored by `--rail-min` (12rem) and capped by `--rail-cap` (22vw) so the middle column always keeps its room. Rail padding is `1rem` and its blocks carry no side padding, so the tagline wraps inside the rail instead of widening it. Inside that padding the avatar is centred with a gap of `(rail − avatar) / 2` above it and on both sides, the centred site title starts the same distance below the avatar, and the tagline is centred with it. The right card shares `--rail-w`, adds its own `1rem` facing the middle column, keeps the `1rem` viewport inset, and pads itself `1rem` on every side. At a 1440px window the three-open row measures 16 / 208 / 16 / 960 / 16 / 208 / 16px, the topbar strip sits at y 16–52 with the first Home card at y 76, and the icon row is what sets the rail (218px from 1650px up, where the theme widens the gaps between those icons). Sources: [_reading.scss](_sass/themes/_reading.scss) and [reading-mode.js](assets/js/reading-mode.js).

On desktop the topbar reserves the same `1rem` above its controls, so the shortcut row's top edge lines up with the card's top edge; the sticky article-title threshold reads the rendered topbar height instead of a fixed offset. On Home the post list starts `1rem` below the topbar, matching the middle card's own outer margin. Sources: [_reading.scss](_sass/themes/_reading.scss), [_paper.scss](_sass/themes/_paper.scss), [_cursor.scss](_sass/themes/_cursor.scss), and [reading-mode.js](assets/js/reading-mode.js).

Below 360px (359.98px in CSS), the shared picker tightens and hides its chevron. Paper card padding inherits 1rem below 768px, then uses its frontmatter padding. Sources: [_reading.scss](_sass/themes/_reading.scss), [_cursor.scss](_sass/themes/_cursor.scss), [_appearance.scss](_sass/themes/_appearance.scss), and Chirpy's `_sass/pages/_home.scss`, pinned by [Gemfile.lock](Gemfile.lock). Spacing tokens name observed uses rather than a universal scale.

## Elevation & Depth

**Shared hover behavior.** Paper and Cursor article, category, and related-post cards rise by 2.5px on hover, with the same 220ms transition for movement, background, border, and shadow. Card titles use the active link color with a 180ms color transition. Sidebar utility links and the mode toggle rise by 1.5px with the same 220ms easing and background, border, color, and shadow feedback. The shared mixin owns these effects; each appearance retains its own palette, typography, corners, and resting surface treatment. Topbar buttons reserve the accent color for their on state: hovering only tints the surface and keyboard focus draws an outline, so a trigger whose panel or layout is off never reads as active. Cursor utility controls reserve a transparent border so the hover outline appears without changing their size.

Both appearances supply `--card-hover-border` and `--card-hover-shadow` in light mode, attribute-based dark mode, and the system dark fallback, so every card receives the matching hover palette even when the theme script does not run. Cursor's topbar remains opaque and removes the shared blur. Shared drawers, menus, and the contents dialog retain overlay shadows.

The current design keeps these small hover lifts in both appearances, including when `prefers-reduced-motion: reduce` is set. That preference still disables the shared reading-layout transitions; it does not disable the card and utility hover effects.

The right card keeps the same resting shadow as the left card, including when it is the mobile drawer. The contents dialog retains its own shadow; its backdrop covers the rest of the page with `reading-contents-backdrop` and a blur. Both effects belong to the shared reading layout.

## Shapes

Paper gives its base rectangular surfaces and controls an 8px radius; Cursor gives the same set 6px. Two exceptions keep very small and very large elements optically balanced. A single override layer in [_radius.scss](_sass/themes/_radius.scss) enforces the tiers on cards, sidebars, buttons, menus, tags, pagination, code, tables, dialogs, media, and content images; `--ui-radius`, `--detail-radius`, and `--overlay-radius` carry the values.

| Role | Paper | Cursor | Uses |
| :--- | :--- | :--- | :--- |
| Base | 8px | 6px | Cards, sidebars, search, buttons, menus, pagination, code frames, tables, media, images |
| Detail | 4px | 4px | Inline code, keyboard labels, small tags and badges |
| Overlay | 10px | 6px | Article contents dialog, notification |

Search fields remain rounded rectangles rather than pills. Dropdowns keep their 5px inset and use the base radius. Card images, category sections and code interiors stay square where the rounded outer frame already clips them; joined navigation controls keep their shared inner edge square. Blockquotes retain a straight accent edge and use the base radius on the opposite side in Paper; Cursor blockquotes stay square. Avatars, sidebar utility icons, selection dots and the back-to-top button remain circular.

The complete search field supplies its focus outline, so the indicator follows the same outer rounded rectangle instead of framing the inner text input separately.

Paper's standard Markdown tables use the outer frame as the bottom edge. Only cells in the last row of a final `tbody` drop their bottom border; earlier rows and body groups retain their separators, and a following `tfoot` keeps the body/footer divider. Rouge code tables retain their separate border-free treatment.

The contents dialog uses the overlay tier: 10px in Paper and 6px in Cursor. Keep the shared fallback aligned when extending the dialog.

## Components

The topbar appearance picker offers Paper and Cursor. Its selected option has a round marker and `aria-pressed`; the toggle exposes `aria-expanded`. Hover and focus use the active palette. Mobile search hides the picker. [_includes/topbar.html](_includes/topbar.html) owns the markup; the sidecar previews the open state.

The picker consumes the base corner value and a 5px menu inset. Its toggle, menu, and items use 8px in Paper and 6px in Cursor.

Paper uses a visible link-colored outline for keyboard focus, with an inset outline on code-copy buttons and scrollable directory links to avoid clipping. Attribution links keep the outline close to their text so it fits within each line. Cursor retains its own focus treatment. The shared reading controller marks closed navigation and article panels `inert`, so hidden links do not enter the Tab sequence; if a closing panel holds focus, focus returns to its toggle. Opening a panel restores its keyboard access.

The custom article contents dialog uses `reading-toc-dialog`, `reading-toc-content`, and `reading-toc-close` IDs, plus a dedicated `reading-toc-trigger` button class, to keep its controls distinct from Chirpy's built-in TOC popup. The reading shortcuts and topbar contents button target only this custom dialog, preventing two modals from opening together on mobile. Dismissing it preserves the browser's focus restoration; selecting a contents link lets the browser follow the heading anchor instead.

**Sidebar access grouping.** Recently Updated and Trending Tags use headings and whitespace, without section-level left borders. Both appearances keep the inherited `1rem` left inset and a `2rem` gap between these modules. They sit inside the floating right card; its border replaces the former right-panel divider, and the card's padding replaces the access block's former top margin. Recently Updated titles wrap to their complete text instead of truncating.

Article cards have one visible surface with transparent wrappers. Card summary paragraphs keep no extra bottom margin. On Home the excerpt sits `0.5rem` above the date row (the card-text margin, with the metadata row's padding removed); other card lists keep the shared `1rem` card-text gap plus the metadata row's `0.4rem` top padding. Cursor uses interface type and muted metadata; Paper retains serif reading. Both appearances share the hover lift and title accent through [_hover.scss](_sass/themes/_hover.scss). The sidecar includes both card treatments. Technical code tables retain one outer frame, horizontal scrolling, and an aligned number gutter in [_reading.scss](_sass/themes/_reading.scss).

[reading-mode.js](assets/js/reading-mode.js) owns font cycling, drawers, sticky titles, and the contents dialog. Its shortcuts remain `-` for home, `[` and `]` for panels, `=` for the desktop reading layout, `\` for article contents, and Escape for dismissal. On narrow screens, `=` opens the navigation drawer or closes an open drawer. Shared navigation and search retain their existing structure. [_config.yml](_config.yml) excludes PRODUCT.md and DESIGN.md from the public build.

## Do's and Don'ts

- Do preserve each appearance's palette, font choices, and Chinese fallbacks.
- Do keep article width, hover movement, and hover timing shared across appearances.
- Do retain navigation, search, contents access, and keyboard controls.
- Don't couple appearance selection to color mode or share one saved font key.
- Don't add a second card surface.
- Don't reintroduce pill-shaped Paper search fields or tags.
