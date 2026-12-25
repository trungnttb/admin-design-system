---
name: update-design-system
description: Maintains the Admin Design System in this repository - changes a token, colour preset or style, adds, changes or removes a component, brings the docs site, the documentation for AI, the gallery and the Claude Design copy up to date, tests, releases a version and installs it in examples/erp and other projects. Use whenever something under registry/, docs/, gallery/, screens/ or claude-design/ changes, also for a small fix. Dùng khi người dùng nói "sửa component", "thêm component", "đổi màu", "thêm gam màu", "sửa token", "cập nhật design system", "cập nhật tài liệu", "cập nhật docs", "ra bản mới", "nâng cấp ERP lên bản mới". Not for building a screen in a project with the components - that is the admin-design-system skill.
---

# Update the design system

One source, many copies. You edit `registry/` and `docs/`; everything else is built from them or installed from them. Most
mistakes here are a copy left behind, so the order below matters: source, words, build, checks, projects.

Run every command from the repository's root.

## 1. Size the change

| Change | Do |
| --- | --- |
| Only words in the docs | 3, 4, 5 |
| Anything in a component, token or label | 2 to 6. Then 7 and 8 if the user wants it in the projects |

A new component needs a reason first: two projects want it, or one wants it on several screens. Look in shadcn before writing
one: `npx shadcn@latest search @shadcn -q <name>`. If it fits as it is, stop.

## 2. Change the source

- **Colour, size, preset, style**: `registry/design-system.css`. A preset also goes in `registry/appearance.ts` (the option) and `registry/theme-customizer-labels.ts` (its name in every language). Define light and dark, and both styles: `data-style="default"` and `"macos"`.
- **Component**: `registry/<name>.tsx`. Labels are props, colours are tokens, the caller holds the state, no words of one line of business. Put calculations in a plain `.ts` file.
- **Test ids and accessibility**: the component takes `"data-testid"` (extend `TestIdProps`), its default is the component's name, and each control inside gets `testId(test, "part", id)`. Native elements first, and the pattern of the WAI-ARIA Authoring Practices where there is none. Add `registry/test-id.ts` to the item, or depend on `./appearance.json`, which brings it.
- **Base UI, not Radix**: `docs/content/guides/en/base-ui.md` lists what differs. Two mistakes compile and pass a quick look: `onSelect` on a menu item never runs, and a `DropdownMenuLabel` outside a `DropdownMenuGroup` empties the page when the menu opens. So open every menu you touch. A dialog, panel or list you touch needs its focus looked at three times: on opening, on Escape with a list open inside it, and on closing.
- **Every prop that is not obvious gets a `/** note */`.** It becomes the docs table and what an AI reads, so write what the caller must know: units, format, what happens when it is left out.
- **New file, or a new import in an existing one**: declare it in `registry.json`: npm packages in `dependencies`; shadcn parts and other items (`./name.json`) in `registryDependencies`. Look for the key first, its place differs between items: JSON keeps the last of two and says nothing.
- **Common words**: `registry/labels.ts`, Vietnamese, English and Japanese.
- **A bug**: first write the check that fails because of it (step 5), then fix it. A check that never failed proves nothing.

## 3. Change the words

First search for what is no longer true: grep `docs/content`, `docs/examples`, `gallery`, `screens` and `claude-design/project` for
the component and for the old behaviour. Another component's example may show it, and AI copies examples. No test sees a rule that
contradicts the code.

| When | Edit |
| --- | --- |
| Behaviour or use of a component | its entry in `docs/content/components.ts`: summary and rules, `vi`, `en` and `ja` |
| Anything the checks have to see | `gallery/app.tsx`: a new prop or component needs a place there before `check-gallery.mjs` can test it |
| What goes wrong only at an odd moment or with odd data | `gallery/edge-cases.tsx` and `scripts/check-edges.mjs` |
| Props changed or a new use | `docs/examples/<file>.tsx`. It is run, shown and given to AI, so write it as production code: no shortcuts that only work in a demo |
| New component | an entry with at least one example. `framed: true` for a whole page, `small: true` for something that should not fill the width |
| Setup, the list page, colours, languages, updating | `docs/content/guides/vi/`, `/en/` and `/ja/` |
| A rule for every screen | `docs/content/skill.md`, the skill that projects install |
| How this repository works | `AGENTS.md`, `README.md` |
| Look or behaviour | the component's `README.md`, `preview.html` and classes in `claude-design/project/components/` |

