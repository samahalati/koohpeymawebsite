export interface Stop {
  /** The film and its first frame: public/journey/<id>.mp4 and .webp, and the same with -m for a tall screen. */
  id: 'ridge' | 'boots' | 'rock' | 'snow' | 'sunset'
  place: string
  title: string
  text: string
  /** The slug of what is needed there. */
  product: string
}

/** The scenes of the shop's own film, from morning to evening, each with something that is needed there. */
export const STOPS: Stop[] = [
  { id: 'ridge', place: 'یال مه‌گرفته', product: 'shell', title: 'صبح، توی مه', text: 'مه لباس را خیس می‌کند. کاپشن ضدآب را روی کوله بگذار که زود دستت به آن برسد.' },
  { id: 'boots', place: 'مسیر گِلی', product: 'boot', title: 'گل و چالهٔ آب', text: 'بند بوت را موقع بالا رفتن شل‌تر و موقع پایین آمدن سفت‌تر ببند.' },
  { id: 'rock', place: 'دامنه', product: 'pack', title: 'با کولهٔ سنگین', text: 'اول کمربند کوله را ببند، بعد بند شانه را. وزن باید روی لگن بیفتد.' },
  { id: 'snow', place: 'قلهٔ برفی', product: 'bottle', title: 'روی برف', text: 'هر نیم ساعت آب بخور، حتی اگر تشنه نیستی.' },
  { id: 'sunset', place: 'غروب', product: 'torch', title: 'پیش از تاریکی', text: 'چراغ را پیش از غروب از ته کوله دربیاور و لایهٔ گرم را بپوش.' },
]
