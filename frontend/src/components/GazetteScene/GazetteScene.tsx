import type { CSSProperties } from 'react'
import type { SceneProps } from '../../exercises/ExerciseGame'
import DeskLayout from '../DeskLayout/DeskLayout'
import './GazetteScene.css'

const ARTICLES = 6
const COLUMNS = 3

/** La une se compose : un article imprimé par bonne réponse, une tache d'encre par erreur. */
function GazetteScene({ exercises, document }: SceneProps) {
  const answered = exercises.filter(({ answer }) => answer !== null).length

  const newsroom = (
    <div
      className="gazette-newsroom"
      role="img"
      aria-label={`La une : ${answered} articles posés sur ${exercises.length || ARTICLES}`}
    >
      {exercises.map(({ id, correct }, index) => correct !== null && (
        <span
          key={id}
          className={correct ? 'gazette-article' : 'gazette-article gazette-blot'}
          style={{
            '--column': index % COLUMNS,
            '--row': Math.floor(index / COLUMNS),
            backgroundPositionX: `${index * 20}%`,
          } as CSSProperties}
        />
      ))}
    </div>
  )

  return (
    <DeskLayout wall={newsroom} hint="Commence, et je pose un dossier sur ton bureau.">
      {document && (
        <article className="gazette-file" aria-label={document.title}>
          <h3>{document.title}</h3>
          {document.paragraphs.map((text, index) => (
            <section key={text} className="gazette-clipping">
              <h4>Document {index + 1}</h4>
              <p>{text}</p>
            </section>
          ))}
        </article>
      )}
    </DeskLayout>
  )
}

export default GazetteScene
