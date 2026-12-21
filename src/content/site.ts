// What the starter keeps fixed. The owner edits the rest from the dashboard's
// Website page (./schema.ts); the menu, prices, weights, hours and ordering rules
// come from the engine. Fictional business.
export const site = {
  starterId: 'bbq-postoak',
  locale: 'en-US',
  /** The engine's menu category read onto the pit board at the top of the home page: the meats by weight. */
  boardCategory: 'By the pound',
} as const;
