import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { getPortrait } from '../../exercises/ExerciseGame'
import { GAMES } from '../../exercises/games'
import { CHAPTER_GROUPS, getThemeName, type Chapter } from '../../progress/chapters'
import { countStates, findNextTheme, getChapterThemes } from '../../progress/themes'
import type { ThemeProgress } from '../../types/Progress'
import { getPlace } from '../../village/places'
import ProgressBar from './ProgressBar'
import './ProgressPanel.css'

type ProgressPanelProps = {
  themes: ThemeProgress[]
  chapter: Chapter
  isNight: boolean
  onSelect: (chapter: Chapter) => void
  /** On part s'entraîner : le carnet se referme, même si on est déjà dans ce lieu. */
  onLeave: () => void
}

function ProgressPanel({ themes, chapter, isNight, onSelect, onLeave }: ProgressPanelProps) {
  const total = countStates(themes)
  const next = findNextTheme(getChapterThemes(themes, chapter))

  function renderCard(card: Chapter) {
    const cardThemes = getChapterThemes(themes, card)
    const count = countStates(cardThemes)
    const game = GAMES.find(({ placeId }) => placeId === card.placeId)

    return (
      <button
        key={card.placeId}
        type="button"
        className="chapter-card"
        style={{ '--cloth': card.color } as CSSProperties}
        aria-pressed={card === chapter}
        aria-label={`${card.name} : ${count.known} sur ${cardThemes.length} déjà sus, ${count.weak} à reprendre`}
        onClick={() => onSelect(card)}
      >
        <span className="chapter-name">{card.name}</span>
        {game && <img src={getPortrait(game.host, isNight)} alt="" />}
        <span className="chapter-count">
          {count.known} / {cardThemes.length}
          <ProgressBar themes={cardThemes} />
        </span>
      </button>
    )
  }

  return (
    <div className="progress-panel">
      <div className="progress-total">
        <p>Tu sais <strong>{total.known} thème{total.known > 1 && 's'} sur {themes.length}</strong></p>
        <ProgressBar themes={themes} />
        <ul>
          <li className="legend-known">{total.known} {total.known > 1 ? 'sus' : 'su'}</li>
          <li className="legend-weak">{total.weak} à reprendre</li>
          <li className="legend-new">{total.new} à découvrir</li>
        </ul>
      </div>

      <div className="progress-next">
        {next ? (
          <p>
            {chapter.name}, prochaine étape : <strong>{getThemeName(chapter, next.theme)}</strong>
            <small>{next.state === 'weak' ? `${next.rate} % de bonnes réponses` : 'À découvrir'}</small>
          </p>
        ) : (
          <p>
            <strong>Tout est cousu ici !</strong>
            <small>Repasse de temps en temps, pour ne pas perdre la main.</small>
          </p>
        )}
        <Link className="main-button" to={getPlace(chapter.placeId).path ?? '/'} onClick={onLeave}>S’entraîner <span className="visually-hidden">{chapter.where}</span></Link>
      </div>

      {CHAPTER_GROUPS.map(({ name, chapters }) => (
        <section key={name}>
          <h3>{name}</h3>
          <div className="chapter-cards">{chapters.map(renderCard)}</div>
        </section>
      ))}
    </div>
  )
}

export default ProgressPanel
