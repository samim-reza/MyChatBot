# samimreza.me

The portfolio of Samim Reza, with a chat assistant that answers questions on his behalf. Live at [samimreza.me](https://samimreza.me).

Built with Next.js, TypeScript, Tailwind CSS and Claude.

## Where things are

```text
frontend/           the website (Next.js, built as static files)
├── public/         images, fonts, the résumé
└── src/
    ├── app/        pages
    ├── components/ UI, grouped by the page or feature it belongs to
    ├── config/     site content: jobs, projects, papers, skills, links
    ├── content/    the journey page, in MDX
    ├── hooks/      React hooks
    ├── lib/        helpers
    └── types/
backend/            the chat server (Node.js)
└── src/
    ├── server.ts   entry point
    └── chat/       prompt, Claude client, rate limits, request handler, tests
deploy/             packaging for the live host
```

The root holds only what both parts share: `package.json` lists them as npm workspaces, so one `npm install` sets up everything.

## Run it locally

You need Node.js 20.12 or newer.

```bash
npm install
cp backend/.env.example backend/.env.local              # add your ANTHROPIC_API_KEY
cp backend/profile.example.json backend/profile.json    # private facts for the chatbot
npm run dev
```

This starts the site at http://localhost:3000 and the chat server on port 4000. Everything except the chat works without a key.

## Update the content

Edit the files in `frontend/src/config/`. The pages and the chatbot both read them, so a new job or project only has to be added once. Facts that should be known to the chatbot but not shown on the site go in `backend/profile.json`.

The résumé is `frontend/public/assets/documents/cv-main.pdf`.

## Commands

| Command           | What it does                             |
| ----------------- | ---------------------------------------- |
| `npm run dev`     | Start the site and the chat server       |
| `npm test`        | Run the tests                            |
| `npm run check`   | Types, lint, formatting and unused code  |
| `npm run format`  | Format every file                        |
| `npm run build`   | Build both parts                         |
| `npm run package` | Build the two archives for the live host |

## More

- [How the chatbot works](backend/README.md)
- [Deploying](deploy/README.md)
- [Contributing](.github/CONTRIBUTING.md)

## License

[MIT](LICENSE). The site started from the Sleek Portfolio template by Ramkrishna Swarnkar.
