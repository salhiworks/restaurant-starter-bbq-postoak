# Post Oak Smokehouse — "Pit board"

Design plan for the starter (Batch 01, row 6). Written before the build and
kept as the reference for later changes.

## Subject, audience, the page's one job

Post Oak is a fictional Central Texas smokehouse on Cedar Yard Street in East
Austin: briskets, ribs and sausage smoked over post oak in an offset pit
overnight, sliced at the counter and sold by weight on butcher paper, with
pickles, onion and white bread. When a meat runs out, it is gone for the day.
Its customers are neighbours who want to know one thing before they drive
over (is there still brisket?), offices ordering a tray for lunch, and
weekend crowds ordering ahead so they skip the line. The site's one job: say
what is still on the pit right now, honestly, and get it weighed out and
ordered by the pound in under a minute.

## Signature: the pit board

Texas smokehouses keep a board behind the counter with the day's meats and
their price by the pound, and they slide a SOLD OUT strip across a meat the
minute it is gone. That board, live from the engine, opens the site.

- **Home:** the page opens on the pit board, a full-width smoke-black band.
  The day (from the engine's ordering status) and whether orders are taken
  sit above the restaurant's headline. Under it, one wide row per meat in the
  engine's "By the pound" category, read in the dashboard's order: the name
  in wide wood type, its weights and prices in typewriter figures as columns
  (¼ lb · ½ lb · 1 lb, the engine's sizes), and a row that runs out shows it.
  An item the engine marks sold out gets the oxblood SOLD OUT strip over its
  prices and its name is struck through; a single weight that is gone is
  struck through on its own. Nothing is counted, estimated or invented: the
  board shows the engine's `available` flags and nothing else. Every row is a
  button that opens the meat's sheet. The photograph (sliced brisket on
  butcher paper, from above) stands beside the board on a wide screen and
  above it on a phone.
- **Item sheet:** the weights are a **scale**: one wide bar of stops, each
  stop the weight in wood type and its price in typewriter under it, the
  chosen stop filled in oxblood, a gone weight struck through. Everything else
  (the cut, sausage links, what comes with it) is plain chips.
- **The order: the butcher-paper ticket.** The order column (wide screens) and
  the drawer are a strip of kraft paper with the order typed on it: weight,
  meat, choices, price, a ruled total. The same ticket is the order page.
- **Tracking:** the ticket again, with each step of the order typed on it as
  the kitchen moves it along (time beside it); the current step carries the
  oxblood tag.

Wood type only ever names meat, weights and the board's headline. Typewriter
only ever carries figures and the ticket. Everything else is plain type.

**The risk.** The hero is typographic and black: no hero photograph bleeding
off the page, no gradient, no overlay. The board's rows are the largest type
on the page and they are the menu, so the first screen is information a
customer acts on, not a mood picture.

## Palette

| Name | Hex | Use |
|---|---|---|
| Smoke | `#17130F` | the pit board, the footer, text (warm black, never pure black) |
| Ash | `#EBEAE6` | the page: post-oak ash, a cool grey white (not cream) |
| Kraft | `#D9BE94` | butcher paper: the ticket, photo tiles (sampled from the photographs) |
| Kraft pale | `#EEE1CB` | the ticket's ruled lines, item-sheet ground behind the photograph |
| Oxblood | `#7B1E1A` | what a customer presses (owner's action colour; white on it 10:1) and the SOLD OUT strip |
| Smoke 2 | `#4A443E` | secondary text (7.9:1 on ash, 5.3:1 on kraft; `#55504A` was 4.1:1 on kraft and failed) |
| Ash on smoke | `#EBEAE6` / `#A39C92` | board text and the board's secondary text (≥ 6.8:1 on smoke) |

No terracotta, no cream page, no acid accent: oxblood is deep and appears
only on actions and on SOLD OUT, so "gone" and "order" are the only two
things in colour.

## Type

- **Display: Holtwood One SC** (OFL): a wide wood-type slab in capitals,
  drawn from nineteenth-century poster type. Meat names on the board, the
  scale's weights, the headline, the wordmark, section heads. Never body
  text, never longer than a line.
- **Utility: Courier Prime** 400/700 (OFL): a clean typewriter. Every price,
  weight column, time, order code and the whole ticket. Tabular by nature.
- **Body: Overpass** (variable, OFL): a sans drawn from the US highway
  alphabet, read at length: descriptions, forms, the story.

Distinct from the batch: Lumbre's fat italic sign-painter (Shrikhand + a
script) on pink, Big Hen's swelling Anybody on pink butcher paper, Lowtide's
Bricolage and cobalt marker, Assembly's condensed Big Shoulders on mustard.
No brush, no painted texture, no fake wood grain, no distressing: the wood
type is clean, set crisp on a flat black ground.

## Layout

```
 [POST OAK SMOKEHOUSE · East Austin]   Menu  The pit  Visit  Track   [Order now]
 ███████████████████████████ PIT BOARD (smoke) █████████████████████████████
 █ TODAY'S PIT · TUESDAY, DEC 8   ● Taking orders · until 8 PM            █
 █ BY THE POUND, TILL IT'S GONE.                     ┌──────────────┐     █
 █ ───────────────────────────────────────────        │ sliced       │     █
 █ BRISKET         ¼ LB $9   ½ LB $17.50  1 LB $34    │ brisket on   │     █
 █ PORK RIBS       ½ LB $14  1 LB $27     RACK ̶$̶6̶2̶   │ butcher paper│     █
 █ ̶B̶E̶E̶F̶ ̶R̶I̶B̶       [ SOLD OUT ]                      │ (4:5)        │     █
 █ TURKEY …  SAUSAGE …  PULLED PORK …                  └──────────────┘     █
 █ [Order by the pound]   When it's gone, it's gone.                         █
 ████████████████████████████████████████████████████████████████████████████
  note strip (typewriter)
  MENU (ash)                                   │ ┌ butcher-paper ticket ┐
  tabs: By the pound · Plates · Sandwiches …   │ │ ½ LB BRISKET  $17.50 │
  photo cards from above on kraft              │ │ ...       TOTAL      │
                                               │ └──────────────────────┘
  THE PIT band: smoker photo + overnight cook (smoke)
  VISIT strip: address, phone, picnic tables photo
```

Phones: the board rows stack (name, then the weights on one typewriter
line); the ticket becomes the "View order" bar and the drawer.

## Self-critique (against the published four and the batch)

- *First draft put the photograph full-bleed behind the board.* Rejected:
  text over food hurts both, and it is the generic "dark hero image with
  headline" answer. The photograph now sits in its own frame.
- *A painted SOLD OUT stamp, rotated.* Rejected: that is the rustic cliché
  and Lumbre's painted world. The strip is a flat oxblood bar with typewriter
  capitals, like the slide-in strips real boards use.
- *Butcher paper as the page colour.* Rejected: Big Hen already owns butcher
  paper as a ground, and tan pages drift towards the cream default. Paper is
  only where paper is in a smokehouse: under the meat and on the ticket.
- *Board vs. Lumbre's wall menu.* Lumbre paints every category on white
  boards on a pink wall. Here only the meats are on the board, the board is
  a status (what is left), set in black with wood type and typewriter, and
  the rest of the menu is ordinary cards on ash.
