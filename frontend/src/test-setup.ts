// jsdom ne sait pas faire défiler un élément.
Element.prototype.scrollTo = () => {}