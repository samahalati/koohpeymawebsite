# Summit Trail (سامیت تریل)

A Persian, right-to-left shop for hiking gear: Django 5.2 + DRF in `backend`, Nuxt 4 / Vue in `frontend`.
`README.md` has the set-up, the folder map, the admin panel guide and what is left before real sales.

## Decisions already made

- Talk to the owner in Persian, in plain words.
- **Real photos only.** No rendered or invented pictures of products or mountains. The mountains need not be Damavand.
- The journey on the home page plays scenes of the shop's own film while you scroll (`HomeJourney.vue`, `utils/journey.ts`, files in `public/journey`), one product per scene. It used to be a 3D scene made from photos; the owner preferred the film.
- The layout follows the "کوهپیما" reference; the palette is glacier teal with a coral accent, all in `frontend/app/assets/css/tokens.css`.
- The circles at the top of the home page are stories that open like Instagram's.
- **It must not look machine-made.** No decorative gradients, sparkles, glass, pills, arrows on buttons, cards inside cards, three equal columns of points, or a lift on every card. One photo or one product leads a section, small corners (6 to 12 pixels), and at most nine sections on the home page.
- Two icon sets, both in `utils/icons.ts` and shown by `UiIcon`: thin Phosphor lines for actions, solid Game Icons shapes for the gear and its categories. Do not draw icons by hand and do not add an icon package. The owner disliked angular ones.
- No arrow buttons around rows of products and no "drag me" hints. A row scrolls by finger, mouse, wheel, keys and its thin bar.
- In the header the account, basket and search stand on the right, the logo and the menu on the left. The account leads staff to `/panel` and everyone else to `/account`.
- Both dashboards are blocks, never ruled lists: today's work and sales first, every order and product with its photo. The panel's menu stands on the right, never on top. A form is saved from its pinned heading; nothing floats over the page and nothing says "all saved". Colour means something there: coral is what waits for the staff.
- Design skills in `.claude/skills`: `ui-ux-pro-max`, `hallmark`, `design-taste-frontend`, `impeccable`, `no-slop-ui`. Judge their output: some propose glass effects and fonts without Persian. The owner's words win.
- Copy is short and concrete, without clichés such as "a day in the mountains". No invented reviews, numbers or promises.
- The payment gateway is a sandbox. Products, prices and shipping costs are samples.

## How the code is arranged

- Pages never call the API directly. The shop goes through `ShopGateway` (`frontend/app/services`), the panel through `PanelGateway` (`frontend/app/panel`). Each has an HTTP and a demo version: change both, and both must behave alike.
- `NUXT_PUBLIC_DEMO=true` builds a static site without a server; its changes are lost on reload.
- A product may have colours and sizes (`ProductOption`). The basket, the order and the panel carry the choice; the server and the demo both refuse a line without one (`_is_offered`, `utils/options.ts`). A 3D file with colours lists them in the same order as the options.
- Product photos and turn-around photos are prepared in the browser before upload (`frontend/app/panel/photos.ts`).
- `ProductGallery.vue` must keep the whole product, its buttons and the small photos on one screen. `three/fit.ts` places the camera so that a turning model never leaves the frame.

## Before every push

```bash
cd backend  && pytest && ruff check . && ruff format --check . && python manage.py makemigrations --check --dry-run
cd frontend && npm test && npm run typecheck && npm run lint
```

Look at changed pages in a browser too, at about 1366×650 and 390×700.
