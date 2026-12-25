// jsdom ne sait pas faire défiler un élément.
Element.prototype.scrollTo = () => {}

// Ni ouvrir une bulle (attribut popover).
HTMLElement.prototype.showPopover = () => {}

// Ni savoir si la joueuse préfère un écran sans animation : on répond oui, et les textes s'affichent d'un coup.
window.matchMedia = () => ({ matches: true }) as MediaQueryList
