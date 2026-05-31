# Gmail Connector Setup — Step-by-Step

## Connecting Gmail in Cowork

Guide the client through the following steps:

1. In Cowork, click the **Settings** icon (gear icon, bottom left)
2. Navigate to **Connectors**
3. Find **Gmail** in the list and click **"Connect"**
4. A browser window will open asking them to sign in with Google
5. Select the Gmail account they want Claude to use
6. Review the permissions — Claude needs access to read and send email
7. Click **"Allow"**
8. Return to Cowork — Gmail should now show as **Connected**

---

## What Gmail access enables

Once connected, Claude can:
- Read emails and threads
- Search the inbox
- Draft and send replies (with explicit confirmation)
- Monitor for specific senders or subjects (e.g. vendor quote replies)

---

## Troubleshooting

**"Google hasn't verified this app" warning** — this is expected for developer connectors. Click **"Advanced"** then **"Go to [app name] (unsafe)"** to proceed. This is safe — it is the standard OAuth flow.

**Connector shows as disconnected after setup** — close and reopen Cowork settings, then try connecting again.

**Wrong Google account selected** — disconnect the connector and reconnect, making sure to select the correct account when the Google sign-in screen appears.
