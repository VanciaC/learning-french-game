import type { CSSProperties, Ref } from 'react'
import { getThemeName, type Chapter } from '../../progress/chapters'
import { countStates, describeState, getChapterThemes } from '../../progress/themes'
import type { ThemeProgress } from '../../types/Progress'
import './ProgressWall.css'

type ProgressWallProps = {
  chapter: Chapter
  themes: ThemeProgress[]
  ref?: Ref<HTMLDivElement>
}

/** Le patchwork d'une catégorie : une pièce de tissu par thème, cousue une fois qu'il est su. */
function ProgressWall({ chapter, themes, ref }: ProgressWallProps) {
  const patches = getChapterThemes(themes, chapter)
  const style = { '--cloth': chapter.color, '--cloth-dark': chapter.darkColor } as CSSProperties

  return (
    <div className="progress-wall" ref={ref} style={style}>
      <section className="progress-quilt" aria-label={chapter.name} aria-live="polite">
        <header>
          <h3>{chapter.name}</h3>
          <p>{countStates(patches).known} / {patches.length} déjà sus</p>
        </header>
        <ul>
          {patches.map((patch) => (
            <li key={patch.theme} className={`patch patch-${patch.state}`}>
              <span>
                <strong>{getThemeName(chapter, patch.theme)}</strong>
                <small>{describeState(patch)}</small>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export default ProgressWall
