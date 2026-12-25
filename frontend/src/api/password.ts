function send(url: string, method: string, body: unknown): Promise<Response> {
  return fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  })
}

/** L'API répond la même chose si le compte n'existe pas : on ne peut pas deviner qui joue. */
export async function askNewPassword(email: string): Promise<void> {
  const res = await send('/api/password-resets', 'POST', { email })

  if (res.ok) return
  if (res.status === 422) throw new Error('Cet email n’est pas valide')
  throw new Error('Le mail n’est pas parti, réessaie dans quelques minutes')
}

export async function changePassword(token: string, password: string): Promise<void> {
  const res = await send('/api/password', 'PUT', { token, password })

  if (res.ok) return
  if (res.status === 410) throw new Error('Ce lien ne marche plus : il dure une heure et ne sert qu’une fois. Demandes-en un nouveau.')
  if (res.status === 422) throw new Error('Ce mot de passe est trop court')
  throw new Error('Une erreur est survenue, réessaie plus tard')
}
