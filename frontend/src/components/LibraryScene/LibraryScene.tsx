import type { SceneProps } from '../../exercises/ExerciseGame'
import DeskLayout from '../DeskLayout/DeskLayout'
import DocumentPage from '../DocumentPage/DocumentPage'
import './LibraryScene.css'

const BOOKS = 6

/** L'étagère se remplit : un livre debout par bonne réponse, un livre couché par erreur. */
function LibraryScene({ exercises, document }: SceneProps) {
  const answered = exercises.filter(({ answer }) => answer !== null).length

  const shelves = (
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
  )

  return (
    <DeskLayout wall={shelves} hint="Commence, et je pose un texte sur ton bureau.">
      {document && <DocumentPage document={document} />}
    </DeskLayout>
  )
}

export default LibraryScene
