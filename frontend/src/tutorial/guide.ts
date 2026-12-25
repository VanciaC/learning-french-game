import lucette from '../assets/hosts/lucette.png'
import lucetteNight from '../assets/hosts/lucette-night.png'
import type { Host } from '../exercises/ExerciseGame'

/** L'habitante qui accueille les nouvelles têtes. La nuit, la sonnette la tire du lit. */
export const GUIDE: Host = { name: 'Lucette', job: 'mercière', portrait: lucette, nightPortrait: lucetteNight }
