export interface NotchShape { width: number, height: number, radius: number, slant: number, depth: number, mouth: number }

/**
 * Outline of a wide panel whose top edge sinks towards the middle and then drops into a notch,
 * where a title can sit. `mouth` is the width of the notch at its floor.
 */
export function notchPath({ width: w, height: h, radius: r, slant, depth, mouth }: NotchShape) {
  const middle = w / 2, ramp = Math.min(depth * 1.5, (w - mouth) / 2 - r - 4), left = middle - mouth / 2 - ramp, right = w - left
  const half = ramp * 0.5, floor = slant + depth
  return [
    `M0 ${r}`, `Q0 0 ${r} 0`, `L${left} ${slant}`,
    `C${left + half} ${slant + 1} ${left + half} ${floor} ${middle - mouth / 2} ${floor}`,
    `L${middle + mouth / 2} ${floor}`,
    `C${right - half} ${floor} ${right - half} ${slant + 1} ${right} ${slant}`,
    `L${w - r} 0`, `Q${w} 0 ${w} ${r}`, `L${w} ${h - r}`, `Q${w} ${h} ${w - r} ${h}`, `L${r} ${h}`, `Q0 ${h} 0 ${h - r}Z`,
  ].join('')
}

export interface StepShape { width: number, height: number, radius: number, stepX: number, stepY: number }

/** Outline of a panel that is tall on the left and one step lower on the right, with every corner rounded. */
export function stepPath({ width: w, height: h, radius: r, stepX, stepY }: StepShape) {
  return [
    `M0 ${r}`, `Q0 0 ${r} 0`, `L${stepX - r} 0`, `Q${stepX} 0 ${stepX} ${r}`,
    `L${stepX} ${stepY - r}`, `Q${stepX} ${stepY} ${stepX + r} ${stepY}`,
    `L${w - r} ${stepY}`, `Q${w} ${stepY} ${w} ${stepY + r}`,
    `L${w} ${h - r}`, `Q${w} ${h} ${w - r} ${h}`, `L${r} ${h}`, `Q0 ${h} 0 ${h - r}Z`,
  ].join('')
}
