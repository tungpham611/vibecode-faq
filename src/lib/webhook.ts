// Fires outbound webhook events for downstream integrations. Runs server-side
// only — the URL and any failures never reach the client.
export function fireWebhook(event: string, payload: unknown): void {
  const url = process.env.WEBHOOK_URL;
  if (!url) return;
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event, timestamp: new Date().toISOString(), payload }),
  }).catch(() => {});
}
