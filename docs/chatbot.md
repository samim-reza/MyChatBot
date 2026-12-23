# How the chatbot works

The browser sends a question and the last ten turns to `POST /api/chat/stream`. The server adds a system prompt, asks Claude, and streams the answer back as server-sent events. Nothing is stored on the server.

```text
browser ── use-chat.ts ── chat-client.ts
                               │  POST /api/chat/stream
                               ▼
           src/server/chat/handler.ts   validate, rate-limit, stream
                 ├── prompt.ts          rules + facts
                 │     ├── src/config/*        public facts, same as the site
                 │     └── data/profile.json   private extras
                 └── claude.ts          call Claude
```

Two entry points share that handler:

- `src/app/api/chat/stream/route.api.ts` runs it inside Next.js, for development and any host that can run Next.js.
- `src/server/standalone.ts` runs it as a plain Node server, which is what the live host uses.

## Facts and privacy

`data/profile.json` is not committed. Its `private` section holds values such as the birth date. The server uses the birth date to work out an age and never sends anything in that section to Claude, so no question can get it out. `tests/profile-prompt.test.ts` checks this against the real file.

## Prompt caching

All the facts fit in the prompt, so there is no search step. The rules and facts are identical on every request and are cached by the API, which makes repeat questions within five minutes much cheaper. Anything that varies, such as today's date, goes after the cached block. Putting a changing value in `stablePrompt` would silently turn caching off.

## Settings

| Variable                   | Default           | Meaning                                 |
| -------------------------- | ----------------- | --------------------------------------- |
| `ANTHROPIC_API_KEY`        | none              | Required                                |
| `ANTHROPIC_WORKSPACE_ID`   | none              | Only for keys not tied to one workspace |
| `CHAT_MODEL`               | `claude-opus-5-6` | Claude model                            |
| `CHAT_EFFORT`              | `low`             | `low`, `medium` or `high`               |
| `CHAT_LIMIT_PER_MINUTE`    | 10                | Questions per visitor per minute        |
| `CHAT_LIMIT_PER_DAY`       | 60                | Questions per visitor per day           |
| `CHAT_LIMIT_TOTAL_PER_DAY` | 300               | Questions per day for the whole site    |

The limits live in memory and reset when the server restarts. Set a monthly spend limit in the [Claude Console](https://platform.claude.com) as the hard ceiling.

## Checking it

`GET /api/chat/stream/` returns `{"status":"ok"}` when both the key and the profile are in place, and `503` with the missing piece otherwise.