Props tables, `skills/`, `docs/ai/`, `r/` and `claude-design/project/tokens.json` are built. Never edit them.

Write the Vietnamese from what happens on screen, not from the English line. Then have a subagent that has not seen the English
restate the new Vietnamese lines, and rewrite each one it gets wrong.

## 4. Build

```bash
npm run build
```

`npm test` fails when a built file is behind its source, so run this again after every later edit.

## 5. Check

```bash
npm test && npm run lint && npm run typecheck
npm run check
```

- `npm run check` builds the gallery, the sample screens and the docs, and opens them in headless Chrome or Edge, two at a time. While working on one part give its name: `npm run check gallery`, `screens` or `docs`. All of it takes 2 to 3 minutes, so allow 10 or run it in the background; `BROWSERS=1` uses one browser and takes about twice as long.
- Add a check for what you changed: logic in `tests/*.test.ts`; behaviour in `scripts/check-gallery.mjs` (component), `check-screens.mjs` (whole screens) or `check-docs.mjs` (examples).
- When an address or a link changed: `npm run site && npm run site:check` opens the site under the path it has on GitHub Pages.
- Base UI reports misuse only in a development build: `NODE_ENV=development npx vite build --config gallery/vite.config.ts --mode development`, then `node scripts/check-gallery.mjs` and `check-edges.mjs`, which fail on a console error. Do this after changing how a part of `components/ui` is used.
- Look at it as well. Contrast and overflow are measured, ugliness is not. `npm run docs` shows it live. `npm run picture stat-card` writes pictures of that page's examples to `docs/shots/`, in both styles, light and dark; it uses the site built by `npm run check docs`. Take `PRESET=coffee` too when a ground or a border changed.
- Never open more than two browsers at once, subagents included: eighteen filled the disk once.

If a check fails that has nothing to do with the change, say so and show it. Do not loosen a check to pass it.

## 6. Release

When it is clear that this becomes a release, do 1 and 2 before the full check of step 5, which then runs once.

1. Write the section at the top of `CHANGELOG.md`: first whether projects have to edit something, then what is new, changed and fixed. The last number goes up when nobody has to edit anything, also for a new component or an optional prop. The middle number goes up when somebody has to. End with “Removed files”: an update never deletes one.
2. `npm run set-version <version>`, then `npm run build`.
3. Asking for a release is not asking for a commit. Unless the user said to commit, finish everything, then ask. The tag is `v<version>`.
4. Merging a version without `-dev` into `main` publishes it: `.github/workflows/pages.yml` puts the site online, and projects install from there.
5. After the tag: `npm run set-version <next>-dev` and `npm run build`, as a change of its own. A copy taken between two releases then says so.

## 7. Bring it into the example and the projects

`examples/erp` changes together with the components, in the same pull request. From that folder use the relative path `../../r/<item>.json`. Another project installs a release from the site, with a clean working tree:

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/<item>.json --overwrite
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/ai.json --overwrite
git diff --stat
```

- Which items: `git diff --stat` on `registry/` since the version the project has (first line of its `src/design-system.css`). Install the item of each changed file that exists in the project. `git diff` on `r/` does not help: the version is in nearly all of them. For a project that is many versions behind install `starter`, then its other items.
- Delete in the project what the changelog lists under “Removed files”.
- `ai` always: the project's AI must read about the version it has.
- `--overwrite` also resets shadcn's own files. If the diff shows `src/components/ui` or `src/hooks/use-mobile.ts`, bring the project's version back with `git checkout -- <path>`, unless the new version needs the change.
- Run the project's own type check, tests and `npm run check`.

## 8. Update Claude Design

`preview.html` has no styles of its own: Claude Design adds `components/bundle.css` and `tokens.json`. Its first line sets the height of the card, so keep the content to that height or change the number. Write the change in the `note` of `design-system.json`.

The live copy belongs to one Claude account, so ask for its address. With that account signed in, publish the files
changed under `claude-design/project/` to it with the `claude-artifacts` tools. Without it, leave it and say so. When the live copy was edited by hand, compare it first and bring those
changes here: colours and sizes into `registry/design-system.css`, because `tokens.json` is built from it.

## Report

Say what changed and in which version, which checks ran and their result, which projects have it, and what is not done:
not committed, not in Claude Design, Vietnamese not read back, not looked at in some browser.
