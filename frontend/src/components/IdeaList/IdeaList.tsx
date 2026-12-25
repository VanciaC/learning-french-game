import type { Idea } from '../../types/Series'
import './IdeaList.css'

/** La grille du correcteur : les idées attendues, et celles que la réponse contient. */
function IdeaList({ ideas, needed }: { ideas: Idea[]; needed: number }) {
  return (
    <div className="idea-list">
      <p>{ideas.length > needed ? `Il fallait ${needed} de ces idées :` : 'Il fallait dire :'}</p>
      <ul>
        {ideas.map(({ label, found }) => (
          <li key={label} className={found ? 'idea-found' : undefined}>
            <span role="img" aria-label={found ? 'trouvée' : 'absente'}>{found ? '✓' : '·'}</span> {label}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default IdeaList
