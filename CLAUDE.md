# Summit Trail (سامیت تریل)

A Persian, right-to-left shop for hiking gear: Django 5.2 + DRF in `backend`, Nuxt 4 / Vue in `frontend`.
`README.md` has the set-up, the folder map, the admin panel guide and what is left before real sales.

## Decisions already made

- Talk to the owner in Persian, in plain words.
- **Real photos only.** No rendered or invented pictures of products or mountains; a picture taken of a 3D model counts as rendered. A model may stand beside the photos only when it is the same product. The mountains need not be Damavand.
- The top of the home page is fixed by the owner: the stories, the hiker in front of a 3D peak that turns when dragged (`HomeHero`, `three/PeakScene`), then a day's walk in 3D that moves with the scroll (`HomeJourney`, `three/JourneyScene`, `three/journey.ts`, built from real photos by `tools/photo-to-3d`). It is the look of the shop's first version, chosen by the owner over a flat block and over film clips; do not restyle it. The hiker stands on the high part of a ground in two steps (`UiStepped`), at every width, and the foot of the peak and the hiker's legs melt into it; hard cuts there were turned down. What stays out of it: arrow buttons, a "3D mountain" button, a "drag to turn" hint and stock phrases. Everything below it is approved as it is.
- **One arrangement at every width.** A phone and a narrow window show what the desktop shows, side by side in the same places; only sizes change, evenly, so nothing jumps while a window is resized. Do not add a width breakpoint. Distances and pictures use `--u`, letters and buttons `--f` (both are 1px from 1366 up), with a floor through `max()` or `clamp()` so text stays readable. Rows of cards use `.tiles` (`--most`, `--least`). The two exceptions are kept on purpose: the page names stand on a second line in the header below 800px, and `StoryViewer` fills a phone.
- The layout follows the "کوهپیما" reference; the palette is glacier teal with a coral accent, all in `frontend/app/assets/css/tokens.css`.
- In the walk (`HomeJourney`) the words stand straight on the picture, with the large clock and the thin step marks. An even veil and a shadow around the letters keep them readable, not a gradient. The owner tried a solid card there and turned it down.
- **Sizes come from `tokens.css` only:** six sizes of type (14, 16, 18, 22, title and hero on a desktop, a little smaller on a phone), one height for what can be pressed (`--control`), three corners. The panel overrides `--control` and `--size-m` to be denser. Do not write a new size of type in a component.
- Signing out is one step away: at the top of the account page, and in the panel both beside the page and in its menu. All of them use `useSignOut`.
- The logo is the owner's own picture, `public/brand/logo.webp` ("Camping Store"), shown by `BrandLogo`. Do not recolour or redraw it; on a dark ground it stands on white.
- The circles at the top of the home page are stories that open like Instagram's. A story not watched yet has a flat ring, which goes away for good after its last photo; the photo keeps its size.
- **It must not look machine-made.** No gradients or fades (colours are flat; the one exception is the foot of the scene in the hero), no lines under words, links or menu items, no sparkles, glass, arrows on buttons, cards inside cards, three equal columns of points, or a lift on every card. One photo or one product leads a section, small corners on pictures and blocks (6 to 12 pixels), and at most nine sections on the home page.
- Two icon sets, both in `utils/icons.ts` and shown by `UiIcon`: thin Phosphor lines for actions, solid Game Icons shapes for the gear and its categories. Do not draw icons by hand and do not add an icon package. The owner disliked angular ones.
- Menus share one look: `.nav-link` for an item (the current page has a tinted ground and `aria-current`), `.link` for a text link, both in `assets/css/controls.css`, and `UiMenu` for the panel's side menu. Buttons are there too: `UiButton` is `main` (teal, one in a block), `soft` (second) or `white` (on a coloured ground); all are round, flat and without a frame. The owner turned down square buttons and every pressed state that shrinks, floods with colour or ripples: a press only deepens the colour. The focus frame is `var(--frame)` and shows for the keyboard only (`plugins/pointer.client.ts`). Put `:hover` rules inside `@media (hover: hover)`.
- No arrow buttons around rows of products and no "drag me" hints. A row scrolls by finger, mouse, wheel, keys and its thin bar.
- In the header the account, basket and search stand on the right, the logo and the menu on the left, on a phone too. The shop has no menu button; only the panel has one.
- The footer is a dark card with round corners and a dip in its top edge for the logo, copied from the owner's reference: links, three best sellers, the map, licence marks, contact, newsletter and a text about the shop. The map (`scenes/map.webp`) is drawn from real elevation data of the mountains north of Tehran. Phone, email, map link, social pages and licence marks come from `runtimeConfig.public.shop`; what is empty is not shown, and the preview marks its samples. Never invent them.
- One sign-in page for everyone. The server alone says who runs the shop (`User.runs_shop`: staff or superuser): they land on `/panel`, everyone else on `/account`. Never offer a choice of customer or manager, not even in the preview, and never tell a customer that a panel exists: `/panel` is "not found" for them.
- Both dashboards are blocks, never ruled lists: today's work and sales first, every order and product with its photo. The panel's menu is a drawer that slides in from the right, opened by a button in the far right corner; no fixed sidebar (it looked like WordPress) and no menu on top. That button shows a grid, and the parts of the menu fold (`UiMenuGroup`). A form is saved from its pinned heading; nothing floats over the page and nothing says "all saved". Colour means something there: coral is what waits for the staff.
- Design skills in `.claude/skills`: `ui-ux-pro-max`, `hallmark`, `design-taste-frontend`, `impeccable`, `no-slop-ui`. Judge their output: some propose glass effects and fonts without Persian. The owner's words win.
- **Everything a visitor reads has Persian letters and digits.** Show codes and phones with `formatDigits`. `plugins/persian-input.client.ts` changes what is typed in any field, except passwords and `dir="ltr"`; on the server `PersianModelSerializer` stores free text the same way and `CodeField` keeps codes Latin.
- Nothing changes its size while scrolling: no `dvh` in the page's flow (a phone's bar would resize it).
- Copy is short and concrete, without clichés such as "a day in the mountains". No invented reviews, numbers or promises.
- The payment gateway is a sandbox. Products, prices and shipping costs are samples.

## How the code is arranged

- Pages never call the API directly. The shop goes through `ShopGateway` (`frontend/app/services`), the panel through `PanelGateway` (`frontend/app/panel`). Each has an HTTP and a demo version: change both, and both must behave alike.
- `NUXT_PUBLIC_DEMO=true` builds a static site without a server; its changes are lost on reload.
- A product may have colours and sizes (`ProductOption`). The basket, the order and the panel carry the choice; the server and the demo both refuse a line without one (`_is_offered`, `utils/options.ts`). A 3D file with colours lists them in the same order as the options.
- `CACHE_URL` (Redis) is shared by all processes: the limits on signing in and the catalogue's answers. A public, same-for-everyone view may be marked `@remembered` (`apps/common/caching.py`); never one that depends on who asks. Saving a catalogue model forgets the answers by signal; after an `update()` or `bulk_create()` on its own call `forget_catalogue()`.
- Product photos and turn-around photos are prepared in the browser before upload (`frontend/app/panel/photos.ts`).
- `ProductGallery.vue` must keep the whole product, its buttons and the small photos on one screen of a usual laptop; its height follows the width only. `three/fit.ts` places the camera so that a turning model never leaves the frame.

## Before every push

```bash
cd backend  && pytest && ruff check . && ruff format --check . && python manage.py makemigrations --check --dry-run
cd frontend && npm test && npm run typecheck && npm run lint
```

Look at changed pages in a browser too, at about 1366×650 and 390×700.
