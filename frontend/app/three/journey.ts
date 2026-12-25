type Point = readonly [x: number, y: number, z: number]

/** One day in the mountains, one real photograph per stop. The camera goes from `from` to `to`, looking at `aim`. */
export interface Stop {
  id: 'lake' | 'trail' | 'snow' | 'summit' | 'camp'
  place: string
  time: string
  title: string
  text: string
  mist: string
  from: Point
  to: Point
  aim: Point
  /** Where the subject stands on a tall screen, as a share of the photo's width from its centre. */
  tallAim?: number
}

export const STOPS: Stop[] = [
  { id: 'lake', place: 'کنار دریاچه', time: '۰۶:۳۰', title: 'صبح از کنار آب', text: 'هوا سرد و آب بی‌موج است. قله آن طرف دریاچه پیداست و راه از همین‌جا شروع می‌شود.', mist: '#dfe9f4', from: [0.18, 0.06, 0.1], to: [-0.22, 0.02, -1.05], aim: [-0.2, -0.75, -9], tallAim: -0.14 },
  { id: 'trail', place: 'پاکوب', time: '۰۹:۰۰', title: 'همه پشت سر هم', text: 'شیب که زیاد می‌شود حرف‌ها کم می‌شود. فقط صدای قدم روی سنگ می‌آید.', mist: '#efe9e6', from: [0.3, 0.12, 0.15], to: [-0.12, -0.06, -0.95], aim: [0.1, -0.1, -6], tallAim: -0.04 },
  { id: 'snow', place: 'شیب برفی', time: '۱۱:۴۵', title: 'هر قدم، دو نفس', text: 'از خط برف به بعد، جای پای نفر جلو را دنبال می‌کنی.', mist: '#e8f1fb', from: [-0.34, 0.1, 0.1], to: [0.2, -0.04, -1.0], aim: [-0.1, -0.1, -6], tallAim: -0.08 },
  { id: 'summit', place: 'بالای ابرها', time: '۱۷:۵۰', title: 'بالاتر از ابر', text: 'همه ساکت می‌شوند. تا افق فقط ابر است و نور آخر روز.', mist: '#cfd6ee', from: [0.3, 0.02, 0.1], to: [-0.15, 0.02, -0.62], aim: [0.1, -0.62, -7], tallAim: 0.02 },
  { id: 'camp', place: 'کمپ', time: '۱۸:۴۰', title: 'جای خواب امشب', text: 'چادر برپاست و آفتاب پشت تپه‌ها می‌رود. فردا دوباره راه می‌افتی.', mist: '#f3d9c0', from: [-0.26, 0.06, 0.1], to: [0.16, 0.02, -0.62], aim: [-0.2, -0.45, -7], tallAim: 0.09 },
]
