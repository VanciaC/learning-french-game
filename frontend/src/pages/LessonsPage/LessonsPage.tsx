import { useState } from 'react'
import { Link } from 'react-router'
import DeskLayout from '../../components/DeskLayout/DeskLayout'
import LibraryShelves from '../../components/LibraryShelves/LibraryShelves'
import PagedText from '../../components/PagedText/PagedText'
import RoomLayout from '../../components/RoomLayout/RoomLayout'
import { LESSONS } from '../../lessons/lessons'
import type { Lesson } from '../../lessons/lessons'
import { useDay } from '../../hooks/useDay'
import { useMusic } from '../../sound/SoundContext'
import { getPlace } from '../../village/places'
import './LessonsPage.css'

/** Le rayon des leçons, dans la bibliothèque. On y lit la méthode, puis on va s'exercer dans le bon lieu. */
function LessonsPage() {
  const [opened, setOpened] = useState<Lesson | null>(null)
  /** Reprendre le même livre doit aussi le rouvrir. */
  const [openings, setOpenings] = useState(0)

  const { day } = useDay()
  const isNight = day?.isNight ?? false
  useMusic(isNight ? 'night' : 'library')

  const desk = (
    <DeskLayout wall={<LibraryShelves exercises={[]} />} hint="Choisis un livre, et je l’ouvre sur ton bureau.">
      {opened && <LessonSheet key={opened.id} lesson={opened} />}
    </DeskLayout>
  )

  function open(lesson: Lesson) {
    setOpened(lesson)
    setOpenings(openings + 1)
  }

  return (
    <RoomLayout
      title="Le rayon des leçons"
      placeId="library"
      isNight={isNight}
      room={desk}
      reading={opened && { id: String(openings), name: 'La leçon', panelName: 'Les livres' }}
    >
      <p>Une leçon par épreuve, courte et sans détour. Prends un livre, lis-le, puis va t’exercer.</p>
      <ul className="lesson-list">
        {LESSONS.map((lesson) => (
          <li key={lesson.id}>
            <button type="button" className="lesson-book" aria-pressed={lesson === opened} onClick={() => open(lesson)}>
              {lesson.title}
              <small>{lesson.skill}</small>
            </button>
          </li>
        ))}
      </ul>
      <Link to={getPlace('library').path ?? '/'} className="lesson-link">Revenir aux textes</Link>
    </RoomLayout>
  )
}

function LessonSheet({ lesson }: { lesson: Lesson }) {
  const { title, skill, introduction, sections, trap, placeId, sources } = lesson
  const place = getPlace(placeId)

  return (
    <PagedText>
      <article className="lesson-sheet">
        <p className="lesson-skill">{skill}</p>
        <h3>{title}</h3>
        <p>{introduction}</p>

        {sections.map((section) => (
          <section key={section.title}>
            <h4>{section.title}</h4>
            <ul>
              {section.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
          </section>
        ))}

        <p className="lesson-trap">
          <strong>Le piège</strong> {trap}
        </p>

        <h4>Pour vérifier et aller plus loin</h4>
        <ul className="lesson-sources">
          {sources.map(({ label, url }) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noreferrer">{label} ↗</a>
            </li>
          ))}
        </ul>

        <Link to={place.path ?? '/'} className="main-button lesson-practice">S’exercer : {place.name}</Link>
      </article>
    </PagedText>
  )
}

export default LessonsPage
