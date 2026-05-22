# Todo Manager

Advanced todo list and time-tracking app (Angular + Electron). Supports calendars, Jira, GitHub, WebDAV, Dropbox, and other integrations.

**Repository:** [github.com/ackedma121/todo-manager](https://github.com/ackedma121/todo-manager)

## Run locally

**Requirements:** Node.js 22.x (see `.nvmrc`), npm

```bash
npm install
cp .env.example .env   # optional: API keys for integrations
npm run startFrontend  # web dev server (default http://localhost:4200)
```

**Electron (desktop):**

```bash
npm run start
```

**Production-like frontend:**

```bash
npm run startFrontend:prod
```

Environment values are loaded via `npm run env` (also runs on `prepare` / builds). Copy `.env.example` to `.env` and set only the keys you need.

## Environment variables (names only)

Optional integration keys (no real values in repo):

| Variable | Purpose |
|----------|---------|
| `GOOGLE_DRIVE_TOKEN` | Google Drive sync |
| `DROPBOX_API_KEY` | Dropbox sync |
| `UNSPLASH_KEY` | Unsplash images |
| `UNSPLASH_CLIENT_ID` | Unsplash client |
| `WEBDAV_URL` | WebDAV server URL |
| `WEBDAV_USERNAME` | WebDAV username |
| `WEBDAV_PASSWORD` | WebDAV password |
| `GOOGLE_OAUTH_CLIENT_ID` | Google Calendar plugin (desktop) |
| `GOOGLE_OAUTH_CLIENT_SECRET` | Google Calendar plugin (desktop) |
| `GOOGLE_OAUTH_MOBILE_CLIENT_ID` | Google Calendar plugin (Android) |
| `GOOGLE_OAUTH_IOS_CLIENT_ID` | Google Calendar plugin (iOS) |

Super Sync server (under `packages/super-sync-server/`) may also use `PORT`, `DATA_DIR`, `PUBLIC_URL`, `CORS_ENABLED`, `CORS_ORIGINS`, and SMTP-related variables when running that package locally.

## License

MIT — see [LICENSE](LICENSE).
