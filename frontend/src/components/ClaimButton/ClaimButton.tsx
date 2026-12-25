import './ClaimButton.css'

type ClaimButtonProps = {
  busy: boolean
  onClaim: () => void
}

/** La grille n'a pas reconnu une idée pourtant écrite : la joueuse a le dernier mot. */
function ClaimButton({ busy, onClaim }: ClaimButtonProps) {
  return (
    <button type="button" className="main-button claim-button" disabled={busy} onClick={onClaim}>
      Si, je l’ai dit avec d’autres mots
    </button>
  )
}

export default ClaimButton
