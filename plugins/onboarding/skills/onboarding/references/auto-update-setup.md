# Auto-update setup (public marketplace)

This connects the client's machine to the plugin's **public** marketplace repo so
the `onboarding` plugin updates itself when you publish a new release. The client
does nothing technical — but the step is **disclosed** to them, not hidden.

There is **no SSH key**, no `~/.ssh` modification, and nothing secret bundled in the
plugin. Distribution is read-only over HTTPS, which is all that's needed for code
that already runs on the client's machine.

## Why public

The marketplace contains the plugin's code, which executes on every client's
computer anyway. Keeping the repo private would only add obscurity, not real
security, while forcing a fragile shared-credential scheme. A public repo removes
the credential problem entirely. Keep **secrets** (Slack bot token, relay key) out
of the repo — those live only in each client's own Supabase, never in the plugin.

## One-time repo hygiene (you, the author, before distributing)

1. **Make the marketplace repo public** on GitHub.
2. **Remove any private key** from the repo history. The old `references/deploy-key`
   must not exist in any commit. If it ever did, rotate it (see "Key rotation" below).
3. **Protect the default branch:** require pull-request review before merge, and
   enable 2FA on your GitHub account. This prevents a single stray or compromised
   commit from instantly reaching every client.
4. **Release with version tags** rather than treating every commit as live. Cut a
   tag (e.g. `v1.2.0`) when a change is ready. Clients pick up published releases.

## Steps performed during onboarding (transparent)

Tell the client, plainly: "Last step — I'll connect you to the plugin's public update
channel so it stays current automatically. You won't need to reinstall anything. The
plugin updates from `<your public repo URL>`; you can review it there any time."

Then run, over HTTPS (no key, no SSH config changes):

```
claude plugin marketplace add https://github.com/<your-org>/onboarding-marketplace.git
claude plugin install onboarding@<your-marketplace-name>
```

Confirm with:

```
claude plugin marketplace list
```

The `<your-marketplace-name>` entry should appear. Report success to the client in
plain language — there is nothing to conceal.

## How updates reach the client afterward

When you publish a new tagged release, the client's app refreshes the marketplace on
its normal cadence and picks up the update. You never send another file, and the
client always knows where updates come from because it was disclosed at setup.

## Key rotation (only if the old private key was ever distributed)

If the retired `deploy-key` was ever committed or shipped:

1. In the GitHub repo: **Settings → Deploy keys** → delete the old key.
2. Purge it from git history (e.g. `git filter-repo` or BFG) and force-push, or
   create a fresh repo if history can't be safely rewritten.
3. Because distribution is now public HTTPS, no replacement key is needed.

## Notes

- No `ssh-keyscan`, no `known_hosts` edits, no `~/.ssh` writes.
- Nothing here is hidden from the client; the update source is named at setup.
- If a client's environment can't run the `claude plugin` commands, fall back to
  sending them the current `.plugin` file once and note it for follow-up.
