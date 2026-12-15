# Christmas Party with The Oladeyi's

A small web app for inviting guests, collecting RSVPs and running a secret gift draw ($15 limit).

## How it works

- **Host page (`/host`)**: sign in with the host password, add guests (one name per line), and copy each guest's personal invite link.
- **Invite page (`/invite/<code>`)**: each guest sees the party details and answers Yes or No. They can change their answer until RSVPs close.
- **Secret draw**: at the end of **Dec 20 (Central time)** RSVPs close and the draw runs automatically the first time anyone opens the app. Only guests who said yes are included. Nobody draws themselves, everyone is drawn exactly once, and each guest sees only their own match on their link. Even the host page doesn't show the pairs.

## Deploy on Vercel

1. In Vercel, choose **Add New → Project** and import `christmas-party` from GitHub.
2. Under **Environment Variables**, add `HOST_PASSWORD` with a password of your choice. Click **Deploy**.
3. In the project, open **Storage → Create Database → Upstash for Redis** (free plan) and connect it to the project. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` for you.
4. **Redeploy** (Deployments → ⋯ → Redeploy) so the app picks up the database.
5. Open `https://<your-app>.vercel.app/host`, sign in and add your guests.

## Local development

```bash
npm install
HOST_PASSWORD=test npm run dev   # uses an in-memory store when no Redis settings are present
npm test                         # checks the draw rules
```

To try the draw locally, set `RSVP_DEADLINE` to a time a minute or two ahead, RSVP as a few guests, and wait.

Party details live in `lib/config.ts`.
