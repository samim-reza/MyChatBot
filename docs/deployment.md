# Deploying samimreza.me

The live host is a shared cPanel plan that cannot run Next.js, so the site is deployed in two parts:

| Part         | Archive                | Folder on the host             |
| ------------ | ---------------------- | ------------------------------ |
| Static pages | `dist/site.zip`        | `/home/banglabo/samimreza.me`  |
| Chat API     | `dist/chat-server.zip` | `/home/banglabo/samimreza-app` |

Pushing to GitHub does **not** deploy. The upload is manual, for the reasons [below](#why-the-upload-is-manual).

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

The archive never contains this file, so later deploys keep it. `deploy/cpanel/htaccess` points the web server at `startup.js` in the same folder and is included in `site.zip` as `.htaccess`.

Errors are written to `stderr.log` in that folder.

## Preview images

WhatsApp, Facebook and LinkedIn cache preview images by URL for a long time. When one changes, give it a new name (`home-v5.png` becomes `home-v6.png`) and update `src/config/metadata.ts`.

## Why the upload is manual

Every automated route is blocked by the host:

- **SSH and SFTP:** port 22 is blocked at the server.
- **FTP:** login works, but the data ports are blocked, so transfers time out.
- **cPanel API:** Imunify360 bot protection rejects it.

Any one of these would allow a scripted deploy: the host allowing this machine's IP in Imunify360, enabling SSH, or opening the FTP passive port range.
