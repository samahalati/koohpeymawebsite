/** The arithmetic behind product photos, on plain pixel arrays so it can be tested without a browser. */
export interface Pixels { data: Uint8ClampedArray, width: number, height: number }
export interface Box { x: number, y: number, width: number, height: number }
type Colour = [number, number, number]

/** How far a pixel may be from the paper behind the product and still count as paper. */
const NEAR = 14
/** Paper seen through a handle or between chair legs is cleared once it covers this share of the photo. */
const SMALLEST_HOLE = 0.0004
const OPAQUE = 24

/** The one light, even colour along the photo's edge, or null when there is a real scene behind the product. */
export function paperOf({ data, width, height }: Pixels): Colour | null {
  const edge: number[] = []
  const step = Math.max(1, Math.floor((width + height) / 400))
  for (let x = 0; x < width; x += step) edge.push(x, x + (height - 1) * width)
  for (let y = 0; y < height; y += step) edge.push(y * width, y * width + width - 1)
  const middle = (channel: number) => edge.map(i => data[i * 4 + channel]!).sort((a, b) => a - b)[edge.length >> 1]!
  const paper: Colour = [middle(0), middle(1), middle(2)]
  const even = edge.filter(i => distance(data, i, paper) <= NEAR).length / edge.length
  return Math.min(...paper) >= 200 && even > 0.8 ? paper : null
}

export function isTransparent({ data }: Pixels) {
  for (let i = 3; i < data.length; i += 4) if (data[i]! < OPAQUE) return true
  return false
}

/** Make the paper transparent, in place: everything reached from the edge, and any sizeable hole. */
export function clearPaper(pixels: Pixels, paper: Colour) {
  const { data, width, height } = pixels, count = width * height
  const isPaper = new Uint8Array(count), queue = new Int32Array(count)
  const near = (i: number) => distance(data, i, paper) <= NEAR

  /** Collect the connected paper around one pixel; returns how many pixels are now in the queue. */
  function flood(start: number) {
    let tail = 0
    const add = (i: number) => {
      if (isPaper[i] || !near(i)) return
      isPaper[i] = 1
      queue[tail++] = i
    }
    add(start)
    for (let head = 0; head < tail; head++) {
      const i = queue[head]!, x = i % width
      if (x > 0) add(i - 1)
      if (x < width - 1) add(i + 1)
      if (i >= width) add(i - width)
      if (i < count - width) add(i + width)
    }
    return tail
  }

  for (let i = 0; i < count; i++) {
    if (isPaper[i] || !near(i)) continue
    const x = i % width, onEdge = x === 0 || x === width - 1 || i < width || i >= count - width
    const size = flood(i)
    // a small bright spot is a highlight on the product, not paper; 2 keeps it from being visited again
    if (!onEdge && size < count * SMALLEST_HOLE && !touchesEdge(queue, size, width, height)) for (let q = 0; q < size; q++) isPaper[queue[q]!] = 2
  }

  for (let i = 0; i < count; i++) {
    if (isPaper[i] === 1) {
      data[i * 4 + 3] = 0
      continue
    }
    const x = i % width
    const atRim = (x > 0 && isPaper[i - 1] === 1) || (x < width - 1 && isPaper[i + 1] === 1)
      || isPaper[i - width] === 1 || isPaper[i + width] === 1
    if (!atRim) continue
    // rim pixels are part product, part paper: take the paper's share out of both the colour and the cover
    const cover = Math.min(1, Math.max(0.2, distance(data, i, paper) / 64))
    for (let c = 0; c < 3; c++) data[i * 4 + c] = (data[i * 4 + c]! - paper[c]! * (1 - cover)) / cover
    data[i * 4 + 3] = data[i * 4 + 3]! * cover
  }
}

/** The smallest box around everything that can be seen. */
export function contentOf({ data, width, height }: Pixels): Box {
  let left = width, right = -1, top = height, bottom = -1
  for (let i = 0; i < width * height; i++) {
    if (data[i * 4 + 3]! < OPAQUE) continue
    const x = i % width, y = (i - x) / width
    left = Math.min(left, x)
    right = Math.max(right, x)
    top = Math.min(top, y)
    bottom = y
  }
  return right < 0 ? { x: 0, y: 0, width, height } : { x: left, y: top, width: right - left + 1, height: bottom - top + 1 }
}

export function union(boxes: Box[]): Box {
  const x = Math.min(...boxes.map(box => box.x)), y = Math.min(...boxes.map(box => box.y))
  return {
    x, y,
    width: Math.max(...boxes.map(box => box.x + box.width)) - x,
    height: Math.max(...boxes.map(box => box.y + box.height)) - y,
  }
}

/**
 * Where a product goes on the square card. Every product covers about the same area, so a flat mat and a
 * tall bottle look equally large, and none comes closer to the border than five percent.
 */
export function placeOnSquare({ width, height }: Pick<Box, 'width' | 'height'>, side: number): Box {
  const scale = Math.min(0.72 * side / Math.sqrt(width * height), 0.9 * side / Math.max(width, height))
  const size = { width: width * scale, height: height * scale }
  return { ...size, x: (side - size.width) / 2, y: (side - size.height) / 2 }
}

/** The largest centred square of a photo that keeps its background. */
export function centreSquare({ width, height }: Pick<Box, 'width' | 'height'>): Box {
  const side = Math.min(width, height)
  return { x: (width - side) / 2, y: (height - side) / 2, width: side, height: side }
}

function distance(data: Uint8ClampedArray, i: number, colour: Colour) {
  return Math.max(Math.abs(data[i * 4]! - colour[0]), Math.abs(data[i * 4 + 1]! - colour[1]), Math.abs(data[i * 4 + 2]! - colour[2]))
}

function touchesEdge(queue: Int32Array, size: number, width: number, height: number) {
  for (let q = 0; q < size; q++) {
    const x = queue[q]! % width, y = (queue[q]! - x) / width
    if (x === 0 || y === 0 || x === width - 1 || y === height - 1) return true
  }
  return false
}
