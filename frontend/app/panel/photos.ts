import { centreSquare, clearPaper, contentOf, isTransparent, paperOf, placeOnSquare, union, type Box, type Pixels } from '~/utils/pixels'
import { ShopError } from '~/services/gateway'

/** A photo ready to upload. `isCutout` says whether the background is gone. */
export interface ReadyPhoto { file: File, isCutout: boolean }

const LONGEST = { photo: 1400, spin: 900 }, CARD = { photo: 1000, spin: 720 }
export const SPIN = { fewest: 12, most: 72 }

/**
 * Turn whatever the camera produced into a picture that sits well next to the others: a plain light
 * background is removed and the product is centred on a square at the shop's common size. A photo with a
 * real scene behind the product is only cropped square.
 */
export async function preparePhoto(file: File, keepBackground = false): Promise<ReadyPhoto> {
  const pixels = await read(file, LONGEST.photo), isCutout = !keepBackground && clear(pixels)
  return { file: await write(pixels, isCutout ? contentOf(pixels) : null, CARD.photo, file.name), isCutout }
}

/** The same for the photos of one full turn, all placed alike so the product does not jump while turning. */
export async function prepareSpin(files: File[], onProgress: (done: number) => void): Promise<File[]> {
  if (files.length < SPIN.fewest || files.length > SPIN.most)
    throw new ShopError(`بین ${formatNumber(SPIN.fewest)} تا ${formatNumber(SPIN.most)} عکس لازم است؛ ${formatNumber(files.length)} عکس انتخاب شده.`)
  const ordered = files.toSorted((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }))
  const frames: { pixels: Pixels, box: Box | null }[] = []
  for (const file of ordered) {
    const pixels = await read(file, LONGEST.spin)
    if (frames[0] && (pixels.width !== frames[0].pixels.width || pixels.height !== frames[0].pixels.height))
      throw new ShopError(`اندازهٔ «${file.name}» با عکس اول یکی نیست. همه را با یک دوربین و یک جهت بگیر.`)
    frames.push({ pixels, box: clear(pixels) ? contentOf(pixels) : null })
    onProgress(frames.length / files.length / 2)
  }
  // one photo with a background that could not be cleared would flash, so then every frame keeps its own
  const boxes = frames.flatMap(({ box }) => box ?? []), shared = boxes.length === frames.length ? union(boxes) : null
  const ready: File[] = []
  for (const [i, { pixels }] of frames.entries()) {
    ready.push(await write(pixels, shared, CARD.spin, `spin-${String(i).padStart(2, '0')}`))
    onProgress(0.5 + ready.length / files.length / 2)
  }
  return ready
}

function clear(pixels: Pixels) {
  if (isTransparent(pixels)) return true
  const paper = paperOf(pixels)
  if (paper) clearPaper(pixels, paper)
  return !!paper
}

async function read(file: File, longest: number): Promise<ImageData> {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new ShopError(`«${file.name}» باز نشد. عکس را با قالب JPG، PNG یا WebP بفرست.`)
  })
  const scale = Math.min(1, longest / Math.max(bitmap.width, bitmap.height))
  const { canvas, brush } = sheet(Math.round(bitmap.width * scale), Math.round(bitmap.height * scale))
  brush.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return brush.getImageData(0, 0, canvas.width, canvas.height)
}

async function write(pixels: Pixels, content: Box | null, side: number, name: string) {
  const source = sheet(pixels.width, pixels.height), from = content ?? centreSquare(pixels)
  source.brush.putImageData(pixels as ImageData, 0, 0)
  const card = sheet(side, side), to = content ? placeOnSquare(content, side) : { x: 0, y: 0, width: side, height: side }
  card.brush.drawImage(source.canvas, from.x, from.y, from.width, from.height, to.x, to.y, to.width, to.height)
  // browsers that cannot write WebP answer with PNG; the server turns that into WebP
  const blob = await new Promise<Blob | null>(resolve => card.canvas.toBlob(resolve, 'image/webp', 0.86))
  if (!blob) throw new ShopError('مرورگر نتوانست عکس را آماده کند.')
  const ending = blob.type === 'image/webp' ? 'webp' : 'png'
  return new File([blob], `${name.replace(/\.[^.]+$/, '')}.${ending}`, { type: blob.type })
}

function sheet(width: number, height: number) {
  const canvas = document.createElement('canvas')
  Object.assign(canvas, { width, height })
  const brush = canvas.getContext('2d', { willReadFrequently: true })!
  brush.imageSmoothingQuality = 'high'
  return { canvas, brush }
}
