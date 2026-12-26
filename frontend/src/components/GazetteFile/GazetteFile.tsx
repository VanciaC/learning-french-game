import { useState } from 'react'
import { parseArticle } from '../../exercises/newspaper'
import type { SeriesDocument } from '../../types/Series'
import PagedText from '../PagedText/PagedText'
import Tabs from '../Tabs/Tabs'
import './GazetteFile.css'

/** Un dossier de la gazette : trois articles sur le même sujet, un par page de journal. */
function GazetteFile({ document }: { document: SeriesDocument }) {
  const [selectedId, setSelectedId] = useState('0')
  const articles = document.paragraphs.map((text, index) => ({ id: String(index), name: `Document ${index + 1}`, ...parseArticle(text) }))

  return (
    <article className="gazette-file" aria-label={document.title}>
      <Tabs label="Les documents du dossier" options={articles} selectedId={selectedId} onSelect={setSelectedId} />
      {/* Les trois restent ouverts : en revenant à l'un d'eux, on retrouve sa page. */}
      {articles.map(({ id, name, headline, byline, paragraphs }) => (
        <div key={id} className="gazette-sheet" hidden={id !== selectedId}>
          <PagedText>
            <article className="gazette-page" aria-label={name} tabIndex={0}>
              <p className="gazette-masthead"><span>La Gazette</span> <span>Dossier{'\u00a0'}: {document.title}</span></p>
              <h3>{headline}</h3>
              <p className="gazette-byline">{byline}</p>
              <div className="gazette-columns">
                {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
            </article>
          </PagedText>
        </div>
      ))}
    </article>
  )
}

export default GazetteFile
