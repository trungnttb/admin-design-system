# ERP Admin: working on this app

`README.md` says where things are. To use the components, read `.claude/skills/admin-design-system/SKILL.md`.

## Before every pull request

GitHub runs all four. Run them on your computer first, and open the pull request when they pass:

```bash
npm test && npm run lint && npm run typecheck && npm run check
```

- `check` opens this app's pages in Chrome or Edge: the order flows, axe at 1440 and 400px, missing or repeated `data-testid`, controls
  past the right edge, and contrast in every look.
- It uses `scripts/browser.mjs` of the design system: run `npm ci` in the repository's root as well.
- One part at a time, after `npx vite build`: `node scripts/check.mjs flows`. The names are in `PARTS` in `scripts/check.mjs`.
- A new page goes into `PAGES` in `scripts/check.mjs`; otherwise `check` never opens it.

## Rules

- Files installed from the design system are not edited here: `src/components/`, `src/design-system.css`, `src/lib/labels.ts` and the
  others that exist in `../../registry/`. Change them there, run `npm run build` in the root, then install them again from here:
  `npx shadcn@latest add ../../r/<item>.json --overwrite`.
- Installing may also rewrite `src/components/ui/` and `src/hooks/use-mobile.ts`. Look at `git diff` and undo what you did not intend.
- Every word on the screen is in a dictionary, in Vietnamese, English and Japanese. Every control has a `data-testid` built from ids.
- Sample data is invented: no names, phone numbers or records of real people.
- Code, comments and commit messages are in English.
