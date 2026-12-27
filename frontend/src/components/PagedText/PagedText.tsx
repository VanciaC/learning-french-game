import { useEffect, useRef, useState, type ReactNode } from 'react'
import './PagedText.css'

/**
 * Sur téléphone, un long texte se tourne page par page, comme un livre, au lieu de défiler sans fin.
 * Le navigateur coupe lui-même le texte en colonnes aussi larges que l'écran : une colonne, une page.
 * Sur un grand écran, le texte s'affiche normalement.
 */
function PagedText({ children }: { children: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null)
  const columns = useRef<HTMLDivElement>(null)
  /** La page à retrouver quand le texte revient à l'écran. */
  const lastPage = useRef(0)
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(1)

  useEffect(() => {
    const view = viewport.current
    const text = columns.current
    if (!view || !text) return

    function measure() {
      // Largeur nulle : le texte est caché, ou affiché sans pages.
      if (!view || !text || view.clientWidth === 0) return

      const pages = Math.max(1, Math.round(text.scrollWidth / view.clientWidth))
      const shown = Math.min(lastPage.current, pages - 1)
      lastPage.current = shown
      setTotal(pages)
      setPage(shown)
      view.scrollLeft = shown * view.clientWidth
    }

    const resizing = new ResizeObserver(measure)
    resizing.observe(view)
    // Le texte d'une émission arrive après coup : on recompte.
    const changing = new MutationObserver(measure)
    changing.observe(text, { childList: true, subtree: true })

    return () => {
      resizing.disconnect()
      changing.disconnect()
    }
  }, [])

  function handleScroll() {
    const view = viewport.current
    if (!view || view.clientWidth === 0) return

    lastPage.current = Math.round(view.scrollLeft / view.clientWidth)
    setPage(lastPage.current)
  }

  function turnTo(next: number) {
    const view = viewport.current
    view?.scrollTo({ left: next * view.clientWidth, behavior: 'smooth' })
  }

  return (
    <div className="paged-text">
      <div ref={viewport} className="paged-viewport" onScroll={handleScroll}>
        <div ref={columns} className="paged-columns">{children}</div>
        {/* Une colonne n'est pas un élément : ces repères donnent au doigt un endroit où s'arrêter. */}
        {Array.from({ length: total }, (_, index) => (
          <span key={index} className="paged-stop" style={{ left: `${index * 100}%` }} aria-hidden="true" />
        ))}
      </div>
      {total > 1 && (
        <div className="paged-buttons" role="group" aria-label="Tourner les pages">
          <button type="button" aria-label="Page précédente" disabled={page === 0} onClick={() => turnTo(page - 1)}>◄</button>
          <span aria-live="polite">Page {page + 1} sur {total}</span>
          <button type="button" aria-label="Page suivante" disabled={page === total - 1} onClick={() => turnTo(page + 1)}>►</button>
        </div>
      )}
    </div>
  )
}

export default PagedText
