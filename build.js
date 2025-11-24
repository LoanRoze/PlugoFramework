import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import postcss from 'postcss';
import autoprefixer from 'autoprefixer';
import cssnano from 'cssnano';

import { generateColorRootVars, generateColorUtilities, generateDarkModeBlock } from './generators/colors.js';
import { generateTypography } from './generators/typography.js';
import { generateContainer, generateGrid, generateBreakpointsGrid } from './generators/layout.js';
import { generateSpacingUtilities } from './generators/spacing.js';

// --- Helpers ---------------------------------------------------------------
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.join(__dirname, 'dist');
const SRC_DIR = path.join(__dirname, 'src');

function ensureDist() {
    if (!fs.existsSync(DIST_DIR)) fs.mkdirSync(DIST_DIR, { recursive: true });
}

function loadOptionalCssFiles(list, folder) {
    let css = '';
    const included = [];
    for (const name of list || []) {
        const file = path.join(SRC_DIR, folder, `${name}.css`);
        if (fs.existsSync(file)) {
            css += `/* ${folder}/${name}.css */\n` + fs.readFileSync(file, 'utf-8') + '\n\n';
            included.push(name);
        }
    }
    return { css, included };
}

function loadFolderCss(folderName) {
    const folder = path.join(SRC_DIR, folderName);
    if (!fs.existsSync(folder)) return '';

    const files = fs.readdirSync(folder).filter(f => f.endsWith('.css'));
    return files.map(file => {
        const full = path.join(folder, file);
        return `/* ${folderName}/${file} */\n` + fs.readFileSync(full, 'utf8') + '\n';
    }).join('\n');
}

// --- Main build -----------------------------------------------------------
async function runBuild() {
    console.log('Starting Plugo build...');

    const configPath = path.join(__dirname, 'plugo.config.js');
    if (!fs.existsSync(configPath)) {
        console.error('plugo.config.js not found.');
        process.exit(1);
    }

    const configUrl = pathToFileURL(configPath).href;
    const cfgModule = await import(configUrl + `?t=${Date.now()}`);
    const config = cfgModule.default || cfgModule.config || cfgModule;

    ensureDist();

    const parts = [];

    // --- Base / reset
    parts.push('/* Base (raw CSS) */\n' + loadFolderCss('base'));

    // --- Colors
    const colors = config.theme?.colors || {};
    parts.push('/* Colors variables */\n' + generateColorRootVars(colors));
    parts.push('/* Color utilities */\n' + generateColorUtilities(colors));
    if (config.darkMode) parts.push(generateDarkModeBlock(colors));

    // --- Typography
    parts.push('/* Typography */\n' + generateTypography(config.theme.typography || { main: 'sans-serif', headlines: 'sans-serif' }, config.theme.spacing));

    // --- Layout
    const layout = config.theme.layout || {};
    parts.push('/* Container */\n' + generateContainer(layout.container || '100%'));
    parts.push('/* Grid */\n' + generateGrid(layout.cols || 12));
    parts.push(generateBreakpointsGrid(layout.cols || 12, layout.breakpoints || {}));

    // --- Spacing
    const spacing = config.theme.spacing || { baseUnit: '16px', ratioLineHeight: 1 };
    parts.push('/* Spacing utilities */\n' + generateSpacingUtilities(spacing.baseUnit, 8, layout.breakpoints || {}));

    // --- Components & Utilities
    const comps = loadOptionalCssFiles(config.components, 'components');
    const utils = loadOptionalCssFiles(config.utilities, 'utilities');
    parts.push('/* Components */\n' + comps.css);
    parts.push('/* Utilities */\n' + utils.css);

    // --- Concat final CSS
    const finalCss = parts.join('\n');

    // --- Write readable file
    const readablePath = path.join(DIST_DIR, 'plugo.css');
    fs.writeFileSync(readablePath, finalCss, 'utf8');

    // --- PostCSS pipeline
    const result = await postcss([autoprefixer, cssnano]).process(finalCss, { from: undefined });
    const minPath = path.join(DIST_DIR, 'plugo.min.css');
    fs.writeFileSync(minPath, result.css, 'utf8');

    // --- Report
    const statsReport = {
        componentsIncluded: comps.included,
        utilitiesIncluded: utils.included,
        readableSize: `${(fs.statSync(readablePath).size / 1024).toFixed(2)} KB`,
        minifiedSize: `${(fs.statSync(minPath).size / 1024).toFixed(2)} KB`,
    };

    console.log('\nBuild finished. Report:');
    console.log(JSON.stringify(statsReport, null, 2));
    console.log('\nFiles created:');
    console.log(' -', readablePath);
    console.log(' -', minPath);
}

runBuild().catch(err => { console.error('Build failed:', err); process.exit(1); });