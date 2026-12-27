import type { GEAR } from '~/utils/icons'

/** The shapes a category can have, with the names the panel calls them by. */
export const GEAR_NAMES: Partial<Record<keyof typeof GEAR, string>> = {
  packs: 'کوله', tents: 'چادر', footwear: 'بوت', clothing: 'کاپشن', climbing: 'طناب', sleep: 'کیسه‌خواب', light: 'فانوس',
  water: 'قمقمه', furniture: 'صندلی', transport: 'گاری', cooking: 'ظرف پخت‌وپز', campfire: 'آتش', knife: 'چاقوی جیبی', aid: 'کمک‌های اولیه',
  map: 'نقشه', compass: 'قطب‌نما', gps: 'جی‌پی‌اس', binoculars: 'دوربین', gloves: 'دستکش', hat: 'کلاه', helmet: 'کلاه ایمنی',
  carabiner: 'کارابین', sunglasses: 'عینک', ski: 'کفش اسکی',
}
