export function generateContainer(width) {
  return `.container{
  width:100%;
  margin-inline:auto;
  padding-inline:1rem;
  max-width:${width};
}
`;
}

export function generateGrid(cols = 12) {
  let css = '.row { display: flex; flex-wrap: wrap; }\n\n';
  for (let i = 1; i <= cols; i++) {
    const pct = (i / cols) * 100;
    css += `.col-${i} { flex: 0 0 ${pct}%; max-width: ${pct}%; }\n`;
  }
  css += '\n';
  return css;
}

export function generateBreakpointsGrid(cols, breakpoints) {
  let css = '';
  for (const [key, value] of Object.entries(breakpoints)) {
    css += `@media (min-width: ${value}) {\n`;
    for (let i = 1; i <= cols; i++) {
      const pct = (i / cols) * 100;
      css += `  .${key}\\:col-${i} { flex: 0 0 ${pct}%; max-width: ${pct}%; }\n`;
    }
    css += '}\n\n';
  }
  return css;
}