type Point = readonly [x: number, y: number, z: number]

/** From morning to evening on the mountain, one real photograph per stop. The camera goes from `from` to `to`, looking at `aim`. */
export interface Stop {
  id: 'lake' | 'trail' | 'snow' | 'summit' | 'camp'
  place: string
  time: string
  title: string
  text: string
  /** Slug of the product the text is about. */
  product: string
  mist: string
  from: Point
  to: Point
  aim: Point
  /** Where the subject stands on a tall screen, as a share of the photo's width from its centre. */
  tallAim?: number
}

export const STOPS: Stop[] = [
  { id: 'lake', place: 'کنار دریاچه', time: '۰۶:۳۰', title: 'کنار آب، قبل از آفتاب', text: 'هوا نزدیک صفر است. کاپشن تنت باشد و کلاه در جیب کناری کوله.', product: 'shell', mist: '#dfe9f4', from: [0.18, 0.06, 0.1], to: [-0.22, 0.02, -1.05], aim: [-0.2, -0.75, -9], tallAim: -0.14 },
  { id: 'trail', place: 'پاکوب', time: '۰۹:۰۰', title: 'پاکوب سنگی', text: 'از اینجا شیب بیشتر می‌شود. بند بوت را موقع بالا رفتن شل‌تر و موقع پایین آمدن سفت‌تر ببند.', product: 'boot', mist: '#efe9e6', from: [0.3, 0.12, 0.15], to: [-0.12, -0.06, -0.95], aim: [0.1, -0.1, -6], tallAim: -0.04 },
  { id: 'snow', place: 'شیب برفی', time: '۱۱:۴۵', title: 'شروع برف', text: 'پایت را جای پای نفر جلو بگذار و هر نیم ساعت آب بخور، حتی اگر تشنه نیستی.', product: 'bottle', mist: '#e8f1fb', from: [-0.34, 0.1, 0.1], to: [0.2, -0.04, -1.0], aim: [-0.1, -0.1, -6], tallAim: -0.08 },
  { id: 'summit', place: 'بالای ابرها', time: '۱۷:۵۰', title: 'بالای ابر', text: 'آفتاب دارد پایین می‌رود. لایهٔ گرم را بپوش و چراغ را دم دست بگذار.', product: 'torch', mist: '#cfd6ee', from: [0.3, 0.02, 0.1], to: [-0.15, 0.02, -0.62], aim: [0.1, -0.62, -7], tallAim: 0.02 },
  { id: 'camp', place: 'کمپ', time: '۱۸:۴۰', title: 'جای خواب', text: 'چادر را روی زمین صاف و دور از آب بزن. زیرانداز زیر کیسه‌خواب، سرمای زمین را می‌گیرد.', product: 'tent', mist: '#f3d9c0', from: [-0.26, 0.06, 0.1], to: [0.16, 0.02, -0.62], aim: [-0.2, -0.45, -7], tallAim: 0.09 },
]
