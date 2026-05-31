# Onboarding Plugin

Guided client onboarding for Claude Cowork. Sets up the core infrastructure that Claude Cowork skills rely on.

**Author:** Manny Vivoda  
**Version:** 0.1.0

---

## What this plugin sets up

- **Slack push notifications** — a dedicated Slack App (Bot) so Claude can send the client real push notifications on their phone and Mac
- **Supabase relay** — a secure serverless relay that forwards Claude's signals to Slack without exposing credentials
- **Gmail connector** — so Claude can read and send email on the client's behalf

---

## Prerequisites

Before running onboarding, the client needs:

1. A **Slack workspace** where they are an admin or can install apps
2. A **Supabase account** at supabase.com (free tier is sufficient)
3. A **Gmail account** to connect

---

## How to use

Install this plugin in Claude Cowork, then say:

> "Run onboarding" or "Set me up"

Claude will guide the client through the full setup interactively, automating every step it can and clearly explaining each manual step.

---

## What gets created

| Component | Details |
|---|---|
| Slack App | Client creates their own app in their workspace |
| Supabase project | "Claude Cowork" — hosts the relay Edge Function |
| `slack-relay` Edge Function | Receives signals from Claude, forwards to Slack |
| Supabase secrets | `SLACK_BOT_TOKEN`, `SLACK_USER_ID`, `RELAY_API_KEY` — stored encrypted |
| `~/Claude/Config/slack-app.md` | Local config file with relay endpoint and key |
| Gmail connector | Connected via Cowork's OAuth flow |

---

## Security model

- The Slack Bot Token is stored only as an encrypted Supabase secret — it never appears in code or config files on the client's machine
- The relay endpoint is protected by a unique `RELAY_API_KEY` generated per client
- RLS is enabled on all public Supabase tables
- The local config file contains only the relay endpoint and key — no raw Slack credentials

---

## Skills included

| Skill | Trigger |
|---|---|
| `onboarding` | "Run onboarding", "Set me up", "Start setup" |
