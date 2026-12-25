/** 65 secondes s'écrivent 1:05. */
export function formatTime(seconds: number): string {
  const rounded = Math.floor(seconds)

  return `${Math.floor(rounded / 60)}:${String(rounded % 60).padStart(2, '0')}`
}
