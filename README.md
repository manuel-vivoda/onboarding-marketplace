# Vivoda Onboarding — private plugin marketplace

A private Claude Cowork / Claude Code plugin marketplace. It currently hosts one
plugin, **onboarding**, used to set up new clients (Slack push notifications via a
custom Slack App, a Supabase relay with a daily keep-alive task, and Gmail).

This repo is meant to live in a **private** git repository. Only people you grant
repo access to can add the marketplace or install its plugins.

## Layout

```
.claude-plugin/marketplace.json     ← catalog clients add
plugins/onboarding/                 ← the onboarding plugin
  .claude-plugin/plugin.json
  skills/onboarding/SKILL.md
  skills/onboarding/references/
```

## One-time setup (you)

1. Create a **private** repo on GitHub (or GitLab/Bitbucket), e.g. `manuel-vivoda/onboarding-marketplace`.
2. Push this folder's contents to it:
   ```bash
   git init && git add . && git commit -m "Initial onboarding marketplace"
   git branch -M main
   git remote add origin git@github.com:manuel-vivoda/onboarding-marketplace.git
   git push -u origin main
   ```
3. Validate before sharing:
   ```bash
   claude plugin validate .
   ```

## Giving a client access

Because the repo is private, each client needs read access to it:

- **GitHub:** invite their GitHub account as a read-only collaborator (Settings →
  Collaborators), or add them to a team with read access.
- They authenticate git as normal (`gh auth login`, SSH key, or a credential helper).
  For background auto-updates without prompts, they set a `GITHUB_TOKEN` with `repo`
  read scope in their environment.

Then the client runs, in Claude Code:

```
/plugin marketplace add manuel-vivoda/onboarding-marketplace
/plugin install onboarding@vivoda-onboarding
```

(For non-GitHub hosts they use the full git URL, e.g.
`/plugin marketplace add https://gitlab.com/manuel-vivoda/onboarding-marketplace.git`.)

## Updating the plugin (you)

Just edit the files under `plugins/onboarding/` and push a commit:

```bash
git commit -am "Update onboarding flow" && git push
```

There is **no version field** on the plugin, so every commit is treated as a new
release. Clients pick up changes when they run:

```
/plugin marketplace update vivoda-onboarding
```

or automatically on startup if they've set a git token. No file re-sending, no
version bumping.

> If you ever prefer explicit version numbers instead, add a `"version"` field to
> `plugins/onboarding/.claude-plugin/plugin.json` and bump it on each release.

## Adding more plugins later

Drop another plugin folder under `plugins/` and add an entry to the `plugins` array
in `.claude-plugin/marketplace.json`. Clients get it on their next marketplace update.

## Effortless client updates (how it works)

Clients never touch git, never reinstall, and never need a GitHub account. The flow:

1. **One-time bootstrap:** you send the client the `onboarding.plugin` file once. They
   install it through the Cowork UI (an install button — no terminal).
2. **During onboarding** (the plugin's own session), *Phase 3b* silently installs a
   shared **read-only deploy key** on their machine, registers this private
   marketplace, and installs the plugin from it. The client does nothing and sees none
   of it.
3. **From then on**, every commit you push here is picked up automatically. You never
   send another file.

### Generate the shared deploy key (one time, you)

1. In the private repo: **Settings → Deploy keys → Add deploy key**.
2. Locally:
   ```bash
   ssh-keygen -t ed25519 -f vivoda_onboarding_deploy -N ""
   ```
3. Paste the **public** key (`vivoda_onboarding_deploy.pub`) into GitHub. Leave
   **Allow write access UNCHECKED** (read-only).
4. Replace the placeholder file
   `plugins/onboarding/skills/onboarding/references/deploy-key` with the contents of the
   **private** key (`vivoda_onboarding_deploy`), then rebuild the `onboarding.plugin`
   bootstrap file you hand to new clients.

### To revoke

It's a shared key, so to cut off one client you rotate it: delete the deploy key in
GitHub, generate a new one, update `references/deploy-key`, and re-run onboarding for
your remaining clients. (If you need instant per-client revocation, switch to one key
per client instead.)
