# Contributing

Setup is in the [README](../README.md). This page covers the conventions.

## Before you push

```bash
npm run check
npm test
```

CI runs both, plus all three builds. A pre-commit hook formats and lints the files you changed.

## Conventions

- **File names:** components are `PascalCase.tsx`. Everything else is `kebab-case.ts`.
- **Imports:** use the `@/` alias rather than `../`.
- **Content:** text and data that change over time belong in `src/config/`, not inside components.
- **Server code:** anything that touches a secret or the private profile stays in `src/server/`. Components and hooks must not import from it.
- **Styling:** Tailwind classes, with colours from the variables in `src/app/globals.css`.

## Commits

One change per commit, with a subject that says what it does: `Fix chat answers being cut off`.

Never commit `.env.local` or `data/profile.json`. Both are ignored by git.
