# Bring in a new version

## See which version a project has

The first line of `src/design-system.css` has the version. Compare it with the [Changelog](https://trungnttb.github.io/admin-design-system/docs/changelog) to see what is new and whether your code has to change. A version that ends in `-dev` is a copy from between two releases.

The commands on this site install the newest release.

## Update

1. Commit the project first, so you can see exactly which files change.
2. Look at the list of files that will be replaced:

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/starter.json --overwrite --dry-run
```

3. Update, and do the same for each component you installed on its own:

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/starter.json --overwrite
```

4. Update the documentation for AI too, if the project has it. Otherwise the AI reads about the old version:

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/ai.json --overwrite
```

5. Run the project's type check and tests, then open a few main screens.

6. Delete the files that the changelog lists under “Removed files”. The command adds and replaces files, and never deletes one.

## From 0.1 to 0.2

0.2 is built on Base UI. 0.1 was built on Radix. The project has to change `components.json`, the files in `components/ui` and some of its own code. The [Changelog](https://trungnttb.github.io/admin-design-system/docs/changelog) has the steps in order. Do them in a branch of their own.

## Install an older version

Every release has a tag. Clone the repository beside the project and take the one you want:

```bash
git clone https://github.com/trungnttb/admin-design-system.git
cd admin-design-system && git checkout v0.2.0
```

Then, in the project, give the path to that folder in place of the address. It must be a relative path: shadcn does not read `C:/...`.

```bash
npx shadcn@latest add ../admin-design-system/r/starter.json --overwrite
```

## Which files are replaced

`--overwrite` also replaces shadcn's own files in `components/ui`, even those the project has edited. If you changed any, look at `git diff` and bring back the ones to keep:

```bash
git checkout -- src/components/ui
```

The files in `components/ui` come from shadcn as it is on that day, not from the design system. The npm packages come with the version range the design system is tested with.

Keep the project's own code in its own files, not in the installed ones. Then no update takes anything away.
