# samimreza.me

The portfolio of Samim Reza, with a chat assistant that answers questions on his behalf. Live at [samimreza.me](https://samimreza.me).

Built with Next.js, TypeScript, Tailwind CSS and Claude.

## Run it locally

You need Node.js 20.12 or newer.

```bash
npm install
cp .env.example .env.local                          # add your ANTHROPIC_API_KEY
cp data/profile.example.json data/profile.json      # private facts for the chatbot
npm run dev
```

The site is at http://localhost:3000 and the chat at http://localhost:3000/chat. Everything except the chat works without a key.

## Where things are

```text
src/
├── app/            pages, plus the chat API route
├── components/     UI, grouped by the page or feature it belongs to
├── config/         site content: jobs, projects, papers, skills, links
├── content/        the journey page, in MDX
├── hooks/          React hooks
├── lib/            browser helpers
├── server/         the chatbot (server only)
│   ├── chat/       prompt, Claude client, rate limits, request handler
│   └── standalone.ts   the same chat API as a plain Node server
└── types/
data/               private profile (only the example is committed)
deploy/cpanel/      web server config for the live host
docs/               how the chatbot works, how to deploy
scripts/            build and packaging
tests/
```

## Update the content

Edit the files in `src/config/`. The pages and the chatbot both read them, so a new job or project only has to be added once. Facts that should be known to the chatbot but not shown on the site go in `data/profile.json`.

The résumé is `public/assets/documents/cv-main.pdf`.

## Commands

| Command           | What it does                                     |
| ----------------- | ------------------------------------------------ |
| `npm run dev`     | Start the development server                     |
| `npm test`        | Run the tests                                    |
| `npm run check`   | Types, lint, formatting and unused code          |
| `npm run format`  | Format every file                                |
| `npm run build`   | Build the full Next.js app (`npm start` runs it) |
| `npm run package` | Build the two archives for the live host         |

## More

- [How the chatbot works](docs/chatbot.md)
- [Deploying](docs/deployment.md)
- [Contributing](CONTRIBUTING.md)

## License

[MIT](LICENSE). The site started from the Sleek Portfolio template by Ramkrishna Swarnkar.
