// The sheet every drawing sits on: animation layout paper with the three peg
// holes on its top edge (slot, round, slot, four inches apart on a 12.5 inch
// sheet). No dependencies.

export const W = 846;
export const MARGIN = 40;

const INCH = W / 12.5;
const PEG_Y = 24;

function pegHoles(t) {
  const slot = (cx) => `<rect x="${cx - 17}" y="${PEG_Y - 4.5}" width="34" height="9" rx="4.5"/>`;
  return `<g fill="${t.hole}" stroke="${t.holeEdge}" stroke-width="1">${slot(W / 2 - 4 * INCH)}<circle cx="${W / 2}" cy="${PEG_Y}" r="8"/>${slot(W / 2 + 4 * INCH)}</g>`;
}

export function sheet(t, height, label, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${height}" width="${W}" height="${height}" role="img" aria-label="${label}">
<title>${label}</title>
<rect x="0.5" y="0.5" width="${W - 1}" height="${height - 1}" rx="4" fill="${t.paper}" stroke="${t.edge}"/>
${pegHoles(t)}
${body}
</svg>
`;
}
