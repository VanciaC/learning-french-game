type DictionaryLinksProps = {
  title: string
  /** La définition affichée vient du Wiktionnaire : sa licence demande de le dire. */
  isFound: boolean
}

function DictionaryLinks({ title, isFound }: DictionaryLinksProps) {
  const isOneWord = !title.includes(' ')

  return (
    <p className="word-links">
      {isFound && <>Définitions du <a href={`https://fr.wiktionary.org/wiki/${encodeURIComponent(title)}`} target="_blank" rel="noreferrer">Wiktionnaire</a> (CC BY-SA 4.0). </>}
      {isOneWord && <a href={`https://www.cnrtl.fr/definition/${encodeURIComponent(title)}`} target="_blank" rel="noreferrer">Voir aussi le CNRTL</a>}
    </p>
  )
}

export default DictionaryLinks
