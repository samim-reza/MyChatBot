# Contributing

Setup is in the [README](../README.md). This page covers the conventions.

## Before you push

```bash
npm run check
npm test
```

CI runs both, then builds the site and the chat server. A pre-commit hook formats and lints the files you changed.

## Conventions

- **File names:** components are `PascalCase.tsx`. Everything else is `kebab-case.ts`.
- **Imports:** `@/` means `frontend/src/`, in both parts. Backend files import each other with `./`.
- **Content:** text and data that change over time belong in `frontend/src/config/`, not inside components.
- **Two parts:** anything that touches a secret or the private profile stays in `backend/`. The backend may read the site's content; the frontend must not import from the backend.
- **Styling:** Tailwind classes, with colours from the variables in `frontend/src/app/globals.css`.

## Commits

One change per commit, with a subject that says what it does: `Fix chat answers being cut off`.

Never commit `backend/.env.local` or `backend/profile.json`. Both are ignored by git.
