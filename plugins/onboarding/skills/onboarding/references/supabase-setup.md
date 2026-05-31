# Supabase Setup Reference

## Creating the project

Guide the client to:
1. Go to **https://supabase.com** and sign in (or create a free account)
2. Click **"New project"**
3. Name it **"Claude Cowork"** exactly
4. Choose the region closest to them
5. Set a database password (they can use the auto-generated one — just save it)
6. Click **"Create new project"**
7. Wait ~2 minutes for provisioning to complete

---

## Connecting the Supabase MCP in Cowork

Ask the client to:
1. Open Cowork **Settings** (gear icon)
2. Go to **Connectors**
3. Find **Supabase** and click **Connect**
4. Follow the prompts — they will need their Supabase project URL and anon key, both found in **Project Settings → API** in the Supabase dashboard

---

## Setting secrets in Supabase dashboard

Direct the client to:
1. In the Supabase dashboard, open their **Claude Cowork** project
2. Click **"Edge Functions"** in the left sidebar
3. Click **"Manage secrets"** (or go to **Project Settings → Edge Functions**)
4. Add the following secrets one by one using the **"Add secret"** button:

| Secret name | Value |
|---|---|
| `SLACK_BOT_TOKEN` | The `xoxb-...` token from Slack App setup |
| `SLACK_USER_ID` | Their Slack Member ID (`U0XXXXXXXXX`) |
| `RELAY_API_KEY` | The key Claude generated during setup |

5. Click **Save** after adding all three

---

## Config file template

Write this to `~/Claude/Config/slack-app.md` substituting actual values:

```markdown
# Slack App Config

This file stores credentials for sending Slack messages via the client's custom Slack App (Bot).
Claude should always use this method when asked to send a Slack message.

## Relay endpoint (Supabase Edge Function)

- **Endpoint:** https://<project-id>.supabase.co/functions/v1/slack-relay
- **Relay API Key:** <RELAY_API_KEY>
- **User Member ID:** <SLACK_USER_ID>

## Usage instructions

When asked to send a Slack message, use the Supabase MCP execute_sql tool:

```sql
SELECT net.http_post(
  url := 'https://<project-id>.supabase.co/functions/v1/slack-relay',
  body := '{"message": "<message here>"}'::jsonb,
  headers := '{"Content-Type": "application/json", "X-Relay-Key": "<RELAY_API_KEY>"}'::jsonb,
  timeout_milliseconds := 10000
) AS request_id;
```

The Bot Token and User ID are stored securely as Supabase secrets — not in this file.

## Security notes

- Bot Token lives encrypted in Supabase secrets only
- Relay endpoint requires X-Relay-Key header — not publicly callable
- This file should remain local to this machine
```

---

## Troubleshooting

**Project paused after ~7 days** — free-tier projects pause after 7 days of inactivity. The onboarding flow creates a daily keep-alive scheduled task (step 2e) to prevent this. If the project paused anyway, restore it from the Supabase dashboard and confirm the keep-alive task exists via `list_scheduled_tasks`.

**pg_net extension fails to enable** — run `SELECT * FROM pg_available_extensions WHERE name = 'pg_net';` to confirm availability. It is included in all Supabase projects by default.

**Edge Function returns 401** — the RELAY_API_KEY in the request header does not match the `RELAY_API_KEY` secret set in Supabase. Re-check the secret value.

**Edge Function returns 500 with "Missing Slack configuration"** — one or more of the three secrets (`SLACK_BOT_TOKEN`, `SLACK_USER_ID`, `RELAY_API_KEY`) is missing or misspelled in the Supabase dashboard.

**Slack message not delivered** — confirm the Bot Token has `chat:write` and `im:write` scopes and is installed to the correct workspace.
