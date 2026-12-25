import type { PlaceId } from '../village/places'

export const LESSONS_PATH = '/bibliotheque/lecons'

export type LessonSection = {
  title: string
  points: string[]
}

export type LessonSource = {
  label: string
  url: string
}

export type Lesson = {
  id: string
  title: string
  /** L'épreuve ou la compétence que la leçon prépare. */
  skill: string
  introduction: string
  sections: LessonSection[]
  /** L'erreur qui coûte le plus de points. */
  trap: string
  /** Où s'entraîner tout de suite. */
  placeId: PlaceId
  sources: LessonSource[]
}

const FORMAT: LessonSource = {
  label: 'Descriptif des épreuves, Sorbonne Université',
  url: 'https://q-lettres.dsi.sorbonne-universite.fr/sites/default/files/media/2021-02/descriptif_DALF_C1.pdf',
}

const HANDBOOK: LessonSource = {
  label: 'Manuel du candidat au DALF C1, France Éducation international',
  url: 'https://www.francepodcasts.com/wp-content/uploads/2023/07/manuel-candidat-dalf-c1.pdf',
}

const SAMPLES: LessonSource = {
  label: 'Exemples de sujets officiels, France Éducation international',
  url: 'https://www.france-education-international.fr/diplome/dalf/exemples-sujets?langue=fr',
}

const CONNECTORS: LessonSource = {
  label: 'Les relations logiques, Université de Lille',
  url: 'https://e-fle.univ-lille.fr/methodo/co/methodo_ecrit_intro_web/res/connecteurs.pdf',
}

const CONCESSION: LessonSource = {
  label: 'Les marqueurs de concession, manuel « Résumer, synthétiser, argumenter »',
  url: 'https://ecampusontario.pressbooks.pub/resumersynthetiserargumenter/chapter/marqueurs-de-concession-dopposition-et-de-restriction/',
}

const ORAL_GRID: LessonSource = {
  label: 'Grille d’évaluation de la production orale, centre DELF-DALF Suisse',
  url: 'https://www.delfdalf.ch/fileadmin/user_upload/Unterlagen/Exemples_examens/C1/C1_Grille_PO.pdf',
}

