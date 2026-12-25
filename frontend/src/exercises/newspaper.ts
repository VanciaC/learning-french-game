export type Article = {
  headline: string
  /** Le genre et la signature : « Tribune, par Malik Serrano ». */
  byline: string
  paragraphs: string[]
}

/** Dans un dossier, un article tient dans un seul texte : le titre, la signature, puis un paragraphe par ligne. */
export function parseArticle(text: string): Article {
  const [headline, byline, ...paragraphs] = text.split('\n')

  return { headline, byline, paragraphs }
}
