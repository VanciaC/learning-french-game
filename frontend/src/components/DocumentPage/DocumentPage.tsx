import type { SeriesDocument } from '../../types/Series'
import './DocumentPage.css'

/** Le texte sur lequel portent les questions. Il reste visible du début à la fin de la série. */
function DocumentPage({ document }: { document: SeriesDocument }) {
  return (
    <article className="document-page">
      <p className="document-genre">{document.genre}</p>
      <h3>{document.title}</h3>
      {document.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </article>
  )
}

export default DocumentPage
