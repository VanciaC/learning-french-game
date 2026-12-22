export async function register(email: string, password: string): Promise<void> {
  const res = await fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  if (res.ok) return
  if (res.status === 409) throw new Error('Cet email est déjà utilisé')
  if (res.status === 422) throw new Error('Email ou mot de passe invalide')
  throw new Error('Une erreur est survenue, réessaie plus tard')
}