/** Les leçons du rayon, dans l'ordre où il vaut mieux les lire. */
export const LESSONS: Lesson[] = [
  {
    id: 'examen',
    title: 'L’examen en un coup d’œil',
    skill: 'Les quatre épreuves',
    introduction: 'Avant de s’entraîner, il faut savoir à quoi. Le DALF C1 a quatre épreuves, et chacune compte autant que les autres : 25 points.',
    sections: [
      {
        title: 'Ce qui t’attend',
        points: [
          'Compréhension de l’oral, 40 minutes environ : un long document de 8 minutes, écouté deux fois, puis de courts extraits de radio, écoutés une seule fois.',
          'Compréhension des écrits, 50 minutes : un texte d’idées de 1 500 à 2 000 mots.',
          'Production écrite, 2 h 30 : une synthèse de plusieurs documents, environ 1 000 mots à lire, puis un essai argumenté.',
          'Production orale, 30 minutes après une heure de préparation : un exposé, puis une discussion avec le jury.',
        ],
      },
      {
        title: 'Pour réussir',
        points: [
          'Il faut 50 points sur 100 au total.',
          'Il faut aussi au moins 5 points sur 25 à chaque épreuve. En dessous, la note est éliminatoire, même avec un très bon total.',
        ],
      },
    ],
    trap: 'Ne travailler que ce que l’on aime. Une épreuve ratée peut tout faire perdre : partage ton temps entre les quatre.',
    placeId: 'academy',
    sources: [FORMAT, HANDBOOK, SAMPLES],
  },
  {
    id: 'ecouter',
    title: 'Écouter et prendre des notes',
    skill: 'Compréhension de l’oral',
    introduction: 'On n’a pas besoin de tout comprendre. On a besoin de savoir ce que l’on cherche, et de le noter vite.',
    sections: [
      {
        title: 'Avant l’écoute',
        points: [
          'Lis les questions en premier. Elles suivent en général l’ordre du document, et elles annoncent déjà son sujet.',
          'Souligne le mot important de chaque question : pourquoi, combien, selon qui, à quelle condition.',
        ],
      },
      {
        title: 'Pendant l’écoute',
        points: [
          'Pour le long document, la première écoute donne le thème, qui parle et ce que chacun défend. La seconde sert aux détails et aux chiffres.',
          'Note des mots, jamais des phrases. Invente tes signes : une flèche pour « entraîne », un plus, un moins, un point d’interrogation.',
          'Tends l’oreille après « mais », « en fait » et « autrement dit » : l’idée importante arrive souvent juste derrière.',
          'Un mot inconnu ? Laisse-le passer. La phrase suivante l’explique souvent.',
        ],
      },
    ],
    trap: 'Rester bloqué sur un mot pendant que la suite défile. Un détail perdu coûte une question, trois phrases perdues en coûtent plusieurs.',
    placeId: 'radio',
    sources: [HANDBOOK, FORMAT],
  },
  {
    id: 'lire',
    title: 'Lire un long texte d’idées',
    skill: 'Compréhension des écrits',
    introduction: 'Cinquante minutes pour un texte de 1 500 à 2 000 mots et ses questions : on a le temps de lire une fois en entier, puis de revenir chercher.',
    sections: [
      {
        title: 'La méthode',
        points: [
          'Lis d’abord les questions, puis le texte en entier, sans t’arrêter aux mots difficiles.',
          'À côté de chaque paragraphe, écris trois mots qui le résument. Tu retrouveras vite l’endroit utile.',
          'Repère qui parle. L’auteur cite souvent des idées qu’il ne partage pas.',
          'Cherche les mots qui jugent : « heureusement », « prétendre », « à peine ». Ils montrent le ton.',
        ],
      },
      {
        title: 'Répondre',
        points: [
          'Pour justifier un vrai ou faux, recopie la phrase du texte qui le prouve.',
          'Pour une question « avec vos propres mots », garde l’idée et change les mots. Les mots-clés, eux, peuvent rester.',
        ],
      },
    ],
    trap: 'Répondre avec ce que l’on sait du sujet. La bonne réponse est dans le texte, même quand on n’est pas d’accord avec lui.',
    placeId: 'library',
    sources: [HANDBOOK, FORMAT],
  },
  {
    id: 'synthese',
    title: 'Réussir la synthèse',
    skill: 'Production écrite, première partie',
    introduction: 'Une synthèse est un nouveau texte, de 200 à 240 mots, qui présente ce que disent les documents ensemble. Pas l’un après l’autre.',
    sections: [
      {
        title: 'Construire',
        points: [
          'Trouve la question commune à tous les documents. Elle devient ton introduction.',
          'Fais un tableau au brouillon : une colonne par document, une ligne par idée. Les lignes où plusieurs colonnes sont pleines donnent ton plan.',
          'Regroupe les idées en deux ou trois parties, et relie-les : « de même », « à l’inverse », « au-delà de ».',
        ],
      },
      {
        title: 'Rédiger',
        points: [
          'Reste neutre : pas d’avis personnel, pas d’information venue d’ailleurs.',
          'Reformule. Seuls les mots-clés du sujet peuvent être repris.',
          'Quelqu’un qui n’a pas lu les documents doit tout comprendre.',
          'Garde dix minutes pour relire, puis écris le nombre de mots en bas de la copie.',
        ],
      },
    ],
    trap: 'Résumer le premier document, puis le deuxième, puis le troisième. C’est l’erreur la plus fréquente : on attend des idées croisées.',
    placeId: 'gazette',
    sources: [HANDBOOK, FORMAT],
  },
  {
    id: 'essai',
    title: 'Construire un essai',
    skill: 'Production écrite, seconde partie',
    introduction: 'Après la synthèse, tu as enfin le droit de donner ton avis. Au moins 250 mots pour défendre une position, avec des arguments et des exemples.',
    sections: [
      {
        title: 'Le plan',
        points: [
          'Transforme le sujet en question. Une bonne question oppose deux choses qui comptent : liberté et sécurité, prix et qualité.',
          'Un plan simple fonctionne bien : ce qui est vrai, ce qui pose problème, ce que tu proposes.',
          'Un paragraphe contient une idée, une explication et un exemple précis.',
        ],
      },
      {
        title: 'La nuance',
        points: [
          'Accorde un point à ceux qui pensent autrement, puis réponds : « Certes, … mais … ». Ta position en sort plus solide.',
          'La conclusion répond à la question du début. Elle n’apporte pas de nouvel argument.',
          'Le brouillon n’est pas corrigé : écris-y ton plan, pas ton texte entier.',
        ],
      },
    ],
    trap: 'Finir par « chacun pense ce qu’il veut ». Nuancer, c’est choisir en posant ses conditions, pas refuser de choisir.',
    placeId: 'mill',
    sources: [HANDBOOK, CONCESSION],
  },
  {
    id: 'relier',
    title: 'Relier ses idées',
    skill: 'À l’écrit comme à l’oral',
    introduction: 'Deux phrases côte à côte laissent le lecteur deviner. Un connecteur lui dit comment passer de l’une à l’autre.',
    sections: [
      {
        title: 'Choisir selon le lien',
        points: [
          'Cause : car, puisque, en raison de. « Grâce à » est positif, « à cause de » plutôt négatif.',
          'Conséquence : donc, par conséquent, c’est pourquoi, si bien que.',
          'Opposition : mais, en revanche, alors que. Concession : certes, pourtant, malgré, bien que.',
          'But : pour, afin de, afin que. Condition : si, à condition que, pourvu que.',
        ],
      },
      {
        title: 'Attention au verbe',
        points: [
          'Subjonctif après bien que, quoique, afin que, pour que, à condition que, avant que.',
          'Indicatif après parce que, puisque, même si, alors que, après que.',
          'Un nom après malgré, en raison de, grâce à. On n’écrit pas « malgré que » dans un texte soigné.',
        ],
      },
    ],
    trap: 'En mettre partout. Un connecteur par phrase fatigue le lecteur, et un connecteur faux est pire que pas de connecteur du tout.',
    placeId: 'bridge',
    sources: [
      CONNECTORS,
      CONCESSION,
      { label: 'Pallier, rubrique « Dire, ne pas dire », Académie française', url: 'https://www.academie-francaise.fr/pallier' },
    ],
  },
  {
    id: 'expose',
    title: 'L’exposé et le débat',
    skill: 'Production orale',
    introduction: 'Une heure pour préparer, huit à dix minutes pour présenter, puis quinze à vingt minutes de discussion avec deux examinateurs.',
    sections: [
      {
        title: 'Préparer',
        points: [
          'Tu choisis entre deux sujets. Prends celui sur lequel tu as des exemples, pas forcément celui que tu préfères.',
          'Écris des mots-clés, jamais des phrases entières : on ne lit pas un exposé.',
          'Un dictionnaire monolingue peut être fourni par le centre. Le tien reste dans ton sac.',
        ],
      },
      {
        title: 'Parler',
        points: [
          'Présente le thème, pose ta question, annonce ton plan, puis défends ton point de vue.',
          'Regarde les examinateurs. Une courte pause vaut mieux que trois « euh ».',
          'Tu n’as pas compris une question ? Demander de reformuler est permis.',
          'Le jury te contredit pour te faire parler. Reste calme, accorde un point, réponds.',
        ],
      },
      {
        title: 'Ce qui est noté',
        points: ['Cinq critères sur 5 points : l’exposé, l’entretien, le vocabulaire, la grammaire et la prononciation.'],
      },
    ],
    trap: 'Répondre « oui » ou « non » au jury. Chaque réponse courte est une occasion perdue de montrer ton français.',
    placeId: 'stage',
    sources: [HANDBOOK, ORAL_GRID],
  },
]
