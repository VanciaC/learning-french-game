import { INK, shade } from '../../minigames/pixels'
import { getPlace, listCoupons, type Coupon } from '../../workshop/shelf'
import type { Material } from '../../types/Material'
import './ShelfStock.css'

type Pixels = { x: number; y: number; width: number; height: number; tone: number }

/** tone éclaircit (plus de 0) ou assombrit (moins de 0) la couleur du coupon. */
const FOLDED: Pixels[] = [
  { x: 1, y: 1, width: 13, height: 9, tone: 0 },
  { x: 1, y: 1, width: 11, height: 1, tone: 0.45 },
  { x: 3, y: 7, width: 9, height: 1, tone: -0.3 },
]

/** Un dessin par tissu : plié, à carreaux, en pelote, ou brillant. */
const FABRICS: Record<string, Pixels[]> = {
  cotton: FOLDED,
  linen: [
    { x: 1, y: 1, width: 13, height: 9, tone: 0 },
    ...[2, 5, 8].map((y) => ({ x: 1, y, width: 13, height: 1, tone: 0.35 })),
    ...[3, 7, 11].map((x) => ({ x, y: 1, width: 1, height: 9, tone: -0.25 })),
  ],
  merino: [
    { x: 5, y: 1, width: 5, height: 9, tone: 0 },
    { x: 3, y: 2, width: 9, height: 7, tone: 0 },
    { x: 2, y: 4, width: 11, height: 3, tone: 0 },
    { x: 5, y: 2, width: 3, height: 1, tone: 0.5 },
    { x: 8, y: 3, width: 3, height: 1, tone: 0.5 },
    { x: 4, y: 5, width: 3, height: 1, tone: -0.3 },
    { x: 7, y: 6, width: 3, height: 1, tone: -0.3 },
  ],
  silk: [
    { x: 1, y: 1, width: 13, height: 9, tone: 0 },
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((step) => ({ x: 9 - step, y: 1 + step, width: 2, height: 1, tone: 0.65 })),
    { x: 11, y: 3, width: 2, height: 6, tone: -0.25 },
  ],
}

function CouponPixels({ fabric, color }: Coupon) {
  const isBall = fabric === 'merino'

  return (
    <>
      {isBall ? (
        <path d="M4 0h7v1h2v2h1v5h-1v2h-2v1h-7v-1h-2v-2h-1v-5h1v-2h2z" fill={INK} />
      ) : (
        <rect width="15" height="11" fill={INK} />
      )}
      {(FABRICS[fabric] ?? FOLDED).map(({ tone, ...area }, index) => (
        <rect key={index} {...area} fill={tone === 0 ? color.hex : shade(color.hex, tone)} />
      ))}
    </>
  )
}

/** Ce qu'on voit sur l'étagère : le dessin a la même taille que shelf-empty.png. */
function ShelfStock({ materials }: { materials: Material[] }) {
  return (
    <svg className="shelf-stock" viewBox="0 0 101 112" shapeRendering="crispEdges" aria-hidden="true">
      {listCoupons(materials).map((coupon, index) => {
        const { x, y } = getPlace(index)

        return (
          <g key={index} transform={`translate(${x} ${y})`}>
            <CouponPixels {...coupon} />
          </g>
        )
      })}
    </svg>
  )
}

export default ShelfStock
