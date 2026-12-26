/** A place on the mountain and the one product to take there. The photo stands on the left; whoever is in it (`cut`) is also cut out and laid over the edge, so they step out of the picture. */
export interface Place {
  id: string
  name: string
  gear: string
  /** Slug of the product. */
  product: string
  alt: string
  /** Without a photo the hiker stands before the 3D peak. */
  photo?: {
    src: string
    cut: string
    /** Width divided by height. */
    aspect: number
    /** Where the cut-out lies in the photo: x, y, width, as shares of the photo. */
    box: readonly [x: number, y: number, width: number]
    /** Width of the photo and its top, as shares of the stage's height, and the share of its width that ends at the panel. */
    width: number
    top: number
    edge: number
  }
}

export const PLACES: Place[] = [
  { id: 'top', name: 'قله', gear: 'کاپشن', product: 'shell', alt: 'کوهنوردی با کاپشن زرد که کلنگش را بالا گرفته', photo: { src: '/scenes/climber.webp', cut: '/scenes/cut-climber.webp', aspect: 0.8, box: [0.51, 0.4264, 0.31], width: 2.12, top: -1.08, edge: 0.71 } },
  { id: 'path', name: 'پاکوب', gear: 'کوله', product: 'pack', alt: 'کوهنوردی با کولهٔ بزرگ و کاپشن' },
  { id: 'snow', name: 'برف', gear: 'بوت', product: 'boot', alt: 'سه کوهنورد روی شیب برفی', photo: { src: '/journey/snow/still.webp', cut: '/scenes/cut-team.webp', aspect: 1.3278, box: [0.2875, 0.3651, 0.4062], width: 2.34, top: -0.42, edge: 0.645 } },
  { id: 'camp', name: 'کمپ', gear: 'چادر', product: 'tent', alt: 'چادر نارنجی روی چمن کنار ساحل', photo: { src: '/scenes/coast_camp.webp', cut: '/scenes/cut-tent.webp', aspect: 1.5, box: [0.524, 0.709, 0.388], width: 2.02, top: -0.34, edge: 0.745 } },
]
