import fs from 'fs';
import path from 'path';

const DIST_DIR = path.join(process.cwd(), 'dist');
const CSS_FILE = path.join(DIST_DIR, 'plugo.css');

if (!fs.existsSync(CSS_FILE)) {
  console.error('plugo.css not found. Run build first.');
  process.exit(1);
}

const cssContent = fs.readFileSync(CSS_FILE, 'utf-8');

// --- Classes à tester
const testClasses = [
  // Colors
  'text-primary', 'bg-primary', 'border-primary',
  'text-success', 'bg-success', 'border-success',
  'text-warning', 'bg-warning', 'border-warning',
  'text-danger', 'bg-danger', 'border-danger',

  // Spacing
  'mt-1', 'mb-4', 'p-2',

  // Grid
  'row', 'col-6',

  // Components
  'btn', 'card', 'alert',

  // Utilities
  'flex'
];

// --- Test
const results = testClasses.map(cls => {
  const regex = new RegExp(`\\.${cls}\\b`);
  return { class: cls, exists: regex.test(cssContent) };
});

// --- Rapport
console.log('Plugo CSS Build Test Report:');
results.forEach(r => {
  console.log(`${r.exists ? '✅' : '❌'} ${r.class}`);
});

const missing = results.filter(r => !r.exists);
if (missing.length) {
  console.log(`\n❌ ${missing.length} classes missing!`);
} else {
  console.log('\n🎉 All classes found!');
}
