import { Fragment } from 'react'
import type { Publication, SeriesDocument } from '../../types/Series'
import PagedText from '../PagedText/PagedText'
import './DocumentPage.css'

/** Un paragraphe qui commence ainsi est un intertitre. */
const HEADING = '## '

/** Le texte sur lequel portent les questions. Il reste visible du début à la fin de la série. */
function DocumentPage({ document }: { document: SeriesDocument }) {
  const { title, genre, paragraphs, publication } = document

  return (
    <PagedText key={title}>
      <article className="document-page">
        <p className="document-genre">{genre}</p>
        <h3>{title}</h3>
        {publication && <DocumentCredit publication={publication} />}
        {paragraphs.map((paragraph, index) => (
          <Fragment key={index}>
            {paragraph.startsWith(HEADING) ? <h4>{paragraph.slice(HEADING.length)}</h4> : <p>{paragraph}</p>}
          </Fragment>
        ))}
      </article>
    </PagedText>
  )
}

/** Ce que l'éditeur demande en échange de son article. */
function DocumentCredit({ publication }: { publication: Publication }) {
  const { author, license, source, counter } = publication

  return (
    <p className="document-credit">
      Par {author}. Article republié à partir de{' '}
      <a href="https://theconversation.com/fr" target="_blank" rel="noreferrer">The Conversation</a>, sous licence {license}. Lire{' '}
      <a href={source} target="_blank" rel="noreferrer">l’article original</a>.
      {counter && <img src={counter} alt="" width={1} height={1} referrerPolicy="no-referrer-when-downgrade" />}
    </p>
  )
}

export default DocumentPage
