// jsdom ne sait pas faire défiler un élément.
Element.prototype.scrollTo = () => {}

// Ni ouvrir une fenêtre.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true
}

// Ni dessiner.
HTMLCanvasElement.prototype.getContext = () => null
HTMLCanvasElement.prototype.toDataURL = () => 'data:,'

// Ni savoir si la joueuse préfère un écran sans animation : on répond oui, et les textes s'affichent d'un coup.
window.matchMedia = () => ({ matches: true }) as MediaQueryList

// Ni mesurer une boîte.
window.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
