import type { Host } from '../../exercises/ExerciseGame'
import './HostSpeech.css'

type HostSpeechProps = {
  host: Host
  text: string
}

function HostSpeech({ host, text }: HostSpeechProps) {
  return (
    <figure className="host-speech">
      <img src={host.portrait} alt="" width={64} height={64} />
      <figcaption>
        <strong>{host.name}</strong>
        {host.job}
      </figcaption>
      <blockquote>{text}</blockquote>
    </figure>
  )
}

export default HostSpeech
