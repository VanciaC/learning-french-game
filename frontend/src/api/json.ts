/** Envoie du JSON à l'API. La réponse, bonne ou mauvaise, revient à celle qui a demandé. */
export function sendJson(url: string, method: 'POST' | 'PUT', body: unknown): Promise<Response> {
  return fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  })
}
