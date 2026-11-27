// Tokyo Night (https://github.com/folke/tokyonight.nvim, "night" style) with
// one addition: Claude's orange, the colour of the mascot, as the lead accent.

export const C = {
  bg: '#1a1b26',
  bgDark: '#16161e',
  line: '#292e42',
  dim: '#3b4261',
  comment: '#565f89',
  muted: '#8690bd', // Tokyo Night's dark5 lifted until it reads at 4.5:1
  fg: '#c0caf5',
  blue: '#7aa2f7',
  cyan: '#7dcfff',
  purple: '#bb9af7',
  green: '#9ece6a',
  yellow: '#e0af68',
  orange: '#ff9e64',
  red: '#f7768e',
  claude: '#d97757',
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
