import type { PlaceId } from '../village/places'

export type Chapter = {
  placeId: PlaceId
  name: string
  /** « S'entraîner au pont ». */
  where: string
  /** Le tissu de ses pièces, et le ruban de son titre. */
  color: string
  darkColor: string
  /** Le nom de chaque thème, par son code dans l'API. */
  themes: Record<string, string>
}

const CONNECTORS: Chapter = {
  placeId: 'bridge',
  name: 'Connecteurs',
  where: 'au pont',
  color: '#c8566a',
  darkColor: '#7c2f3f',
  themes: {
    cause: 'Cause',
    concession: 'Concession',
    consequence: 'Conséquence',
    opposition: 'Opposition',
    condition: 'Condition',
    addition: 'Addition',
    time: 'Temps',
    goal: 'But',
  },
}

const WORDS: Chapter = {
  placeId: 'market',
  name: 'Vocabulaire',
  where: 'au marché',
  color: '#d9a441',
  darkColor: '#8a5f1c',
  themes: {
    debate: 'Débat',
    work: 'Travail',
    environment: 'Environ\u00adnement',
    digital: 'Numérique',
    society: 'Société',
    education: 'Éducation',
    health: 'Santé',
    economy: 'Économie',
    culture: 'Culture',
    everyday: 'Vie de tous les jours',
    essay: 'Mots de l’essai',
  },
}

const EXPRESSIONS: Chapter = {
  placeId: 'cafe',
  name: 'Expressions',
  where: 'au café',
  color: '#b0643c',
  darkColor: '#6e3a1f',
  themes: {
    gaps: 'En contexte',
    character: 'Caractère',
    speech: 'Parole',
    difficulty: 'Difficulté',
    feelings: 'Sentiments',
    time_money: 'Temps, argent',
    success: 'Réussite',
    relations: 'Relations',
    culture: 'Culture',
  },
}

const READING: Chapter = {
  placeId: 'library',
  name: 'Lecture',
  where: 'à la bibliothèque',
  color: '#4c6c9c',
  darkColor: '#2c4266',
  themes: {
    main_idea: 'Idée principale',
    detail: 'Détail',
    implicit: 'Implicite',
    vocabulary: 'Vocabulaire',
    structure: 'Structure',
    tone: 'Ton',
  },
}

const LISTENING: Chapter = {
  placeId: 'radio',
  name: 'Écoute',
  where: 'à la radio',
  color: '#43686a',
  darkColor: '#24403f',
  themes: {
    topic: 'Sujet',
    detail: 'Détail',
    reason: 'Raisons',
    opinion: 'Opinions',
    hint: 'Sous-entendus',
    phrase: 'Formules',
    tone: 'Ton',
  },
}

const SYNTHESIS: Chapter = {
  placeId: 'gazette',
  name: 'Synthèse',
  where: 'à la gazette',
  color: '#6d5a94',
  darkColor: '#41345e',
  themes: {
    issue: 'Probléma\u00adtique',
    claim: 'Thèse',
    agreement: 'Accords',
    difference: 'Différences',
    stance: 'Point de vue',
    evidence: 'Preuves',
    selection: 'Sélection',
    rewording: 'Reformu\u00adlation',
    merging: 'Fusion',
    opening: 'Introduction',
    linking: 'Liaisons',
    plan: 'Plan',
  },
}

const ESSAY: Chapter = {
  placeId: 'mill',
  name: 'Essai',
  where: 'au moulin',
  color: '#6b8f4a',
  darkColor: '#3e5a28',
  themes: {
    role: 'Rôle des phrases',
    flaw: 'Failles',
    question: 'Probléma\u00adtique',
    plan: 'Plan',
    argument: 'Argument',
    example: 'Exemple',
    concession: 'Concession',
    conclusion: 'Conclusion',
  },
}

const SPEAKING: Chapter = {
  placeId: 'stage',
  name: 'Oral',
  where: 'à l’estrade',
  color: '#a2452f',
  darkColor: '#5f2417',
  themes: {
    opening: 'Ouverture',
    reply: 'Réponse',
    link: 'Enchaî\u00adnement',
    nuance: 'Nuance',
    error: 'Fautes à éviter',
    oral: 'Registre',
  },
}

export const CHAPTER_GROUPS: { name: string; chapters: Chapter[] }[] = [
  { name: 'La langue', chapters: [CONNECTORS, WORDS, EXPRESSIONS] },
  { name: 'Comprendre', chapters: [READING, LISTENING] },
  { name: 'S’exprimer', chapters: [SYNTHESIS, ESSAY, SPEAKING] },
]

export const FIRST_CHAPTER = CONNECTORS

export function getThemeName({ themes }: Chapter, code: string): string {
  return themes[code] ?? code
}
