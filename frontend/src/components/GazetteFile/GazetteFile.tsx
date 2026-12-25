import type { SeriesDocument } from '../../types/Series'
import './GazetteFile.css'

/** Un dossier de la gazette : des documents courts, posés côte à côte. */
function GazetteFile({ document }: { document: SeriesDocument }) {
  return (
    <article className="gazette-file" aria-label={document.title}>
      <h3>{document.title}</h3>
      {document.paragraphs.map((text, index) => (
        <section key={text} className="gazette-clipping">
          <h4>Document {index + 1}</h4>
          <p>{text}</p>
        </section>
      ))}
    </article>
  )
}

export default GazetteFile
