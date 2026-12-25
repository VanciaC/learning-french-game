import { useState } from 'react'
import { parseArticle } from '../../exercises/newspaper'
import type { SeriesDocument } from '../../types/Series'
import Tabs from '../Tabs/Tabs'
import './GazetteFile.css'

/** Un dossier de la gazette : trois articles sur le même sujet, un par page de journal. */
function GazetteFile({ document }: { document: SeriesDocument }) {
  const [page, setPage] = useState('0')
  const pages = document.paragraphs.map((_, index) => ({ id: String(index), name: `Document ${index + 1}` }))
  const { headline, byline, paragraphs } = parseArticle(document.paragraphs[Number(page)])

  return (
    <article className="gazette-file" aria-label={document.title}>
      <Tabs label="Les documents du dossier" options={pages} selectedId={page} onSelect={setPage} />
      <div key={page} className="gazette-page" role="region" aria-label={`Document ${Number(page) + 1}`} tabIndex={0}>
        <p className="gazette-masthead"><span>La Gazette</span> <span>Dossier{'\u00a0'}: {document.title}</span></p>
        <h3>{headline}</h3>
        <p className="gazette-byline">{byline}</p>
        <div className="gazette-columns">
          {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </div>
    </article>
  )
}

export default GazetteFile
