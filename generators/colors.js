import { hexToRgb, rgbToHex, clamp } from './helpers.js';

export function adjustLuminosity(hex, percent) {
  const [r, g, b] = hexToRgb(hex);
  const factor = 1 + percent / 100;
  return rgbToHex(clamp(r * factor), clamp(g * factor), clamp(b * factor));
}

export function generateColorRootVars(colors, namePrefix = '') {
  let css = ':root {\n';
  for (const [key, value] of Object.entries(colors)) {
    css += `  --${namePrefix}${key}: ${value};\n`;
    css += `  --${namePrefix}${key}-light: ${adjustLuminosity(value, 15)};\n`;
    css += `  --${namePrefix}${key}-dark: ${adjustLuminosity(value, -15)};\n`;
  }
  css += '}\n\n';
  return css;
}

export function generateColorUtilities(colors) {
  let css = '';
  for (const key of Object.keys(colors)) {
    css += `.text-${key} { color: var(--${key}) !important; }\n`;
    css += `.bg-${key} { background-color: var(--${key}) !important; }\n`;
    css += `.border-${key} { border-color: var(--${key}) !important; }\n`;
  }
  css += '\n';
  return css;
}

export function generateDarkModeBlock(colors) {
  let css = '.dark-mode, .dark {\n  --in-dark: 1;\n}\n\n';
  css += '.dark :root {\n';
  for (const [k, v] of Object.entries(colors)) {
    css += `  --${k}: ${adjustLuminosity(v, -15)};\n`;
  }
  css += '}\n\n';
  return css;
}