export const BRUSH_COLORS = [
  '#FF006E', '#FB5607', '#FFBE0B', '#06D6A0',
  '#3A86FF', '#8338EC', '#FF5CA0', '#00F5FF',
  '#FFFFFF', '#000000',
];

export const USER_COLORS = [
  '#FF006E', '#3A86FF', '#06D6A0', '#FFBE0B',
  '#8338EC', '#FB5607', '#00F5FF', '#FF5CA0',
];

export const STICKY_COLORS = [
  { bg: '#FFF9C4', label: 'Yellow' },
  { bg: '#F8BBD0', label: 'Pink' },
  { bg: '#C8E6C9', label: 'Green' },
  { bg: '#BBDEFB', label: 'Blue' },
  { bg: '#E1BEE7', label: 'Purple' },
  { bg: '#FFE0B2', label: 'Orange' },
];

export function getRandomUserColor() {
  return USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)];
}

export function hexToRgba(hex, alpha = 1) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function lightenColor(hex, amount = 40) {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, (num >> 16) + amount);
  const g = Math.min(255, ((num >> 8) & 0xff) + amount);
  const b = Math.min(255, (num & 0xff) + amount);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}
