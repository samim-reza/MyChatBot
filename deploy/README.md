# Deploying samimreza.me

The live host is a shared cPanel plan that cannot run Next.js itself, so the site is deployed in two parts:

| Part         | Archive                       | Folder on the host             |
| ------------ | ----------------------------- | ------------------------------ |
| Static pages | `deploy/dist/site.zip`        | `/home/banglabo/samimreza.me`  |
| Chat API     | `deploy/dist/chat-server.zip` | `/home/banglabo/samimreza-app` |

Pushing to GitHub does **not** deploy. Upload the archives by hand as described here, or [through the cPanel API](#uploading-without-the-browser).

## Steps

1. Build both archives:

   ```bash
   npm run package
   ```

2. In cPanel, open **File Manager** and upload each archive to its folder with **Overwrite existing files** ticked.
3. Extract each archive in place, then delete it from the host. `chat-server.zip` contains the private profile, so do not leave it there.
4. Open **Setup Node.js App** and restart the app. The chat API only reads its code, profile and settings at startup.
5. Check that https://samimreza.me/api/chat/stream/ says `"status":"ok"`, then ask the chat a question.

Extracting never deletes, so files removed from the project stay on the host until you delete them there.

## First-time setup of the chat API

Create `/home/banglabo/samimreza-app/.env` on the host:

```bash
ANTHROPIC_API_KEY=...
ANTHROPIC_WORKSPACE_ID=...   # only if your key needs it
```

The archive never contains this file, so later deploys keep it. `deploy/htaccess` points the web server at `startup.js` in the same folder and is included in `site.zip` as `.htaccess`.

Errors are written to `stderr.log` in that folder.

## Preview images

WhatsApp, Facebook and LinkedIn cache preview images by URL for a long time. When one changes, give it a new name (`home-v5.png` becomes `home-v6.png`) and update `frontend/src/config/metadata.ts`.

## Uploading without the browser

SSH (port 22) and the FTP data ports are blocked by the host. The cPanel API was blocked too, but has worked since December 2026 with a token from **Manage API Tokens**: `Fileman::upload_files` uploads an archive, `Fileman::fileop` with `op=extract` unpacks it, and saving any text to `/home/banglabo/samimreza-app/tmp/restart.txt` restarts the app.
