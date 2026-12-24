# Security

Please do not open a public issue for a weakness. Use **Report a vulnerability** under the repository's Security tab, with the version from the first line
of `design-system.css`, the component, and the steps.

Fixes go into the newest release only. Projects own a copy of the files, so a fix reaches them when they install the component again.

## What the components do not do for you

- `FileUpload` and `ImageUpload` check type and size in the browser only. The server must check again.
- `SecretValue` hides a value on the screen, not from someone who can open the page's data.
- `BranchPicker` shows what it is given. The server decides what a person may see.
