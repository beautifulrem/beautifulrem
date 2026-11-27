// What the profile shows. Edit here, then run `npm run render`.

import { C } from './palette.mjs';

export const OWNER = 'beautifulrem';

// The line the shell prints for `whoami`.
export const MOTTO = 'vibe coding toward the apocalypse.';

// The four project cards, in order. `tint` colours the card and the name in
// the shell listing.
export const PROJECTS = [
  { name: 'tower', blurb: 'Goal-first agent systems', tag: 'Agent Systems', tint: C.purple },
  { name: 'forge-neo-remi', blurb: 'Image generation workspace', tag: 'Generative AI', tint: C.blue },
  { name: 'pi-sakura-cyberdeck', blurb: 'Developer agent experience', tag: 'Developer Tools', tint: C.red },
  { name: 'iwara-search', blurb: 'Search and discovery', tag: 'Information Retrieval', tint: C.green },
];

// The chips on the last panel. `icon` is a name from icons.mjs.
export const INTERESTS = [
  { text: 'LLM Agents', icon: 'agent', tint: C.purple },
  { text: 'Agent Infrastructure', icon: 'server', tint: C.cyan },
  { text: 'Machine Learning', icon: 'ai-model', tint: C.green },
  { text: 'Generative AI', icon: 'sparkle-fill', tint: C.claude },
];

// Colours of the language ring, largest share first.
export const LANGUAGE_TINTS = [C.blue, C.cyan, C.claude, C.yellow, C.dim];
