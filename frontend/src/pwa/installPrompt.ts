/** L'événement de Chrome et d'Edge. TypeScript ne le connaît pas : il n'est pas encore un standard. */
export type BeforeInstallPromptEvent = Event & { prompt: () => Promise<unknown> }

let event: BeforeInstallPromptEvent | null = null
const subscribers = new Set<() => void>()

function setEvent(next: BeforeInstallPromptEvent | null) {
  event = next
  subscribers.forEach((notify) => notify())
}

/** Garde la proposition d'installation du navigateur, pour l'offrir au bon moment. */
export const installPrompt = {
  listen() {
    window.addEventListener('beforeinstallprompt', (received) => {
      received.preventDefault()
      setEvent(received as BeforeInstallPromptEvent)
    })
    window.addEventListener('appinstalled', () => setEvent(null))
  },

  subscribe(notify: () => void) {
    subscribers.add(notify)

    return () => {
      subscribers.delete(notify)
    }
  },

  isAvailable: () => event !== null,

  async show() {
    const current = event
    // Une proposition ne sert qu'une fois.
    setEvent(null)
    await current?.prompt()
  },
}
