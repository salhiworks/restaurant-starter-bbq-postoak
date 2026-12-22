# Making Post Oak Smokehouse yours

Most of the site is changed in the restaurant's dashboard, without touching
code. A few things are set once in the files, before the first deploy.

## In the dashboard (no code)

- **Menu, prices, weights and sizes, choices (the cut, sides for a plate,
  sauce on the side, extras), what is sold out, opening and ordering hours,
  closures, delivery areas, payment methods, tax, pausing orders.** The
  website shows them as the dashboard sets them.
- **Allergens** are set per item. An item should list everything its choices can
  bring too (a milk, a dip, an extra, a bread), as "may contain" when it depends
  on the choice. The demo's menu is fictional: enter what your own recipes hold.
- **The pit board:** the category "By the pound" is the board at the top of
  the home page, one row per meat and one column per size (¼ lb, ½ lb, 1 lb,
  a full rack). Give each meat its weights as *sizes* in the Menu section,
  each with its own price; the board, the menu and the item's scale all read
  them from there.
- **Sold out:** when a meat runs out, mark it sold out in the Menu section
  (for the rest of the day, or until you switch it back). The board strikes
  it through with a red SOLD OUT strip and nobody can order it; mark a single
  size sold out (the full rack, say) and only that size is struck. The count
  above the board follows by itself. There is no stock level to keep: the
  website shows exactly what you mark, and nothing more.
- **Every other category** (plates, sandwiches, sides, sweets, drinks)
  follows the board as a menu section, in the dashboard's order.
- **Menu pictures:** add a photograph of your own to an item in the Menu
  section and it gets a square tile on butcher paper; an item without one is
  a plain ruled line, which looks intended: no empty frames.
- **The Website page** (fields declared in `src/content/schema.ts`):
  - *Name and colour:* the restaurant's name, its neighbourhood line, and the
    colour of the buttons and the SOLD OUT strip (four choices, each checked
    against white text).
  - *The pit board:* the headline, the welcome text, the line under the board
    about running out, and the photograph beside it (upright 4:5).
  - *Note over the menu:* a tag and one line for news (a special, a day you
    close early); switch it off when there is nothing to say.
  - *The pit page:* heading, introduction, the steps of the cook, the smoker
    picture (also on the home page) and the picture at the block.
  - *The visit page:* heading, text, parking, and the yard.
  - *Footer:* links (email, social) and the small print (allergens).

  Save a draft, look at it in the preview beside the fields, then publish.
  Earlier versions stay in History.

## In the files, once, before the first deploy

- **`index.html`:** the title, the description, the link-preview (Open Graph)
  tags and the `Restaurant` structured data. Search engines and link previews
  read this file as it is, before any published words arrive, so write your
  own name, street, city, phone and email here (the words should match what
  you publish on the Website page).
- **The board's category:** `src/content/site.ts` names the category the pit
  board reads (`By the pound`). If you rename that category in the
  dashboard, rename it here too (until you do, the board shows your first
  category).
- **The board, the page and the paper:** `--smoke`, `--ash` and `--kraft` at
  the top of `src/styles.css`. The board, header and footer are smoke; every
  page stands on ash; the order is typed on kraft.
- **The link preview:** `public/photos/share.jpg` (1200 × 630) is a file,
  not a field.
- **The AI illustrations:** every food, pit and yard picture in this starter
  is an AI illustration made for the demo. Replace them with photographs of
  your own food and place before you open (`PHOTOS.md` lists each one, where
  it appears and its terms). Until the last one is replaced, the footer of
  your live site carries one small line saying the food pictures were made
  with AI.
- **The favicon:** `public/favicon.svg` is a small pit board on smoke.

## The look

- **Colours and type** are CSS variables at the top of `src/styles.css`. The
  action colour (buttons, the scale's chosen weight, SOLD OUT) comes from the
  dashboard; the rest is set there. Meat names, headings and weights are
  Holtwood One SC (wood type, as on a pit board); every price, weight label,
  time and the order ticket are Courier Prime (a typewriter face); everything
  read at length is Overpass. All three are self-hosted from Fontsource.
- **Kraft is paper, nothing else:** the order ticket, the checkout summary,
  tracking and the ground under the food. It is never a page background.
- **Keep it usable:** text contrast of at least 4.5:1, touch targets of at
  least 44 × 44 px, a visible focus ring, no sideways scrolling from 320 px
  up, and no motion when the visitor asks for reduced motion.
- **The dashboard's colour** is the `accent` and `accentText` props in
  `src/site/Admin.tsx`. The dashboard itself stays as the engine makes it.

## The demo restaurant

`src/demo/fixture.json` is the demo's menu, settings, hours and delivery
areas: a snapshot of what the engine returns, made by
`npm run snapshot-fixture` from a local engine database. Keep it fictional:
no real people, phone numbers or addresses (555-0100 to 555-0199 numbers and
`.example` domains are reserved for fiction; `npm test` checks this).

## Do not change

- The demo and preview notices in the footer and above "Place order", the
  "Demo order" labels and the "Demo dashboard" line (translate them if you
  need to; do not remove them).
- The mode logic in `src/lib/engine.ts`.
- The hidden spam-trap field in checkout.
- The tracking link format (`/track#t=…`).
- A field id in `src/content/schema.ts` that has been published: add new
  fields instead (and raise the schema's `version`).
