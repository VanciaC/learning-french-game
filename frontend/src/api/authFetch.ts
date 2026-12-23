export function authFetch(url: string, method = 'GET', body?: unknown): Promise<Response> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${localStorage.getItem('token')}`,
  }

  if (body === undefined) return fetch(url, { method, headers })

  return fetch(url, {
    method,
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}