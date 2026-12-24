AI gets interfaces wrong when it has to guess: it rebuilds a table that exists, makes up a prop, or writes colour codes. To prevent that, every component here also has documentation written for AI: how to import it, its rules, a working example and all its props.

## Claude Code: install the skill in a project

Run this in the project's folder:

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/ai.json --overwrite
```

It creates `.claude/skills/admin-design-system`. Claude Code reads it by itself when you ask for a screen. It starts with the general rules and the list of components, and opens the page of a component only when it needs it, which keeps the token use low.

Run the command again after updating the design system, so that the documentation matches the installed version.

## Other AI tools

Give the tool one of these addresses:

| Address | What it has |
| --- | --- |
| [`llms.txt`](/llms.txt) | A list of the pages, following [llmstxt.org](https://llmstxt.org) |
| [`llms-full.txt`](/llms-full.txt) | All the documentation in one file |
| [`components/data-table.md`](/components/data-table.md) | One component as markdown. Every component has it: add `.md` to the page's address |

Each component's page has a “Copy for AI” button, to paste into a chat.

## Where it comes from

Props come from the component's TypeScript, and the examples are the very files that run on this site. `npm run build` writes all of it again, and a test fails when the documentation for AI is older than the source.
