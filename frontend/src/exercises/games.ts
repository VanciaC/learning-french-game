import { ACADEMY } from './academy'
import { BRIDGE } from './bridge'
import { CAFE } from './cafe'
import type { ExerciseGame } from './ExerciseGame'
import { FIELD } from './field'
import { GAZETTE } from './gazette'
import { LIBRARY } from './library'
import { MARKET } from './market'
import { MILL } from './mill'
import { RADIO } from './radio'
import { STAGE } from './stage'

/** Les lieux où l'on fait des exercices. Un nouveau lieu s'ajoute ici, et sa route existe. */
export const GAMES: ExerciseGame[] = [BRIDGE, MARKET, CAFE, LIBRARY, GAZETTE, MILL, STAGE, RADIO, FIELD, ACADEMY]
