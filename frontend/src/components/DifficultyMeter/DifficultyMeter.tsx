import { getLevel, MAX_LEVEL } from '../../minigames/difficulty'
import type { Item } from '../../types/Item'
import type { Garment } from '../../types/Sewing'
import './DifficultyMeter.css'

type DifficultyMeterProps = {
  garment: Garment
  tool: Item | undefined
}

/** Dix cases : les pleines sont la difficulté du moment, les vertes ce que l'outil enlève. */
function DifficultyMeter({ garment, tool }: DifficultyMeterProps) {
  const hasTool = tool?.owned ?? false
  const without = getLevel({ garment, hasTool: false })
  const withTool = getLevel({ garment, hasTool: true })
  const current = hasTool ? withTool : without

  return (
    <div className="difficulty-meter">
      <p>Difficulté : {current} / {MAX_LEVEL}</p>
      <div className="difficulty-cells" aria-hidden="true">
        {Array.from({ length: MAX_LEVEL }, (_, index) => {
          const state = index < current ? 'is-full' : index < without ? 'is-saved' : ''

          return <span key={index} className={state} />
        })}
      </div>
      {tool && (
        <p className="difficulty-tool">
          {hasTool ? `Sans ton outil (${tool.name}) : ${without}` : `Avec l’outil (${tool.name}) : ${withTool}`} / {MAX_LEVEL}
        </p>
      )}
    </div>
  )
}

export default DifficultyMeter
