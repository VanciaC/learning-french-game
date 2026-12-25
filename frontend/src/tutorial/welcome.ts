/** Une réplique de Lucette, et ce qu'on lui répond pour passer à la suivante. */
type Line = { text: string; reply: string }

/** La rencontre, avant de demander le prénom. */
export const WELCOME_LINES: Line[] = [
  {
    text: 'Hé, salut ! Bienvenue au village ! On ne voit pas souvent de nouvelles têtes par ici. Moi, c’est Lucette, je tiens la mercerie.',
    reply: 'Bonjour, Lucette !',
  },
  {
    text: 'Alors, le vieil atelier au bout de la rue, c’est pour toi ? Il dort depuis des années. Ici, c’est simple : tu travailles ton français dans les lieux du village, ça te rapporte des sous, et avec tes sous, tu achètes de quoi coudre.',
    reply: 'Et ça mène où, tout ça ?',
  },
  {
    text: 'Au DALF C1, pardi ! Le pont, la radio, la gazette… chaque endroit prépare un bout de l’examen. Et plus tu progresses, plus on vient acheter ce que tu as cousu.',
    reply: 'Ça me plaît !',
  },
]

export const ASK_NAME = 'Mais je parle, je parle… En fait, c’est quoi, ton prénom ?'
export const ASK_LOOK = 'Enchantée, {name} ! Approche un peu : sans mes lunettes, je ne vois qu’une silhouette. À quoi tu ressembles ?'
export const FAREWELL =
  'Te voilà {arrivée|arrivé} chez toi, {name} ! Tiens, la clé de l’atelier. Pour commencer, touche le pont sur la carte, puis « Entrer ». Et passe me voir quand tu veux !'
