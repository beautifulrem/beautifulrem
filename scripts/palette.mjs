// Sakura Macaron, the palette of pi-sakura-cyberdeck
// (https://github.com/beautifulrem/pi-sakura-cyberdeck/blob/main/themes/sakura-macaron.json).
//
// The night sheet uses it as written. The day sheet keeps each hue and deepens
// it until line work reads on paper. `npm run check` measures both.

// The four pencils as pastel fills, identical on both sheets.
export const CHIPS = {
  peach: '#F6BC9A',
  lavender: '#C7B8F5',
  mint: '#AEE5C5',
  sakura: '#F2A7C6',
};

export const THEMES = {
  dark: {
    scene: 'night',
    paper: '#1E1826',
    edge: '#54465F',
    hole: '#0D1117',
    holeEdge: '#6E5878',
    ink: '#F7EEF8',
    soft: '#D8CADC',
    faint: '#54465F',
    frame: '#7FA9C4',
    peach: '#F6BC9A',
    lavender: '#C7B8F5',
    mint: '#AEE5C5',
    sakura: '#F2A7C6',
  },
  light: {
    scene: 'day',
    paper: '#FBF6F1',
    edge: '#E2D6CD',
    hole: '#FFFFFF',
    holeEdge: '#BFB0A8',
    ink: '#2D2438',
    soft: '#5E4F66',
    faint: '#D9CDC6',
    frame: '#8DB6D2',
    peach: '#C9703A',
    lavender: '#7C64D6',
    mint: '#2B8A63',
    sakura: '#CF5A90',
  },
};

// WCAG 2 contrast ratio between two #RRGGBB colours.
export function contrast(a, b) {
  const lum = (hex) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
