// What the profile shows. Edit here, then run `npm run render`.

export const OWNER = 'beautifulrem';

// The line the shell prints for `whoami`.
export const MOTTO = 'vibe coding toward the apocalypse.';

// The four project cards, in order. `tint` names a colour of the palette; it
// colours the card and the name in the shell listing.
export const PROJECTS = [
  { name: 'tower', blurb: 'Goal-first agent systems', tag: 'Agent Systems', tint: 'purple' },
  { name: 'forge-neo-remi', blurb: 'Image generation workspace', tag: 'Generative AI', tint: 'blue' },
  { name: 'pi-sakura-cyberdeck', blurb: 'Developer agent experience', tag: 'Developer Tools', tint: 'red' },
  { name: 'iwara-search', blurb: 'Search and discovery', tag: 'Information Retrieval', tint: 'green' },
];

// The chips on the last panel. `icon` is a name from icons.mjs.
export const INTERESTS = [
  { text: 'LLM Agents', icon: 'agent', tint: 'purple' },
  { text: 'Agent Infrastructure', icon: 'server', tint: 'cyan' },
  { text: 'Machine Learning', icon: 'ai-model', tint: 'green' },
  { text: 'Generative AI', icon: 'sparkle-fill', tint: 'ink' },
];

// Colours of the language ring, largest share first.
export const LANGUAGE_TINTS = ['blue', 'cyan', 'claude', 'yellow', 'dim'];
