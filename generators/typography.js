export function generateTypography(typography, spacing) {
  const baseLine = parseFloat(spacing?.ratioLineHeight || 1);

  return `
body{font-family:${typography.main};line-height:${baseLine};}

h1,h2,h3,h4,h5,h6{
  font-family:${typography.headlines};
  margin:0 0 .5em;
  line-height:1.1;
}

h1{font-size:2.25rem;}
h2{font-size:1.875rem;}
h3{font-size:1.5rem;}
h4{font-size:1.25rem;}
h5{font-size:1rem;}
h6{font-size:.875rem;}
`;
}