import type { SceneProps } from '../../exercises/ExerciseGame'
import DocumentPage from '../DocumentPage/DocumentPage'
import './LibraryScene.css'

const BOOKS = 6

/** En haut, l'étagère se remplit : un livre debout par bonne réponse, un livre couché par erreur. En bas, le texte à lire. */
function LibraryScene({ exercises, document }: SceneProps) {
  const answered = exercises.filter(({ answer }) => answer !== null).length

  return (
    <div className="library-scene">
      <div
        className="library-shelves"
        role="img"
        aria-label={`L’étagère : ${answered} livres rangés sur ${exercises.length || BOOKS}`}
      >
        {exercises.map(({ id, correct }, index) => correct !== null && (
          <span
            key={id}
            className={correct ? 'library-book' : 'library-fallen'}
            style={{ left: `${30.9 + index * 6.56}%`, backgroundPositionX: `${index * 20}%` }}
          />
        ))}
        <span className="library-cat" />
      </div>

      <div className="library-desk">
        {document ? (
          <DocumentPage document={document} />
        ) : (
          <p className="library-hint">Commence, et je pose un texte sur ton bureau.</p>
        )}
      </div>
    </div>
  )
}

export default LibraryScene
