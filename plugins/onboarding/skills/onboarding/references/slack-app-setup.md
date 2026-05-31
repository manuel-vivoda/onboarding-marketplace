# Slack App Setup — Step-by-Step

Present these instructions to the client one section at a time. Wait for confirmation at each step before continuing.

---

## Step 1: Create the app

1. Open a browser and go to **https://api.slack.com/apps**
2. Sign in with the Slack account tied to your workspace
3. Click **"Create New App"**
4. Choose **"From scratch"**
5. Give the app a name — **"Claude"** works well, or anything you like
6. Select your workspace from the dropdown
7. Click **"Create App"**

---

## Step 2: Set permissions

1. In the left sidebar, click **"OAuth & Permissions"**
2. Scroll down to **"Bot Token Scopes"**
3. Click **"Add an OAuth Scope"** and add the following two scopes:
   - `chat:write` — allows Claude to send messages
   - `im:write` — allows Claude to open direct message channels
4. Scroll back to the top of the page

---

## Step 3: Install the app to your workspace

1. At the top of the "OAuth & Permissions" page, click **"Install to Workspace"**
2. Review the permissions and click **"Allow"**
3. You will be redirected back to the OAuth & Permissions page
4. Copy the **Bot User OAuth Token** — it starts with `xoxb-`

**→ Save this token. You will need it shortly.**

---

## Step 4: Find your Slack Member ID

1. Open the **Slack app** (desktop or browser)
2. Click your **profile picture** in the top right corner
3. Click **"Profile"**
4. Click the **three dots (...)** menu
5. Click **"Copy Member ID"**

The Member ID looks like `U0XXXXXXXXX`.

**→ Save this ID alongside your Bot Token.**

---

## Troubleshooting

**"I don't see the Bot Token Scopes section"** — make sure you clicked "OAuth & Permissions" in the sidebar, not a different section.

**"Install to Workspace" button is greyed out** — you need to add at least one Bot Token Scope first (Step 2).

**"I'm not a workspace admin"** — you may need to ask your Slack workspace admin to install the app, or create a new free Slack workspace for testing.
