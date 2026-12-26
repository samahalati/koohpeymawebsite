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
