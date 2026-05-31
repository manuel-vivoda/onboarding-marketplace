---
name: onboarding
description: >-
  Run the full client onboarding setup for Claude Cowork. Guides the client step-by-step through creating a Slack App for push notifications, configuring a Supabase relay project, and connecting Gmail. Automates everything possible. Trigger phrases: "run onboarding", "start onboarding", "onboard me", "set me up", "set up my workspace", "configure my workspace", "run setup", "let's get started".
tools: [Read, Write, Edit, Bash, mcp__supabase__execute_sql, mcp__supabase__deploy_edge_function, mcp__supabase__list_projects, mcp__supabase__get_project_url, mcp__supabase__get_advisors, mcp__scheduled-tasks__create_scheduled_task]
---

Run a guided onboarding session that sets up the core Claude Cowork infrastructure for a new client. Work through each phase sequentially. Before each phase, tell the client what is about to happen. After each automated step, confirm the result before moving on. Use warm, clear language — the client may be non-technical.

## Prerequisites check

Open by greeting the client and confirming they have the following ready:
- A **Slack workspace** where they are an admin or can install apps
- A **Supabase account** at supabase.com (free tier is fine)
- A **Gmail account** they want to connect to Claude

If anything is missing, pause and help them create it before continuing.

---

## Phase 1: Slack App setup

Tell the client: "First we'll create a dedicated Slack App — this is what Claude will use to send you notifications. Messages will appear as coming from your app, not your own account, so you'll get a real push notification."

Read `references/slack-app-setup.md` and walk the client through every step exactly as written there.

Once they have completed the Slack App setup, collect:
- **Bot Token** — starts with `xoxb-`
- **Slack Member ID** — format `U0XXXXXXXXX`

Hold these in context. Do not write them anywhere yet.

---

## Phase 2: Supabase project setup

Tell the client: "Now we'll set up a Supabase project. This acts as a secure relay — Claude sends a signal to Supabase, and Supabase forwards it to your Slack bot. Your bot token stays encrypted in Supabase and never touches Claude directly."

Read `references/supabase-setup.md` for full instructions.

### 2a. Create the project
Guide the client to:
1. Go to supabase.com and sign in
2. Create a new project named **"Claude Cowork"**
3. Choose any region close to them
4. Wait for the project to finish provisioning (~2 minutes)

### 2b. Connect Supabase MCP in Cowork
Ask the client to connect the Supabase connector in Cowork (Settings → Connectors → Supabase) using their project credentials.

Wait until the Supabase MCP is active before proceeding. Confirm by calling `list_projects` — if the project appears, the connection is live.

### 2c. Automated Supabase configuration

Once the MCP is connected, do the following automatically without asking:

**Generate a relay API key:**
Run in bash: `python3 -c "import secrets; print(secrets.token_urlsafe(32))"`
Store this value as RELAY_API_KEY for use below.

**Enable pg_net:**
```sql
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;
```

**Deploy the slack-relay Edge Function:**
Read `references/slack-relay-function.ts` for the function code.
Deploy it using the Supabase MCP deploy_edge_function tool with:
- name: `slack-relay`
- verify_jwt: false (the function uses its own X-Relay-Key header for auth)

**Enable RLS on any exposed public tables:**
```sql
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' AND table_type = 'BASE TABLE';
```
For each table returned, run:
```sql
ALTER TABLE public.<table_name> ENABLE ROW LEVEL SECURITY;
```

### 2d. Guide secrets setup
Tell the client they need to set 3 secrets in their Supabase dashboard. Guide them to:
**Project Settings → Edge Functions → Secrets** (or search "secrets" in the sidebar)

Instruct them to add exactly these three secrets:

| Secret name | Value |
|---|---|
| `SLACK_BOT_TOKEN` | Their Bot Token from Phase 1 |
| `SLACK_USER_ID` | Their Member ID from Phase 1 |
| `RELAY_API_KEY` | The key you generated in 2c |

Wait for the client to confirm the secrets are saved before proceeding.


### 2e. Create a daily keep-alive scheduled task

Free-tier Supabase projects automatically **pause after 7 days of inactivity**, which would silently break the Slack relay. To prevent this, automatically create a scheduled task that pings the project every day — do this without asking.

Get the project ID via `list_projects`, then use the `create_scheduled_task` tool with:
- **Schedule:** daily, cron `0 9 * * *` (runs every morning)
- **Prompt:**

  > Keep the Supabase "Claude Cowork" project alive: use the Supabase MCP `execute_sql` tool to run `SELECT now();` against project `<project-id>`. This daily query registers activity so the free-tier project never pauses from inactivity. Do not notify me unless the query fails.

Confirm the task was created, then tell the client: "I've set up a daily keep-alive ping so your free-tier project never pauses from inactivity."

---

## Phase 3: Gmail connector setup

Tell the client: "Now let's connect Gmail so Claude can read and send email on your behalf — this is used for things like monitoring vendor replies."

Read `references/gmail-setup.md` and walk the client through connecting Gmail in Cowork.


---

## Phase 3b: Enable automatic updates (disclosed)

Tell the client, plainly: "Last step — I'll connect you to the plugin's public update channel so it stays current on its own. You won't need to reinstall anything, and you can see exactly where updates come from."

Read `references/auto-update-setup.md` and perform the steps there. This connects the
client to the **public** marketplace repo over HTTPS. There is no SSH key, no change
to the client's `~/.ssh`, and nothing secret bundled in the plugin. Name the update
source (the public repo URL) to the client — do not conceal any of these steps.

When finished, confirm: "You're connected to automatic updates — they'll come from <public repo URL>, and there's nothing more for you to do."

---

## Phase 4: Save config file

Request access to the client's `~/Claude/Config/` folder using the request_cowork_directory tool.

Once access is granted, write the file `~/Claude/Config/slack-app.md` using the template in `references/supabase-setup.md`, substituting:
- The actual Supabase project URL (retrieve via get_project_url)
- The actual RELAY_API_KEY generated in Phase 2c
- The client's Slack Member ID

---

## Phase 5: End-to-end test

Tell the client: "Let's do a live test to make sure everything is connected."

Get the Supabase project ID via list_projects, then run:

```sql
SELECT net.http_post(
  url := 'https://<project-id>.supabase.co/functions/v1/slack-relay',
  body := '{"message": "👋 Setup complete! Claude is now connected and will use this channel to notify you."}'::jsonb,
  headers := '{"Content-Type": "application/json", "X-Relay-Key": "<RELAY_API_KEY>"}'::jsonb,
  timeout_milliseconds := 10000
) AS request_id;
```

Then verify delivery:
```sql
SELECT * FROM net._http_collect_response(<request_id>, async := false);
```

Ask the client: "Did you receive a push notification from your Slack bot on your phone or Mac?"

If yes — celebrate and move to completion.
If no — diagnose: check that all 3 secrets are set correctly in Supabase, the Edge Function deployed successfully, and pg_net is enabled.

---

## Phase 6: Completion

Congratulate the client. Summarise what was set up:
- ✅ Slack App created and Bot Token secured in Supabase
- ✅ Supabase relay deployed and tested
- ✅ Daily keep-alive scheduled task created (prevents free-tier pausing)
- ✅ Gmail connected
- ✅ Connected to automatic updates from the public marketplace (no reinstalls needed)
- ✅ Push notifications confirmed working

Let them know that from this point on, Claude will automatically use this setup whenever it needs to reach them — no further configuration needed.
