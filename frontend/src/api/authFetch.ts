export function authFetch(url: string, method = 'GET'): Promise<Response> {
  return fetch(url, {
    method,
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
  })
}