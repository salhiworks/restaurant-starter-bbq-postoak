// What the restaurant owner may change on this website from the dashboard
// (Website page). The starter owns the design; the engine owns the menu,
// prices, weights, what is sold out, hours, delivery areas and ordering.
// Fictional business, en-US.
//
// Field ids are a contract with stored values: add new ids, never reuse or
// rename one (a removed id's value is simply ignored). Bump `version` when
// the schema changes.
import { defineSiteContent } from '@profitstudio/restaurant-engine';

const photo = (path: string, alt: string, w: number, h: number) => ({ $t: 'image' as const, path, alt, w, h });

export const POSTOAK_CONTENT = defineSiteContent({
  starterId: 'bbq-postoak',
  version: 1,
  sections: [
    {
      id: 'brand',
      label: 'Name and colour',
      description: 'How the smokehouse appears in the header, the footer and the browser tab.',
      fields: [
        { id: 'brand.name', kind: 'text', label: 'Restaurant name', help: 'Shown in the header, the footer and the browser tab.', default: 'Post Oak Smokehouse', maxLength: 40, required: true },
        { id: 'brand.place', kind: 'text', label: 'Neighbourhood', help: 'A few words under the name, like a street or a district.', default: 'East Austin, Texas', maxLength: 50 },
        {
          id: 'brand.accent', kind: 'color', label: 'Action colour', help: 'Used for what a customer can press (order buttons, the chosen weight) and for the SOLD OUT strip on the pit board. White text must stay readable on it.',
          default: '#7b1e1a', contrastWith: '#ffffff', minContrast: 4.5,
          options: ['#7b1e1a', '#1f4a33', '#22385e', '#3a2a1e'],
        },
      ],
    },
    {
      id: 'top',
      label: 'The pit board',
      description: 'The home page opens on the pit board: the meats you sell by weight, read live from your menu, with what is sold out marked. These are the words and the picture around it.',
      fields: [
        { id: 'top.headline', kind: 'text', label: 'Headline', default: 'By the pound, till it’s gone.', maxLength: 40, required: true, help: 'Short: it is set large, in wood type capitals.' },
        {
          id: 'top.intro', kind: 'longText', label: 'Welcome text', help: 'One or two sentences under the board: what you smoke and how people get it.', maxLength: 220,
          default: 'Smoked overnight over post oak, sliced when you order and weighed out on butcher paper. Pick it up on Cedar Yard Street, or we bring it to you.',
        },
        {
          id: 'top.gone', kind: 'text', label: 'Sold-out line', help: 'One line at the foot of the board, about what happens when a meat runs out.',
          default: 'When a meat runs out, it comes off the board for the day.', maxLength: 90,
        },
        {
          id: 'top.photo', kind: 'image', label: 'Picture beside the board',
          help: 'Upright (4:5): the meat on butcher paper, best from above.',
          minWidth: 1000, aspectRatio: 4 / 5, altRequired: true, required: true,
          default: photo('photos/hero.jpg', 'From above, on butcher paper: sliced brisket with a black pepper bark, two pork ribs, a cut sausage link, white bread, pickles and onion', 1280, 1600),
        },
      ],
    },
    {
      id: 'notice',
      label: 'Note over the menu',
      description: 'One line for a special, a holiday or news. Switch it off when there is nothing to say.',
      visibility: 'notice.show',
      fields: [
        { id: 'notice.show', kind: 'toggle', label: 'Show the note', help: 'Turn off to hide the note above the menu without losing its words.', default: true },
        { id: 'notice.label', kind: 'text', label: 'Tag', help: 'One or two words in the note’s tag, like “This week” or “New”.', default: 'Back again', maxLength: 16 },
        { id: 'notice.text', kind: 'text', label: 'Message', help: 'One sentence: what is new and when.', default: 'Jalapeño cheddar links are back in the case, ground and stuffed here every morning.', maxLength: 110, required: true },
      ],
    },
    {
      id: 'pit',
      label: 'The “The pit” page',
      description: 'The story page, also previewed on the home page: how the meat is cooked, in the order it happens.',
      fields: [
        { id: 'pit.title', kind: 'text', label: 'Heading', default: 'Fourteen hours on post oak.', maxLength: 44, required: true },
        {
          id: 'pit.intro', kind: 'longText', label: 'Introduction', help: 'Two or three sentences above the steps: what makes your barbecue yours.', maxLength: 360,
          default: 'One offset pit, one kind of wood, salt and pepper. The fire is lit before midnight and somebody tends it until the doors open.',
        },
        {
          id: 'pit.steps', kind: 'list', label: 'Steps', help: 'In the order they happen. Up to six.', itemLabel: 'Step', min: 1, max: 6,
          fields: [
            { id: 'title', kind: 'text', label: 'Title', default: '', maxLength: 36, required: true },
            { id: 'text', kind: 'longText', label: 'Text', default: '', maxLength: 220 },
          ],
          default: [
            { title: 'The wood', text: 'Post oak from the Hill Country, split and stacked a season before it burns. It gives a clean, steady smoke.' },
            { title: 'The rub', text: 'Coarse black pepper and kosher salt, nothing else. The bark comes from the smoke, not the jar.' },
            { title: 'The night', text: 'Briskets go on late in the evening and cook at a low, even heat while the pit keeper feeds the fire a split at a time.' },
            { title: 'The wrap', text: 'Once the bark is set, each brisket is wrapped in butcher paper so it keeps its juice without going soft.' },
            { title: 'The rest', text: 'Off the pit and into a warm box for a few hours, so the fat settles and the slices hold together.' },
            { title: 'The block', text: 'Sliced at the counter when you order, weighed and wrapped. When the last one is cut, it is gone for the day.' },
          ],
        },
        {
          id: 'pit.smoker', kind: 'image', label: 'The pit', help: 'Wide (3:2): the smoker at work. Also shown on the home page.', minWidth: 1200, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/smoker.jpg', 'A long black offset smoker under a metal shed before sunrise, its firebox glowing and a stack of split oak beside it', 2000, 1333),
        },
        {
          id: 'pit.cut', kind: 'image', label: 'Picture', help: 'Upright (4:5), at the end of the page: a brisket on the block, or the counter.', minWidth: 900, aspectRatio: 4 / 5, altRequired: true,
          default: photo('photos/block.jpg', 'A whole smoked brisket on a dark steel block, one end sliced to show the pink smoke ring, a slicing knife beside it', 1200, 1500),
        },
      ],
    },
    {
      id: 'visit',
      label: 'The visit page',
      description: 'Hours, the address and delivery areas come from your restaurant settings. These are the words and the picture around them.',
      fields: [
        { id: 'visit.title', kind: 'text', label: 'Heading', default: 'Picnic tables under the oak.', maxLength: 44, required: true },
        {
          id: 'visit.body', kind: 'longText', label: 'Text', help: 'A few sentences about the place. Leave an empty line between paragraphs.', maxLength: 500,
          default: 'Order at the counter or online. Pickup orders wait on the rack by the screen door, wrapped in butcher paper with your name on the ticket.\n\nThe yard has long tables, shade and a water cooler. Bring friends.',
        },
        { id: 'visit.parking', kind: 'text', label: 'Getting here', help: 'Parking, transit or the nearest landmark.', default: 'Gravel lot behind the building. Bike rack by the gate.', maxLength: 120 },
        {
          id: 'visit.image', kind: 'image', label: 'The place', help: 'Wide (3:2): the yard, the counter or the front door.', minWidth: 1200, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/yard.jpg', 'Dark red metal picnic tables on pale gravel under a live oak, string lights overhead and a low white building behind', 2000, 1333),
        },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      advanced: true,
      fields: [
        {
          id: 'footer.links', kind: 'list', label: 'Links', help: 'Up to five: email, phone, social pages. Each needs the words people see.', itemLabel: 'Link', max: 5,
          fields: [{ id: 'link', kind: 'link', label: 'Link', default: null, allow: ['https', 'mailto', 'tel'], required: true }],
          default: [{ link: { $t: 'link', href: 'mailto:howdy@postoak-smokehouse.example', label: 'Email us' } }],
        },
        { id: 'footer.note', kind: 'text', label: 'Small print', help: 'A short line at the bottom of every page, like an allergy note.', default: 'Allergens are listed on every item. White bread and sausage share the counter with everything else: ask us if that matters to you.', maxLength: 140 },
      ],
    },
  ],
});
