import type { SceneProps } from '../../exercises/ExerciseGame'
import DeskLayout from '../DeskLayout/DeskLayout'
import DocumentPage from '../DocumentPage/DocumentPage'
import LibraryShelves from '../LibraryShelves/LibraryShelves'

function LibraryScene({ exercises, document }: SceneProps) {
  return (
    <DeskLayout wall={<LibraryShelves exercises={exercises} />} hint="Commence, et je pose un texte sur ton bureau.">
      {document && <DocumentPage document={document} />}
    </DeskLayout>
  )
}

export default LibraryScene
