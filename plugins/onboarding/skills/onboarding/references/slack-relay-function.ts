import "jsr:@supabase/functions-js/edge-runtime.d.ts"

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  // Custom API key auth — must match RELAY_API_KEY secret
  const relayKey = Deno.env.get('RELAY_API_KEY')
  const providedKey = req.headers.get('X-Relay-Key')

  if (!relayKey || providedKey !== relayKey) {
    return new Response('Unauthorized', { status: 401 })
  }

  const botToken = Deno.env.get('SLACK_BOT_TOKEN')
  const defaultUserId = Deno.env.get('SLACK_USER_ID')

  if (!botToken || !defaultUserId) {
    return new Response(JSON.stringify({ error: 'Missing Slack configuration' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  let body: { message?: string; user_id?: string }
  try {
    body = await req.json()
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  if (!body.message) {
    return new Response(JSON.stringify({ error: 'Missing message' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  const targetUser = body.user_id ?? defaultUserId

  const slackRes = await fetch('https://slack.com/api/chat.postMessage', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${botToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      channel: targetUser,
      text: body.message,
    }),
  })

  const slackData = await slackRes.json()

  if (!slackData.ok) {
    return new Response(JSON.stringify({ error: slackData.error }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  return new Response(JSON.stringify({ ok: true, ts: slackData.ts }), {
    headers: { 'Content-Type': 'application/json', 'Connection': 'keep-alive' }
  })
})
