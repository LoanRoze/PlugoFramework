export function generateSpacingUtilities(unit = '16px', steps = 8, breakpoints = {}) {
  const num = parseFloat(unit);
  const suf = unit.replace(num, '') || 'px';
  let css = '';

  for (let i = 1; i <= steps; i++) {
    const v = num * i + suf;
    css += `.m-${i}{margin:${v}}
.mt-${i}{margin-top:${v}}
.mb-${i}{margin-bottom:${v}}
.ml-${i}{margin-left:${v}}
.mr-${i}{margin-right:${v}}
.p-${i}{padding:${v}}
`;
  }

  for (const [bk, val] of Object.entries(breakpoints)) {
    css += `@media(min-width:${val}){`;
    for (let i = 1; i <= steps; i++) {
      const v = num * i + suf;
      css += `.${bk}\\:m-${i}{margin:${v}}.${bk}\\:p-${i}{padding:${v}}`;
    }
    css += `}\n`;
  }

  return css;
}