import { sendJson } from './json'

/** Le lien du mail revient tel quel : c'est l'API qui vérifie sa signature. */
export async function confirmEmail(link: string): Promise<void> {
  const res = await sendJson('/api/confirmation', 'PUT', { link })

  if (res.ok) return
  if (res.status === 410) throw new Error('Il dure un jour. Connecte-toi avec ton mot de passe, et je t’en enverrai un autre.')
  throw new Error('Je n’arrive pas à confirmer ton compte. Rouvre le lien du mail dans quelques minutes.')
}

export async function askConfirmationMail(email: string): Promise<void> {
  const res = await sendJson('/api/confirmation-mails', 'POST', { email })

  if (!res.ok) throw new Error('Le mail n’est pas parti, réessaie dans quelques minutes')
}
