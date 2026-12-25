import { countStates } from '../../progress/themes'
import type { ThemeProgress } from '../../types/Progress'

/** Uni : ce qui est su. Rayé : ce qui est à reprendre. Le même code que les pièces du patchwork. */
function ProgressBar({ themes }: { themes: ThemeProgress[] }) {
  const { known, weak } = countStates(themes)
  const getWidth = (count: number) => ({ width: `${(count / Math.max(themes.length, 1)) * 100}%` })

  return (
    <span className="progress-bar" aria-hidden="true">
      <span className="progress-known" style={getWidth(known)} />
      <span className="progress-weak" style={getWidth(weak)} />
    </span>
  )
}

export default ProgressBar
