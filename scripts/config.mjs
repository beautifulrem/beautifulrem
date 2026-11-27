// What the profile shows. Edit here, then run `npm run build:assets` if a
// name or a sketch changed, and `npm run figures` to redraw the timesheet.

export const OWNER = 'beautifulrem';

// The four cuts on the storyboard strip, in order. `pencil` is the colour key
// in palette.mjs; `sketch` is the drawing in build-assets.mjs.
export const CUTS = [
  { name: 'tower', sketch: 'tower', pencil: 'peach' },
  { name: 'forge-neo-remi', sketch: 'forge', pencil: 'lavender' },
  { name: 'iwara-search', sketch: 'iwara', pencil: 'coral' },
  { name: 'pi-sakura-cyberdeck', sketch: 'sakura', pencil: 'sakura' },
];

// Shown together on one row of the timesheet.
export const HACKATHONS = ['Nulla', 'flapvenue', 'regent', 'PactFuse', 'playbook-redline', 'zeceipt'];
