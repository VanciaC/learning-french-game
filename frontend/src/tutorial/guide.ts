import lucette from '../assets/hosts/lucette.png'
import sleepyLucette from '../assets/hosts/lucette-night.png'
import type { Host } from '../exercises/ExerciseGame'

/** L'habitante qui accueille les nouvelles têtes. */
export const GUIDE: Host = { name: 'Lucette', job: 'mercière', portrait: lucette }

/** La même, tirée du lit par la sonnette de nuit. */
export const SLEEPY_GUIDE: Host = { ...GUIDE, portrait: sleepyLucette }
