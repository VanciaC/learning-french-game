import { useMicrophone } from '../../hooks/useMicrophone'
import type { SeriesExercise } from '../../types/Series'
import './SpeakAloud.css'

function getInstruction({ sentence }: SeriesExercise): string {
  return sentence.includes('___')
    ? 'Dis la phrase complète à voix haute, puis réécoute-toi.'
    : 'Redis la bonne réponse avec tes mots, comme devant le jury, puis réécoute-toi.'
}

/** À l'estrade, on répète à voix haute. Personne ne note : on s'écoute, et on recommence. */
function SpeakAloud({ exercise }: { exercise: SeriesExercise }) {
  const { status, url, start, stop } = useMicrophone()
  const isRecording = status === 'recording'

  return (
    <section className="speak-aloud">
      <h4>À toi de le dire !</h4>
      <p>{getInstruction(exercise)}</p>
      <button type="button" className={isRecording ? 'speak-button speak-recording' : 'speak-button'} onClick={isRecording ? stop : start}>
        {isRecording && 'Arrêter'}
        {!isRecording && (url ? 'Recommencer' : 'M’enregistrer')}
      </button>
      {url && <audio controls src={url} aria-label="Ton enregistrement" />}
      {url && <p>As-tu articulé ? Fait une pause au bon endroit ? Évité les « euh » ? Garde la meilleure prise.</p>}
      {status === 'refused' && (
        <p role="alert">Je n’entends rien : ton navigateur n’a pas accès au micro. Tu peux l’autoriser à côté de l’adresse de la page, ou répéter sans enregistrer.</p>
      )}
      <small>Ta voix reste sur ton appareil et s’efface à la question suivante.</small>
    </section>
  )
}

export default SpeakAloud
