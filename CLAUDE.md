# Summit Trail (سامیت تریل)

A Persian, right-to-left shop for hiking gear: Django 5.2 + DRF in `backend`, Nuxt 4 / Vue in `frontend`.
`README.md` has the set-up, the folder map, the admin panel guide and what is left before real sales.

## Decisions already made

- Talk to the owner in Persian, in plain words.
- **Real photos only.** No rendered or invented pictures of products or mountains. The mountains need not be Damavand.
- The home page tells a story in 3D while you scroll, built from real photos (`frontend/app/three`, `tools/photo-to-3d`). It must feel like a 3D site, not like a video.
- The layout follows the "کوهپیما" reference; the palette is glacier teal with a coral accent, all in `frontend/app/assets/css/tokens.css`.
- The circles at the top of the home page are stories that open like Instagram's.
- **It must not look machine-made.** No decorative gradients, sparkles, glass, pills, arrows on buttons, or a lift on every card. Flat blocks of the palette's colours in uneven sizes, with the photos doing the work.
- The icons are our own: `utils/icons.ts` drawn on a 24 grid with straight edges, shown by `UiIcon`. `ICON_STYLE` switches the whole site between `blaze`, `line` and `solid`. Draw a missing one there; do not add an icon library.
- No arrow buttons around rows of products and no "drag me" hints. A row scrolls by finger, mouse, wheel, keys and its thin bar.
- In the header the account, basket and search stand on the right, the logo and the menu on the left. The account leads staff to `/panel` and everyone else to `/account`.
- Both dashboards are blocks, never ruled lists: today's work and sales first, every order and product with its photo. The panel's corners and control heights are set in `layouts/panel.vue`.
- Use the `ui-ux-pro-max` skill (in `.claude/skills`) for interface work, but judge its output: its automatic design system proposes glass effects and fonts without Persian.
- Copy is short and concrete, without clichés. No invented reviews, numbers or promises.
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
