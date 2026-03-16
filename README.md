# Slack Join Notifier (Cloudflare Workers)

This bot listens for Slack `member_joined_channel` events and posts a message in that same channel.

Your configured behavior:
- Runs for all channels where the bot is present
- Posts one in-channel message
- Mentions `<@U04K92TF2LD>` in the message
- Template: `Hey there {user} ! Welcome to {channel} which is my channel!`

## 1. Prerequisites

- Node.js 20+
- Cloudflare account + Wrangler access
- A Slack workspace where you can install apps

## 2. Install dependencies

```bash
npm install
```

## 3. Configure Slack App

Create a Slack app at https://api.slack.com/apps and configure:

1. **OAuth & Permissions** (Bot Token Scopes)
- `chat:write`
- `channels:read`
- `groups:read`
- `users:read`

2. **Event Subscriptions**
- Enable Events
- Request URL: temporary (set after local/remote endpoint exists)
- Subscribe to bot event: `member_joined_channel`

3. **Install App** to workspace and copy:
- Bot token (`xoxb-...`)
- Signing secret

## 4. Local dev secrets

Copy `.dev.vars.example` to `.dev.vars` and update values.

```bash
cp .dev.vars.example .dev.vars
```

Set:
- `SLACK_BOT_TOKEN`
- `SLACK_SIGNING_SECRET`
- `OWNER_USER_ID`
- `MESSAGE_TEMPLATE` (optional)

## 5. Run locally

```bash
npm run dev
```

Wrangler prints a local URL. Expose it publicly (for Slack callbacks) using Cloudflare tunnel or a public dev URL, then set that URL as the Slack Request URL.

## 6. Deploy

Set production secrets:

```bash
wrangler secret put SLACK_BOT_TOKEN
wrangler secret put SLACK_SIGNING_SECRET
wrangler secret put OWNER_USER_ID
wrangler secret put MESSAGE_TEMPLATE
```

Deploy:

```bash
npm run deploy
```

Use deployed Worker URL as Slack Request URL.

## 7. Test

1. Ensure bot is in the channel.
2. Add/invite a user to that channel.
3. Confirm bot posts a message in that channel and includes `<@U04K92TF2LD>`.

## Notes

- If bot is not in a channel, Slack API will deny posting there.
- Slack signs every request; this worker verifies signatures and rejects invalid requests.
