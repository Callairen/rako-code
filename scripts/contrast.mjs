// Usage: node scripts/contrast.mjs  — prints WCAG contrast ratios for the design-token pairs.
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const pairs = [
  ['#12324F', '#F2FAFF', 'ink-900 on sky-50 (body)'],
  ['#12324F', '#BDE7FF', 'ink-900 on lagoon-200'],
  ['#4A6480', '#F2FAFF', 'ink-600 on sky-50 (secondary)'],
  ['#4A6480', '#E3F4FF', 'ink-600 on sky-100'],
  ['#FFFFFF', '#145FA8', 'white on deep-700 (button)'],
  ['#FFFFFF', '#1A8BD6', 'white on primary-600'],
  ['#12324F', '#2EA8F0', 'ink-900 on primary-500'],
  ['#12324F', '#FFD45E', 'ink-900 on sun-300'],
  ['#12324F', '#43D3A6', 'ink-900 on mint-400'],
  ['#12324F', '#FF8A7A', 'ink-900 on coral-400'],
  ['#12324F', '#FF6B8B', 'ink-900 on berry-400'],
  ['#12324F', '#FFE9D6', 'ink-900 on shell-200'],
  ['#2EA8F0', '#F2FAFF', 'primary-500 vs sky-50 (UI 3:1)'],
  ['#1A8BD6', '#F2FAFF', 'primary-600 vs sky-50 (UI)'],
  ['#145FA8', '#F2FAFF', 'deep-700 vs sky-50 (link text)'],
  ['#FFFFFF', '#1760B0', 'white on block movement'],
  ['#FFFFFF', '#0B7D63', 'white on block loops'],
  ['#FFFFFF', '#B8432F', 'white on block conditions'],
  ['#FFFFFF', '#7B4FC4', 'white on block drawing'],
  ['#FFFFFF', '#A8326F', 'white on block functions'],
  ['#FFFFFF', '#8A5300', 'white on block variables'],
  ['#E3F4FF', '#145FA8', 'sky-100 on deep-700'],
  ['#BDE7FF', '#0E3F73', 'lagoon-200 on deep sea'],
];
if (process.argv[1]?.endsWith('contrast.mjs')) {
  for (const [a, b, label] of pairs) console.log(ratio(a, b).toFixed(2).padStart(6), label);
}
