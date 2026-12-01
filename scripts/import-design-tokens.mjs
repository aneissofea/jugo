#!/usr/bin/env node

/**
 * Figma Design Token Importer (Smart Auto-Detect)
 *
 * Reads Figma-exported token JSON files from design-tokens/ and updates:
 * - app/assets/css/tailwind.css (colors, typography, radius, spacing, base styles)
 * - app/assets/css/font.css (@font-face declarations)
 * - primevue/primevuePreset.js (primary, secondary, surface scales)
 * - public/fonts/ (downloaded .woff2 font files)
 *
 * Auto-detects file types and formats — no config.json required for file paths.
 * Supports multiple Figma Variable export conventions (Title Case, lowercase,
 * flat keys, nested groups, etc.)
 *
 * Usage:
 *   node scripts/import-design-tokens.mjs
 */

import { readFile, writeFile, readdir, mkdir, access } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const TOKENS_DIR = join(ROOT, 'design-tokens');

// Google Fonts CSS API user-agent that returns woff2 format
const WOFF2_USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

// ─── Helpers ───────────────────────────────────────────────────────────────────

function log(msg) {
  console.log(`  ${msg}`);
}

function logSection(title) {
  console.log(`\n▸ ${title}`);
}

/**
 * Strip emoji markers (e.g. "600🌟" → "600") from shade names
 */
function cleanShadeName(name) {
  return name.replace(/[^\w-]/g, '');
}

/**
 * Convert a token name to kebab-case CSS variable suffix
 */
function toKebab(name) {
  return name
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

/**
 * Extract hex value from a Figma token object
 */
function getHex(token) {
  if (token?.$value?.hex) return token.$value.hex;
  return null;
}

/**
 * Convert px number to rem
 */
function pxToRem(px) {
  return `${(px / 16).toFixed(4).replace(/\.?0+$/, '')}rem`;
}

/**
 * Generate a clamp() value from mobile and desktop pixel sizes.
 * The vw middle value is calculated so it transitions smoothly
 * between 428px (mobile breakpoint) and 1440px (2xl breakpoint).
 */
function generateClamp(mobilePx, desktopPx) {
  const mobileRem = pxToRem(mobilePx);
  const desktopRem = pxToRem(desktopPx);

  if (mobilePx === desktopPx) {
    return mobileRem;
  }

  const vw = ((desktopPx - mobilePx) / (1440 - 428)) * 100;
  const vwRounded = Math.round(vw * 100) / 100;

  return `clamp(${mobileRem}, ${vwRounded}vw, ${desktopRem})`;
}

/**
 * Check if a file exists
 */
async function fileExists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

// ─── Auto-Discovery ──────────────────────────────────────────────────────────

/**
 * Detect the type of a Figma token JSON file by inspecting its content.
 * Returns: 'primitives' | 'semantics' | 'typography' | 'radius' | 'spacing' | 'unknown'
 */
function detectFileType(data) {
  const keys = Object.keys(data).filter(k => k !== '$extensions');

  // Typography: has font-family/Font Family or font-size/Font Size keys
  if (keys.some(k => /^font[- ](family|size|weight)$/i.test(k))) {
    return 'typography';
  }

  // Radius: all keys match radius-*
  if (keys.length > 0 && keys.every(k => /^radius-/i.test(k))) {
    return 'radius';
  }

  // Spacing: all keys match spacing-*
  if (keys.length > 0 && keys.every(k => /^spacing-/i.test(k))) {
    return 'spacing';
  }

  // Semantics: wrapped in Colour/Color key with semantic sub-groups
  const colourKey = keys.find(k => /^colou?r$/i.test(k));
  if (colourKey && typeof data[colourKey] === 'object' && !data[colourKey].$type) {
    const subKeys = Object.keys(data[colourKey]).filter(k => k !== '$extensions');
    const semanticNames = ['text', 'button', 'border', 'background', 'states', 'status', 'icons', 'icon'];
    if (subKeys.some(k => semanticNames.includes(k.toLowerCase()))) {
      return 'semantics';
    }
  }

  // Semantics: direct sub-groups at root (no wrapper key)
  const semanticNames = ['text', 'button', 'border', 'background', 'states', 'status'];
  if (keys.filter(k => semanticNames.includes(k.toLowerCase())).length >= 2) {
    return 'semantics';
  }

  // Primitives: has multiple objects containing shade scales (50, 100, etc.) with color values
  let paletteCount = 0;
  for (const k of keys) {
    const val = data[k];
    if (typeof val !== 'object' || val.$type) continue;
    const shadeKeys = Object.keys(val).filter(s => s !== '$extensions');
    if (shadeKeys.some(s => /^\d+/.test(cleanShadeName(s)))) paletteCount++;
  }
  if (paletteCount >= 2) return 'primitives';

  return 'unknown';
}

/**
 * Get the Figma mode name from a token file's $extensions
 */
function getModeName(data) {
  return (data.$extensions?.['com.figma.modeName'] || '').toLowerCase();
}

/**
 * Scan a subdirectory for Desktop/Mobile token files.
 * Returns { desktop: relativePath, mobile: relativePath } or null.
 */
async function scanModeDir(dirName) {
  const dirPath = join(TOKENS_DIR, dirName);
  try {
    const files = await readdir(dirPath);
    const jsonFiles = files.filter(f => f.endsWith('.json'));
    let desktop = null;
    let mobile = null;

    for (const f of jsonFiles) {
      const lower = f.toLowerCase();
      if (lower.includes('desktop')) desktop = join(dirName, f);
      else if (lower.includes('mobile')) mobile = join(dirName, f);
    }

    // If file names don't indicate mode, check $extensions
    if (!desktop && !mobile) {
      for (const f of jsonFiles) {
        const data = JSON.parse(await readFile(join(dirPath, f), 'utf-8'));
        const mode = getModeName(data);
        if (mode === 'desktop') desktop = join(dirName, f);
        else if (mode === 'mobile') mobile = join(dirName, f);
      }
    }

    if (desktop) return { desktop, mobile: mobile || desktop };
    return null;
  } catch {
    return null;
  }
}

/**
 * Auto-discover and classify all token files in design-tokens/.
 * Returns a structured object describing what was found.
 */
async function discoverFiles() {
  const entries = await readdir(TOKENS_DIR, { withFileTypes: true });

  const discovered = {
    primitives: null, // { file, data }
    semantics: null,  // { file, data }
    typography: null,  // { desktop: { file, data }, mobile: { file, data } }
    radius: null,      // { desktop: { file, data }, mobile: { file, data } }
    spacing: null,     // { desktop: { file, data }, mobile: { file, data } }
  };

  // Phase 1: Scan subdirectories for multi-mode collections (typography, radius, spacing)
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const dirLower = entry.name.toLowerCase().replace(/\s*\(\d+\)\s*$/, ''); // strip "(1)" suffix

    if (dirLower === 'typography' || dirLower === 'type') {
      const modes = await scanModeDir(entry.name);
      if (modes) {
        const desktopData = JSON.parse(await readFile(join(TOKENS_DIR, modes.desktop), 'utf-8'));
        const mobileData = JSON.parse(await readFile(join(TOKENS_DIR, modes.mobile), 'utf-8'));
        discovered.typography = {
          desktop: { file: modes.desktop, data: desktopData },
          mobile: { file: modes.mobile, data: mobileData },
        };
      }
    } else if (dirLower === 'radius') {
      const modes = await scanModeDir(entry.name);
      if (modes) {
        const desktopData = JSON.parse(await readFile(join(TOKENS_DIR, modes.desktop), 'utf-8'));
        const mobileData = JSON.parse(await readFile(join(TOKENS_DIR, modes.mobile), 'utf-8'));
        discovered.radius = {
          desktop: { file: modes.desktop, data: desktopData },
          mobile: { file: modes.mobile, data: mobileData },
        };
      }
    } else if (dirLower === 'spacing') {
      const modes = await scanModeDir(entry.name);
      if (modes) {
        const desktopData = JSON.parse(await readFile(join(TOKENS_DIR, modes.desktop), 'utf-8'));
        const mobileData = JSON.parse(await readFile(join(TOKENS_DIR, modes.mobile), 'utf-8'));
        discovered.spacing = {
          desktop: { file: modes.desktop, data: desktopData },
          mobile: { file: modes.mobile, data: mobileData },
        };
      }
    }
  }

  // Phase 2: Scan root-level JSON files
  const jsonFiles = entries
    .filter(e => !e.isDirectory() && e.name.endsWith('.json') && e.name !== 'config.json')
    .map(e => e.name);

  for (const fileName of jsonFiles) {
    const filePath = join(TOKENS_DIR, fileName);
    const data = JSON.parse(await readFile(filePath, 'utf-8'));
    const type = detectFileType(data);

    if (type === 'primitives' && !discovered.primitives) {
      discovered.primitives = { file: fileName, data };
    } else if (type === 'semantics' && !discovered.semantics) {
      discovered.semantics = { file: fileName, data };
    } else if (type === 'typography' && !discovered.typography) {
      // Single typography file at root — determine mode
      const mode = getModeName(data);
      if (mode === 'mobile') {
        discovered.typography = {
          desktop: { file: fileName, data }, // fallback — use same file
          mobile: { file: fileName, data },
        };
      } else {
        discovered.typography = {
          desktop: { file: fileName, data },
          mobile: { file: fileName, data },
        };
      }
    } else if (type === 'radius' && !discovered.radius) {
      discovered.radius = {
        desktop: { file: fileName, data },
        mobile: { file: fileName, data },
      };
    } else if (type === 'spacing' && !discovered.spacing) {
      discovered.spacing = {
        desktop: { file: fileName, data },
        mobile: { file: fileName, data },
      };
    }
  }

  return discovered;
}

// ─── Parsers ──────────────────────────────────────────────────────────────────

/**
 * Parse primitive color palettes from tokens file.
 * Returns: { Orange: { 50: '#FFF6EC', 100: '#FFEAD3', ... }, Gold: { ... }, ... }
 */
function parsePrimitives(data) {
  const palettes = {};

  for (const [paletteName, paletteData] of Object.entries(data)) {
    if (paletteName === '$extensions') continue;
    if (typeof paletteData !== 'object' || paletteData.$type) continue;

    const shades = {};
    for (const [shadeName, shadeData] of Object.entries(paletteData)) {
      if (shadeName === '$extensions') continue;
      const hex = getHex(shadeData);
      if (hex) {
        shades[cleanShadeName(shadeName)] = hex;
      }
    }

    if (Object.keys(shades).length > 0) {
      palettes[paletteName] = shades;
    }
  }

  return palettes;
}

/**
 * Find the "key" shade in a palette — marked with 🌟 in the original data.
 * Falls back to 600, then 500.
 */
function findKeyShade(rawPaletteData) {
  for (const shadeName of Object.keys(rawPaletteData)) {
    if (shadeName.includes('🌟')) {
      return cleanShadeName(shadeName);
    }
  }
  return '600';
}

/**
 * Parse semantic color tokens.
 * Handles both Title Case ("Colour" > "Text") and lowercase ("colour" > "text") formats.
 * Returns array of { cssVar, hex } objects.
 */
function parseSemantics(data, _config) {
  const tokens = [];

  // Unwrap the colour/color root key if present
  const colourKey = Object.keys(data).find(k => /^colou?r$/i.test(k) && typeof data[k] === 'object' && !data[k].$type);
  const colourData = colourKey ? data[colourKey] : data;

  /**
   * Build a CSS variable name from the category and path segments.
   * Top-level categories get special prefixes (text → flat, button → btn-, etc.)
   * Deeper nesting joins all segments with hyphens.
   */
  function buildCssVar(category, pathSegments) {
    const catLower = category.toLowerCase();
    const kebabPath = pathSegments.map(s => toKebab(s)).join('-');

    if (catLower === 'text') {
      // Flatten — except "white" which conflicts with Tailwind built-in
      if (kebabPath === 'white') return `--color-text-white`;
      return `--color-${kebabPath}`;
    }
    if (catLower === 'button') return `--color-btn-${kebabPath}`;
    if (catLower === 'border') return `--color-border-${kebabPath}`;
    if (catLower === 'background') return `--color-${kebabPath}`;
    if (catLower === 'states' || catLower === 'status') return `--color-${kebabPath}`;
    // Other categories: prefix with category name
    return `--color-${toKebab(category)}-${kebabPath}`;
  }

  /**
   * Recursively walk token tree, collecting { cssVar, hex } for every leaf.
   */
  function walkTokens(obj, category, pathSegments) {
    for (const [key, val] of Object.entries(obj)) {
      if (key === '$extensions') continue;
      if (typeof val !== 'object') continue;

      const hex = getHex(val);
      if (hex) {
        // Leaf token
        const cssVar = buildCssVar(category, [...pathSegments, key]);
        tokens.push({ cssVar, hex });
      } else {
        // Nested group — recurse deeper
        walkTokens(val, category, [...pathSegments, key]);
      }
    }
  }

  for (const [category, categoryData] of Object.entries(colourData)) {
    if (category === '$extensions') continue;
    if (typeof categoryData !== 'object') continue;

    const catLower = category.toLowerCase();

    // Skip Icons/icon — colors baked into SVG exports
    if (catLower === 'icons' || catLower === 'icon') continue;

    walkTokens(categoryData, category, []);
  }

  // Remove Button/Primary and Button/Secondary — handled by PrimeVue
  return tokens.filter(t => t.cssVar !== '--color-btn-primary' && t.cssVar !== '--color-btn-secondary');
}

/**
 * Detect which typography format a file uses.
 * Returns 'titleCase' (e.g. "Font Family", "Font Size") or 'kebab' (e.g. "font-family", "font-size")
 */
function detectTypographyFormat(data) {
  const keys = Object.keys(data).filter(k => k !== '$extensions');
  if (keys.some(k => k === 'Font Family' || k === 'Font Size')) return 'titleCase';
  if (keys.some(k => k === 'font-family' || k === 'font-size')) return 'kebab';
  return 'unknown';
}

/**
 * Normalize font size key names from either format to canonical output names.
 *
 * Format A (nested): font-size.heading.h1 → H1, font-size.body.body-md → Body-M
 * Format B (flat):   Font Size.H1 → H1, Font Size.Body-L → Body-L
 *
 * Returns: { [canonicalName]: numericValue }
 */
function normalizeFontSizes(fontSizeData, format) {
  const sizes = {};

  if (format === 'titleCase') {
    // Flat keys: H1, H2, ..., Body-L, Body-M, Body-S, Button-text, Button-in-header
    for (const [name, data] of Object.entries(fontSizeData)) {
      if (name === '$extensions') continue;
      if (data.$value !== undefined) {
        sizes[name] = data.$value;
      }
    }
  } else {
    // Nested keys: heading.h1, body.body-md, text-highlight.display
    // Body size mapping: body-md → Body-M, body-sm → Body-S, body-xs → Body-XS
    const bodySizeMap = {
      'body-lg': 'Body-L',
      'body-md': 'Body-M',
      'body-sm': 'Body-S',
      'body-xs': 'Body-XS',
    };

    for (const [groupName, groupData] of Object.entries(fontSizeData)) {
      if (groupName === '$extensions') continue;

      if (typeof groupData === 'object' && !groupData.$type) {
        // Nested group: heading, body, text-highlight
        const groupLower = groupName.toLowerCase();

        for (const [sizeName, sizeData] of Object.entries(groupData)) {
          if (sizeName === '$extensions') continue;
          if (sizeData.$value === undefined) continue;

          if (groupLower === 'heading') {
            // h1 → H1, h2 → H2, etc.
            sizes[sizeName.toUpperCase()] = sizeData.$value;
          } else if (groupLower === 'body') {
            // body-md → Body-M, button-text → Button-text, label → Label
            const mapped = bodySizeMap[sizeName.toLowerCase()];
            if (mapped) {
              sizes[mapped] = sizeData.$value;
            } else if (sizeName.toLowerCase() === 'button-text') {
              sizes['Button-text'] = sizeData.$value;
            } else if (sizeName.toLowerCase() === 'label') {
              sizes['Label'] = sizeData.$value;
            } else {
              // Unknown body size — keep original with Title Case
              sizes[sizeName.charAt(0).toUpperCase() + sizeName.slice(1)] = sizeData.$value;
            }
          } else if (groupLower === 'text-highlight') {
            // display → TH-Display, h1 → TH-H1, etc.
            sizes[`TH-${sizeName.charAt(0).toUpperCase() + sizeName.slice(1).toLowerCase()}`] = sizeData.$value;
          }
        }
      } else if (groupData.$value !== undefined) {
        // Flat key at root (shouldn't happen in kebab format, but handle it)
        sizes[groupName] = groupData.$value;
      }
    }
  }

  return sizes;
}

/**
 * Parse typography tokens from desktop and mobile data.
 * Auto-detects format (Title Case vs kebab-case).
 * Returns: {
 *   fonts: { Heading: 'Font', Body: 'Font', textHighlight?: 'Font' },
 *   weights: { Heading: 'Regular', Body: 'Regular', ... },
 *   sizes: { H1: { desktop, mobile }, ... },
 *   lineHeights: { H1: { desktop, mobile }, ... } | null,
 *   extraFonts: [{ name, role, weight, sizes }] | null
 * }
 */
function parseTypography(desktopData, mobileData) {
  const format = detectTypographyFormat(desktopData);
  log(`Typography format detected: ${format === 'titleCase' ? 'Title Case (flat)' : 'kebab-case (nested)'}`);

  const result = {
    fonts: {},
    weights: {},
    sizes: {},
    lineHeights: null,
  };

  // Resolve key names based on format
  const fontFamilyKey = format === 'titleCase' ? 'Font Family' : 'font-family';
  const fontWeightKey = format === 'titleCase' ? 'Font Weight' : 'font-weight';
  const fontSizeKey = format === 'titleCase' ? 'Font Size' : 'font-size';
  const lineHeightKey = format === 'titleCase' ? 'Line Height' : 'line-height';

  // Font families
  const fontFamilyData = desktopData[fontFamilyKey] || {};
  for (const [role, data] of Object.entries(fontFamilyData)) {
    if (role === '$extensions') continue;
    if (data.$value) result.fonts[role] = data.$value;
  }

  // Font weights — normalize to Heading/Body roles
  const fontWeightData = desktopData[fontWeightKey] || {};
  if (format === 'titleCase') {
    // Title Case format: weights keyed by role (Heading, Body)
    for (const [role, data] of Object.entries(fontWeightData)) {
      if (role === '$extensions') continue;
      if (data.$value) result.weights[role] = data.$value;
    }
  } else {
    // Kebab format: weights keyed by weight name (regular, medium, text-highlight)
    // Map them to roles based on convention
    const weightEntries = {};
    for (const [name, data] of Object.entries(fontWeightData)) {
      if (name === '$extensions') continue;
      if (data.$value) weightEntries[name.toLowerCase()] = data.$value;
    }
    // Assign: first weight → Heading default, second → Body default
    // In practice: "regular" for headings, "medium" or "regular" for body
    result.weights.Heading = weightEntries['regular'] || weightEntries['bold'] || Object.values(weightEntries)[0] || 'Regular';
    result.weights.Body = weightEntries['medium'] || weightEntries['regular'] || Object.values(weightEntries)[0] || 'Regular';
    if (weightEntries['text-highlight']) {
      result.weights.textHighlight = weightEntries['text-highlight'];
    }
  }

  // Font sizes — normalize from both formats
  const desktopSizes = normalizeFontSizes(desktopData[fontSizeKey] || {}, format);
  const mobileSizes = normalizeFontSizes(mobileData[fontSizeKey] || {}, format);

  for (const [name, desktopVal] of Object.entries(desktopSizes)) {
    result.sizes[name] = {
      desktop: desktopVal,
      mobile: mobileSizes[name] !== undefined ? mobileSizes[name] : desktopVal,
    };
  }

  // Line heights (explicit tokens — present in some exports)
  const desktopLineHeights = desktopData[lineHeightKey];
  const mobileLineHeights = mobileData[lineHeightKey];
  if (desktopLineHeights) {
    result.lineHeights = {};
    for (const [name, data] of Object.entries(desktopLineHeights)) {
      if (name === '$extensions') continue;
      if (data.$value === undefined) continue;
      const canonicalName = name.toUpperCase(); // h1 → H1
      result.lineHeights[canonicalName] = {
        desktop: data.$value,
        mobile: mobileLineHeights?.[name]?.$value || data.$value,
      };
    }
  }

  return result;
}

/**
 * Parse radius tokens from desktop and mobile data.
 * Returns: { 'radius-xs': { desktop, mobile }, ... }
 */
function parseRadius(desktopData, mobileData) {
  const result = {};
  for (const [name, data] of Object.entries(desktopData)) {
    if (name === '$extensions') continue;
    if (data.$value === undefined) continue;
    result[name] = {
      desktop: data.$value,
      mobile: mobileData[name]?.$value !== undefined ? mobileData[name].$value : data.$value,
    };
  }
  return result;
}

/**
 * Parse spacing tokens from desktop and mobile data.
 * Returns: { 'spacing-16': { desktop, mobile }, ... }
 */
function parseSpacing(desktopData, mobileData) {
  const result = {};
  for (const [name, data] of Object.entries(desktopData)) {
    if (name === '$extensions') continue;
    if (data.$value === undefined) continue;
    result[name] = {
      desktop: data.$value,
      mobile: mobileData[name]?.$value !== undefined ? mobileData[name].$value : data.$value,
    };
  }
  return result;
}

// ─── Font Downloader ──────────────────────────────────────────────────────────

/**
 * Download a Google Font and save as .woff2 files in public/fonts/{FontName}/
 * Returns an array of { filePath, fontWeight, fontStyle } for @font-face generation.
 */
async function downloadFont(fontName, weights = '400') {
  const fontsDir = join(ROOT, 'public', 'fonts', fontName.replace(/\s+/g, '_'));
  await mkdir(fontsDir, { recursive: true });

  const isVariable = weights.includes('..');
  const variableWeightRange = isVariable ? weights.replace('..', ' ') : null;

  const familyParam = `${fontName.replace(/\s+/g, '+')}:wght@${weights}`;
  const cssUrl = `https://fonts.googleapis.com/css2?family=${familyParam}&display=swap`;

  log(`Fetching CSS for ${fontName} from Google Fonts...`);

  const cssResponse = await fetch(cssUrl, {
    headers: { 'User-Agent': WOFF2_USER_AGENT },
  });

  if (!cssResponse.ok) {
    throw new Error(`Failed to fetch Google Fonts CSS for "${fontName}": ${cssResponse.status}`);
  }

  const cssText = await cssResponse.text();

  const fontFaces = [];
  const faceRegex = /@font-face\s*\{([^}]+)\}/g;
  let match;

  while ((match = faceRegex.exec(cssText)) !== null) {
    const block = match[1];

    const urlMatch = block.match(/url\((https:\/\/[^)]+\.woff2)\)/);
    const weightMatch = block.match(/font-weight:\s*(\d+(?:\s+\d+)?)/);
    const styleMatch = block.match(/font-style:\s*(\w+)/);
    const rangeMatch = block.match(/unicode-range:\s*([^;]+)/);

    if (urlMatch) {
      fontFaces.push({
        url: urlMatch[1],
        weight: weightMatch ? weightMatch[1] : '400',
        style: styleMatch ? styleMatch[1] : 'normal',
        unicodeRange: rangeMatch ? rangeMatch[1].trim() : null,
      });
    }
  }

  log(`Found ${fontFaces.length} font subsets for ${fontName}`);

  const downloaded = [];
  for (let i = 0; i < fontFaces.length; i++) {
    const face = fontFaces[i];
    const fileName = fontFaces.length === 1
      ? `${fontName.replace(/\s+/g, '-')}.woff2`
      : `${fontName.replace(/\s+/g, '-')}-subset-${i}.woff2`;
    const filePath = join(fontsDir, fileName);

    const fontResponse = await fetch(face.url);
    if (!fontResponse.ok) {
      console.warn(`  Warning: Failed to download ${face.url}`);
      continue;
    }

    const buffer = Buffer.from(await fontResponse.arrayBuffer());
    await writeFile(filePath, buffer);

    downloaded.push({
      fileName,
      dirName: fontName.replace(/\s+/g, '_'),
      weight: variableWeightRange || face.weight,
      style: face.style,
      unicodeRange: face.unicodeRange,
    });
  }

  log(`Downloaded ${downloaded.length} files to public/fonts/${fontName.replace(/\s+/g, '_')}/`);
  return downloaded;
}

// ─── File Generators ──────────────────────────────────────────────────────────

/**
 * Generate the @font-face CSS content for font.css
 */
function generateFontCss(fonts, _fontFileMap) {
  let css = '';

  for (const { name, role, files } of fonts) {
    css += `/* ${name} - ${role} Font */\n`;
    for (const file of files) {
      css += `@font-face {\n`;
      css += `    font-family: '${name}';\n`;
      css += `    src: url('/fonts/${file.dirName}/${file.fileName}') format('woff2');\n`;
      css += `    font-weight: ${file.weight};\n`;
      css += `    font-style: ${file.style};\n`;
      css += `    font-display: swap;\n`;
      if (file.unicodeRange) {
        css += `    unicode-range: ${file.unicodeRange};\n`;
      }
      css += `}\n\n`;
    }
  }

  return css.trimEnd() + '\n';
}

/**
 * Build the dynamic size mapping based on available typography sizes.
 * Maps token names to CSS variable names and tracks which are present.
 */
function buildSizeMapping(typographySizes) {
  // Core mapping — these are always checked
  const coreMapping = {
    'H1': { var: 'heading-1', lineHeightVar: true },
    'H2': { var: 'heading-2', lineHeightVar: true },
    'H3': { var: 'heading-3', lineHeightVar: false },
    'H4': { var: 'heading-4', lineHeightVar: false },
    'H5': { var: 'heading-5', lineHeightVar: false },
    'H6': { var: 'heading-6', lineHeightVar: false },
    'Body-L': { var: 'large', lineHeightVar: false },
    'Body-M': { var: 'medium', lineHeightVar: false },
    'Body-S': { var: 'small', lineHeightVar: false },
    'Body-XS': { var: 'extra-small', lineHeightVar: false },
    'Button-text': { var: 'button', lineHeightVar: false },
    'Button-in-header': { var: 'button-header', lineHeightVar: false },
    'Label': { var: 'label', lineHeightVar: false },
  };

  // Filter to only sizes that exist in the token data
  const mapping = {};
  for (const [tokenName, config] of Object.entries(coreMapping)) {
    if (typographySizes[tokenName]) {
      mapping[tokenName] = config;
    }
  }

  return mapping;
}

/**
 * Generate the @theme block content for tailwind.css
 */
function generateThemeBlock(palettes, semanticTokens, typography, config, radius, spacing) {
  const lines = [];

  lines.push('    /* Breakpoints */');
  lines.push('    --breakpoint-xs: 428px;');
  lines.push('    --breakpoint-sm: 640px;');
  lines.push('    --breakpoint-md: 768px;');
  lines.push('    --breakpoint-lg: 1024px;');
  lines.push('    --breakpoint-xl: 1280px;');
  lines.push('    --breakpoint-2xl: 1440px;');
  lines.push('    --breakpoint-3xl: 1800px;');
  lines.push('');

  // Primitive color palettes
  lines.push('    /* ── Primitive Color Palettes ── */');
  for (const [paletteName, shades] of Object.entries(palettes)) {
    const cssName = toKebab(paletteName);
    lines.push('');
    lines.push(`    /* ${paletteName} */`);

    const sortedShades = Object.entries(shades).sort((a, b) => {
      const numA = parseInt(a[0]) || 0;
      const numB = parseInt(b[0]) || 0;
      return numA - numB;
    });

    for (const [shade, hex] of sortedShades) {
      lines.push(`    --color-${cssName}-${shade}: ${hex};`);
    }
  }

  lines.push('');

  // Semantic color tokens
  if (semanticTokens.length > 0) {
    lines.push('    /* ── Semantic Color Tokens ── */');
    for (const { cssVar, hex } of semanticTokens) {
      lines.push(`    ${cssVar}: ${hex};`);
    }
    lines.push('');
  }

  // Typography
  lines.push('    /* ── Typography ── */');
  const headingWeight = resolveWeight(typography.weights.Heading);
  const bodyWeight = resolveWeight(typography.weights.Body);

  const sizeMapping = buildSizeMapping(typography.sizes);

  for (const [tokenName, mapping] of Object.entries(sizeMapping)) {
    const sizeData = typography.sizes[tokenName];
    if (!sizeData) continue;

    const isHeading = tokenName.startsWith('H') && /^H\d$/.test(tokenName);
    const weight = isHeading ? headingWeight : bodyWeight;
    const clampValue = generateClamp(sizeData.mobile, sizeData.desktop);

    lines.push('');
    lines.push(`    --font-size-${mapping.var}: ${clampValue};`);

    // Line height — use explicit token values if available, otherwise calculate/default
    if (typography.lineHeights && typography.lineHeights[tokenName]) {
      const lh = typography.lineHeights[tokenName];
      const lineHeightClamp = generateClamp(lh.mobile, lh.desktop);
      lines.push(`    --line-height-${mapping.var}: ${lineHeightClamp};`);
    } else if (mapping.lineHeightVar) {
      // For H1 and H2 without explicit line-height, generate as 1.15x
      const mobileLineHeight = Math.round(sizeData.mobile * 1.15);
      const desktopLineHeight = Math.round(sizeData.desktop * 1.15);
      const lineHeightClamp = generateClamp(mobileLineHeight, desktopLineHeight);
      lines.push(`    --line-height-${mapping.var}: ${lineHeightClamp};`);
    } else if (tokenName === 'Body-L') {
      lines.push(`    --line-height-${mapping.var}: 1.5;`);
    } else if (tokenName === 'Body-M') {
      lines.push(`    --line-height-${mapping.var}: 1.2;`);
    } else {
      lines.push(`    --line-height-${mapping.var}: normal;`);
    }

    lines.push(`    --font-weight-${mapping.var}: ${weight};`);
  }

  // Text-highlight sizes (if present)
  const thSizes = Object.entries(typography.sizes).filter(([k]) => k.startsWith('TH-'));
  if (thSizes.length > 0) {
    lines.push('');
    lines.push('    /* Text Highlight */');
    for (const [tokenName, sizeData] of thSizes) {
      const varName = toKebab(tokenName);
      const clampValue = generateClamp(sizeData.mobile, sizeData.desktop);
      lines.push(`    --font-size-${varName}: ${clampValue};`);
    }
  }

  // Radius
  if (radius && Object.keys(radius).length > 0) {
    lines.push('');
    lines.push('    /* ── Radius ── */');
    for (const [name, values] of Object.entries(radius)) {
      if (values.desktop === values.mobile) {
        lines.push(`    --${name}: ${pxToRem(values.desktop)};`);
      } else {
        lines.push(`    --${name}: ${generateClamp(values.mobile, values.desktop)};`);
      }
    }
  }

  // Spacing
  if (spacing && Object.keys(spacing).length > 0) {
    lines.push('');
    lines.push('    /* ── Spacing ── */');
    for (const [name, values] of Object.entries(spacing)) {
      if (values.desktop === values.mobile) {
        lines.push(`    --${name}: ${pxToRem(values.desktop)};`);
      } else {
        lines.push(`    --${name}: ${generateClamp(values.mobile, values.desktop)};`);
      }
    }
  }

  return lines.join('\n');
}

/**
 * Resolve weight string to CSS font-weight number
 */
function resolveWeight(weightStr) {
  if (!weightStr) return 400;
  const w = weightStr.toLowerCase();
  if (w === 'regular' || w === 'normal') return 400;
  if (w === 'medium') return 500;
  if (w === 'semibold' || w === 'semi bold') return 600;
  if (w === 'bold') return 700;
  if (w === 'light') return 300;
  if (w === 'thin') return 100;
  if (w === 'black' || w === 'extra bold') return 900;
  const num = parseInt(weightStr);
  if (!isNaN(num)) return num;
  return 400;
}

/**
 * Generate the full tailwind.css file content
 */
function generateTailwindCss(palettes, semanticTokens, typography, config, radius, spacing) {
  const headingFont = typography.fonts.Heading || 'sans-serif';
  const bodyFont = typography.fonts.Body || 'sans-serif';

  const themeContent = generateThemeBlock(palettes, semanticTokens, typography, config, radius, spacing);

  const sizeMapping = buildSizeMapping(typography.sizes);
  const utilityNames = Object.values(sizeMapping).map(m => m.var);

  let css = `@import "tailwindcss";
@import "tailwindcss-primeui";

@theme {
${themeContent}
}

`;

  // Generate text utilities
  for (const name of utilityNames) {
    css += `@utility text-${name} {\n`;
    css += `    font-size: var(--font-size-${name});\n`;
    css += `    line-height: var(--line-height-${name});\n`;
    css += `    font-weight: var(--font-weight-${name});\n`;
    css += `}\n\n`;
  }

  // Text-highlight utilities (if present)
  const thSizes = Object.entries(typography.sizes).filter(([k]) => k.startsWith('TH-'));
  if (thSizes.length > 0) {
    const thFont = typography.fonts.textHighlight;
    const thWeight = resolveWeight(typography.weights.textHighlight);
    for (const [tokenName] of thSizes) {
      const varName = toKebab(tokenName);
      css += `@utility text-${varName} {\n`;
      css += `    font-size: var(--font-size-${varName});\n`;
      css += `    line-height: normal;\n`;
      if (thFont) css += `    font-family: "${thFont}", serif;\n`;
      css += `    font-weight: ${thWeight};\n`;
      if (typography.weights.textHighlight?.toLowerCase().includes('italic')) {
        css += `    font-style: italic;\n`;
      }
      css += `}\n\n`;
    }
  }

  // Caption utility (always present)
  css += `@utility text-caption {\n`;
  css += `    font-size: var(--font-size-${sizeMapping['Body-S'] ? 'small' : 'medium'});\n`;
  css += `    line-height: var(--line-height-${sizeMapping['Body-S'] ? 'small' : 'medium'});\n`;
  css += `    font-weight: var(--font-weight-${sizeMapping['Body-S'] ? 'small' : 'medium'});\n`;
  css += `    font-style: italic;\n`;
  css += `}\n\n`;

  // Container utility
  css += `@utility container {\n`;
  css += `    margin-inline: auto;\n`;
  css += `    padding-inline: 1rem;\n`;
  css += `    @media (width >= theme(--breakpoint-sm)) {\n`;
  css += `    padding-inline: 2rem;\n`;
  css += `}\n`;
  css += `\n`;
  css += `    @media (width >= theme(--breakpoint-lg)) {\n`;
  css += `    padding-inline: 4rem;\n`;
  css += `}\n`;
  css += `}\n\n`;

  // Base styles
  css += `/* Base styles */\n`;
  css += `@layer base {\n`;
  css += `    html, body {\n`;
  css += `        font-family: "${bodyFont}", sans-serif;\n`;
  css += `    }\n\n`;
  css += `    h1, h2, h3, h4, h5, h6 {\n`;

  // Detect heading font type for fallback
  const headingFallback = detectFontFallback(headingFont);
  css += `        font-family: "${headingFont}", ${headingFallback};\n`;
  css += `    }\n\n`;

  const bodyMediumVar = sizeMapping['Body-M'] ? 'medium' : Object.values(sizeMapping)[0]?.var || 'medium';
  css += `    body {\n`;
  css += `        font-size: var(--font-size-${bodyMediumVar});\n`;
  css += `        line-height: var(--line-height-${bodyMediumVar});\n`;
  css += `        font-weight: var(--font-weight-${bodyMediumVar});\n`;
  css += `    }\n\n`;
  css += `    hr {\n`;
  css += `        @apply my-6;\n`;
  css += `    }\n\n`;
  css += `    ol {\n`;
  css += `        @apply pl-8;\n`;
  css += `        list-style: revert;\n`;
  css += `    }\n\n`;
  css += `    ul {\n`;
  css += `        @apply pl-8;\n`;
  css += `        list-style: revert;\n`;
  css += `    }\n\n`;
  css += `    a:not(.p-button) {\n`;
  css += `        @apply text-primary underline;\n`;
  css += `    }\n`;
  css += `}\n`;

  return css;
}

/**
 * Detect appropriate CSS font-family fallback for a Google Font name
 */
function detectFontFallback(fontName) {
  // Known decorative/display/handwriting fonts
  const decorative = ['calistoga', 'pacifico', 'lobster', 'dancing script', 'great vibes', 'sacramento'];
  const serif = ['cormorant', 'playfair', 'merriweather', 'lora', 'crimson', 'garamond', 'georgia', 'noto serif'];
  const mono = ['roboto mono', 'fira code', 'source code', 'jetbrains', 'courier'];

  const lower = fontName.toLowerCase();
  if (decorative.some(f => lower.includes(f))) return 'cursive';
  if (serif.some(f => lower.includes(f))) return 'serif';
  if (mono.some(f => lower.includes(f))) return 'monospace';
  return 'sans-serif';
}

/**
 * Generate the primevuePreset.js file content
 */
function generatePrimevuePreset(palettes, semanticTokens, typography, rawPrimitives, config) {
  const primaryPaletteName = config.primevue.primary;
  const secondaryPaletteName = config.primevue.secondary;
  const surfacePaletteName = config.primevue.surface;

  const primaryPalette = palettes[primaryPaletteName];
  const secondaryPalette = palettes[secondaryPaletteName];
  const surfacePalette = palettes[surfacePaletteName];

  if (!primaryPalette) throw new Error(`Primary palette "${primaryPaletteName}" not found in primitives`);
  if (!surfacePalette) throw new Error(`Surface palette "${surfacePaletteName}" not found in primitives`);

  // Find key shades
  const rawPrimary = rawPrimitives[primaryPaletteName] || {};
  const primaryKeyShade = findKeyShade(rawPrimary);

  // Find semantic hex values for text colors
  const semanticMap = {};
  for (const { cssVar, hex } of semanticTokens) {
    semanticMap[cssVar] = hex;
  }

  const textColor = semanticMap['--color-headings'] || semanticMap['--color-body'] || `{surface.700}`;
  const mutedColor = semanticMap['--color-placeholder'] || `{surface.500}`;

  function formatPalette(palette, indent = 6) {
    const pad = ' '.repeat(indent);
    const sorted = Object.entries(palette).sort((a, b) => {
      const numA = parseInt(a[0]) || 0;
      const numB = parseInt(b[0]) || 0;
      return numA - numB;
    });
    return sorted.map(([shade, hex]) => `${pad}${shade}: '${hex.toLowerCase()}',`).join('\n');
  }

  let js = `import {definePreset} from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

export const primevuePreset = definePreset(Aura, {
  semantic: {
    transitionDuration: '0.2s',
    focusRing: {
      width: '1px',
      style: 'solid',
      color: '{primary.color}',
      offset: '2px',
      shadow: 'none',
    },
    disabledOpacity: '0.6',
    iconSize: '1rem',
    anchorGutter: '2px',
    primary: {
${formatPalette(primaryPalette)}
    },`;

  if (secondaryPalette) {
    js += `
    secondary: {
${formatPalette(secondaryPalette)}
    },`;
  }

  js += `
    formField: {
      paddingX: '0.75rem',
      paddingY: '0.5rem',
      sm: {
        fontSize: '0.875rem',
        paddingX: '0.625rem',
        paddingY: '0.375rem',
      },
      lg: {
        fontSize: '1.125rem',
        paddingX: '0.875rem',
        paddingY: '0.625rem',
      },
      borderRadius: '{border.radius.md}',
      focusRing: {
        width: '0',
        style: 'none',
        color: 'transparent',
        offset: '0',
        shadow: 'none',
      },
      transitionDuration: '{transition.duration}',
    },
    list: {
      padding: '0.25rem 0.25rem',
      gap: '2px',
      header: {
        padding: '0.5rem 1rem 0.25rem 1rem',
      },
      option: {
        padding: '0.5rem 0.75rem',
        borderRadius: '{border.radius.sm}',
      },
      optionGroup: {
        padding: '0.5rem 0.75rem',
        fontWeight: '600',
      },
    },
    content: {
      borderRadius: '{border.radius.md}',
    },
    mask: {
      transitionDuration: '0.15s',
    },
    navigation: {
      list: {
        padding: '0.25rem 0.25rem',
        gap: '2px',
      },
      item: {
        padding: '0.5rem 0.75rem',
        borderRadius: '{border.radius.sm}',
        gap: '0.5rem',
      },
      submenuLabel: {
        padding: '0.5rem 0.75rem',
        fontWeight: '600',
      },
      submenuIcon: {
        size: '0.875rem',
      },
    },
    overlay: {
      select: {
        borderRadius: '{border.radius.md}',
        shadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
      },
      popover: {
        borderRadius: '{border.radius.md}',
        padding: '0.75rem',
        shadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
      },
      modal: {
        borderRadius: '{border.radius.xl}',
        padding: '1.25rem',
        shadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
      },
      navigation: {
        shadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
      },
    },
    colorScheme: {
      light: {
        surface: {
${formatPalette(surfacePalette, 10)}
        },
        primary: {
          color: '{primary.${primaryKeyShade}}',
          contrastColor: '#ffffff',
          hoverColor: '{primary.${parseInt(primaryKeyShade) + 100 <= 950 ? parseInt(primaryKeyShade) + 100 : primaryKeyShade}}',
          activeColor: '{primary.${parseInt(primaryKeyShade) + 200 <= 950 ? parseInt(primaryKeyShade) + 200 : primaryKeyShade}}',
        },
        highlight: {
          background: '{primary.50}',
          focusBackground: '{primary.100}',
          color: '{primary.700}',
          focusColor: '{primary.800}',
        },
        mask: {
          background: 'rgba(0,0,0,0.4)',
          color: '{surface.200}',
        },
        formField: {
          background: '{surface.0}',
          disabledBackground: '{surface.100}',
          filledBackground: '{surface.50}',
          filledHoverBackground: '{surface.50}',
          filledFocusBackground: '{surface.50}',
          borderColor: '{surface.300}',
          hoverBorderColor: '{surface.400}',
          focusBorderColor: '{primary.color}',
          invalidBorderColor: '{red.400}',
          color: '{surface.700}',
          disabledColor: '{surface.500}',
          placeholderColor: '{surface.500}',
          invalidPlaceholderColor: '{red.600}',
          floatLabelColor: '{surface.500}',
          floatLabelFocusColor: '{primary.600}',
          floatLabelActiveColor: '{surface.500}',
          floatLabelInvalidColor: '{form.field.invalid.placeholder.color}',
          iconColor: '{surface.400}',
          shadow: '0 0 #0000, 0 0 #0000, 0 1px 2px 0 rgba(18, 18, 23, 0.05)',
        },
        text: {
          color: '${textColor}',
          hoverColor: '{surface.800}',
          mutedColor: '${mutedColor}',
          hoverMutedColor: '{surface.600}',
        },
        content: {
          background: '{surface.0}',
          hoverBackground: '{surface.100}',
          borderColor: '{surface.200}',
          color: '{text.color}',
          hoverColor: '{text.hover.color}',
        },
        overlay: {
          select: {
            background: '{surface.0}',
            borderColor: '{surface.200}',
            color: '{text.color}',
          },
          popover: {
            background: '{surface.0}',
            borderColor: '{surface.200}',
            color: '{text.color}',
          },
          modal: {
            background: '{surface.0}',
            borderColor: '{surface.200}',
            color: '{text.color}',
          },
        },
        list: {
          option: {
            focusBackground: '{surface.100}',
            selectedBackground: '{highlight.background}',
            selectedFocusBackground: '{highlight.focus.background}',
            color: '{text.color}',
            focusColor: '{text.hover.color}',
            selectedColor: '{highlight.color}',
            selectedFocusColor: '{highlight.focus.color}',
            icon: {
              color: '{surface.400}',
              focusColor: '{surface.500}',
            },
          },
          optionGroup: {
            background: 'transparent',
            color: '{text.muted.color}',
          },
        },
        navigation: {
          item: {
            focusBackground: '{surface.100}',
            activeBackground: '{surface.100}',
            color: '{text.color}',
            focusColor: '{text.hover.color}',
            activeColor: '{text.hover.color}',
            icon: {
              color: '{surface.400}',
              focusColor: '{surface.500}',
              activeColor: '{surface.500}',
            },
          },
          submenuLabel: {
            background: 'transparent',
            color: '{text.muted.color}',
          },
          submenuIcon: {
            color: '{surface.400}',
            focusColor: '{surface.500}',
            activeColor: '{surface.500}',
          },
        },
      },
    },
  },
});
`;

  return js;
}

// ─── PrimeVue Config ──────────────────────────────────────────────────────────

/**
 * Extract palette name from a Figma alias reference.
 * e.g. "Orange/600🌟" → "Orange", "Green/900" → "Green"
 */
function extractPaletteFromAlias(aliasData) {
  const targetName = aliasData?.targetVariableName;
  if (!targetName) return null;
  const slashIndex = targetName.indexOf('/');
  if (slashIndex === -1) return null;
  return targetName.substring(0, slashIndex);
}

/**
 * Auto-detect PrimeVue palette mapping from semantic token alias data.
 * Reads Button/Primary → palette alias, Button/Secondary → palette alias,
 * and detects surface by name pattern or grayscale detection.
 */
function detectPrimevueConfig(semanticData, paletteNames, palettes) {
  let primary = null;
  let secondary = null;
  let surface = null;

  // Find the colour/color wrapper in semantic data
  const colourKey = Object.keys(semanticData).find(k => /^colou?r$/i.test(k) && typeof semanticData[k] === 'object' && !semanticData[k].$type);
  const colourData = colourKey ? semanticData[colourKey] : semanticData;

  // Look for Button/Primary and Button/Secondary aliases
  const buttonKey = Object.keys(colourData).find(k => k.toLowerCase() === 'button');
  if (buttonKey) {
    const buttonData = colourData[buttonKey];
    for (const [tokenName, tokenData] of Object.entries(buttonData)) {
      if (tokenName === '$extensions') continue;
      const nameLower = tokenName.toLowerCase();
      const alias = tokenData?.$extensions?.['com.figma.aliasData'];
      if (nameLower === 'primary' && alias) {
        primary = extractPaletteFromAlias(alias);
      } else if (nameLower === 'secondary' && alias) {
        secondary = extractPaletteFromAlias(alias);
      }
    }
  }

  // Detect surface palette by name pattern
  surface = paletteNames.find(n => /^(neutrals?|gray|grey|slate|zinc)$/i.test(n));

  // Fallback: detect grayscale palette (all shades have R ≈ G ≈ B)
  if (!surface) {
    for (const name of paletteNames) {
      if (name === primary || name === secondary) continue;
      const shades = palettes[name];
      const hexValues = Object.values(shades);
      const isGrayscale = hexValues.every(hex => {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return Math.abs(r - g) <= 5 && Math.abs(g - b) <= 5;
      });
      if (isGrayscale) {
        surface = name;
        break;
      }
    }
  }

  // Fallback for primary: use the first non-surface, non-secondary palette
  if (!primary) {
    primary = paletteNames.find(n => n !== surface && n !== secondary) || paletteNames[0];
  }

  // Fallback for surface: use the last palette
  if (!surface) {
    surface = paletteNames[paletteNames.length - 1];
  }

  return { primary, secondary, surface };
}

/**
 * Load existing config.json or auto-generate from token data.
 * Returns: { primevue: { primary, secondary, surface } }
 */
async function loadOrCreateConfig(paletteNames, palettes, semanticData) {
  const configPath = join(TOKENS_DIR, 'config.json');

  // Try to load existing config
  if (await fileExists(configPath)) {
    try {
      const config = JSON.parse(await readFile(configPath, 'utf-8'));
      if (config.primevue?.primary && config.primevue?.surface) {
        // Validate that configured palettes exist in the current token files
        const missing = [config.primevue.primary, config.primevue.surface, config.primevue.secondary]
          .filter(name => name && !paletteNames.includes(name));
        if (missing.length === 0) {
          log(`Loaded config from config.json`);
          return config;
        }
        log(`config.json palettes [${missing.join(', ')}] not found in tokens — auto-detecting...`);
      }
    } catch {
      // Ignore parse errors, will auto-detect
    }
  }

  // Auto-detect from semantic token alias data
  const detected = detectPrimevueConfig(semanticData, paletteNames, palettes);

  log(`Auto-detected: primary = ${detected.primary}, secondary = ${detected.secondary || 'none'}, surface = ${detected.surface}`);

  const config = {
    primevue: {
      primary: detected.primary,
      secondary: detected.secondary || null,
      surface: detected.surface,
    },
  };

  // Save for future runs
  await writeFile(configPath, JSON.stringify(config, null, 2) + '\n');
  log(`Saved config to config.json`);

  return config;
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n🎨 Figma Design Token Importer\n');

  // 1. Auto-discover files
  logSection('Scanning design-tokens/...');
  const discovered = await discoverFiles();

  // Report what was found
  if (discovered.primitives) log(`Primitives: ${discovered.primitives.file}`);
  else console.warn('  ⚠ No primitive color file detected');

  if (discovered.semantics) log(`Semantics:  ${discovered.semantics.file}`);
  else console.warn('  ⚠ No semantic token file detected');

  if (discovered.typography) log(`Typography: ${discovered.typography.desktop.file} / ${discovered.typography.mobile.file}`);
  else console.warn('  ⚠ No typography file detected');

  if (discovered.radius) log(`Radius:     ${discovered.radius.desktop.file} / ${discovered.radius.mobile.file}`);
  if (discovered.spacing) log(`Spacing:    ${discovered.spacing.desktop.file} / ${discovered.spacing.mobile.file}`);

  if (!discovered.primitives && !discovered.semantics && !discovered.typography) {
    throw new Error('No token files found in design-tokens/. Export Figma Variables to JSON and place them in this directory.');
  }

  // 2. Parse tokens
  logSection('Parsing tokens...');

  let palettes = {};
  let rawPrimitives = {};
  if (discovered.primitives) {
    rawPrimitives = discovered.primitives.data;
    palettes = parsePrimitives(rawPrimitives);
    log(`Palettes: ${Object.keys(palettes).join(', ')}`);
  }

  let semanticTokens = [];
  if (discovered.semantics) {
    // Config needed for semantics parsing (for palette name references)
    // We'll load/create config after we know the palette names
    semanticTokens = parseSemantics(discovered.semantics.data, {});
    log(`Semantic tokens: ${semanticTokens.length}`);
  }

  let typography = { fonts: {}, weights: {}, sizes: {}, lineHeights: null };
  if (discovered.typography) {
    typography = parseTypography(
      discovered.typography.desktop.data,
      discovered.typography.mobile.data,
    );
    log(`Font families: Heading = ${typography.fonts.Heading || 'not set'}, Body = ${typography.fonts.Body || 'not set'}`);
    if (typography.fonts.textHighlight) log(`Text highlight font: ${typography.fonts.textHighlight}`);
    log(`Typography sizes: ${Object.keys(typography.sizes).join(', ')}`);
    if (typography.lineHeights) log(`Explicit line-heights: ${Object.keys(typography.lineHeights).join(', ')}`);
  }

  let radius = null;
  if (discovered.radius) {
    radius = parseRadius(discovered.radius.desktop.data, discovered.radius.mobile.data);
    log(`Radius tokens: ${Object.keys(radius).join(', ')}`);
  }

  let spacing = null;
  if (discovered.spacing) {
    spacing = parseSpacing(discovered.spacing.desktop.data, discovered.spacing.mobile.data);
    log(`Spacing tokens: ${Object.keys(spacing).join(', ')}`);
  }

  // 3. Load or create PrimeVue config
  let config = { primevue: { primary: null, secondary: null, surface: null } };
  if (Object.keys(palettes).length > 0) {
    logSection('PrimeVue configuration...');
    config = await loadOrCreateConfig(Object.keys(palettes), palettes, discovered.semantics?.data || {});
  }

  // 4. Download fonts
  logSection('Downloading fonts...');
  const headingFont = typography.fonts.Heading;
  const bodyFont = typography.fonts.Body;
  const highlightFont = typography.fonts.textHighlight;

  const fontDownloads = []; // { name, role, files }

  if (headingFont) {
    try {
      const files = await downloadFont(headingFont, '400');
      fontDownloads.push({ name: headingFont, role: 'Heading', files });
    } catch (err) {
      console.warn(`  Warning: Could not download heading font "${headingFont}": ${err.message}`);
      console.warn(`  You'll need to download it manually and place in public/fonts/${headingFont.replace(/\s+/g, '_')}/`);
      fontDownloads.push({ name: headingFont, role: 'Heading', files: [] });
    }
  }

  if (bodyFont && bodyFont !== headingFont) {
    try {
      let files = [];
      try {
        files = await downloadFont(bodyFont, '200..900');
      } catch {
        files = await downloadFont(bodyFont, '300;400;500;600;700');
      }
      fontDownloads.push({ name: bodyFont, role: 'Body', files });
    } catch (err) {
      console.warn(`  Warning: Could not download body font "${bodyFont}": ${err.message}`);
      console.warn(`  You'll need to download it manually and place in public/fonts/${bodyFont.replace(/\s+/g, '_')}/`);
      fontDownloads.push({ name: bodyFont, role: 'Body', files: [] });
    }
  } else if (bodyFont && bodyFont === headingFont) {
    // Same font for heading and body — download variable weight range
    try {
      const files = await downloadFont(bodyFont, '200..900');
      // Replace the heading-only download with variable weight
      fontDownloads.length = 0;
      fontDownloads.push({ name: bodyFont, role: 'Heading & Body', files });
    } catch {
      // Keep the 400-weight heading download, it'll work for both
      log(`Using single-weight download for shared heading/body font`);
    }
  }

  if (highlightFont && highlightFont !== headingFont && highlightFont !== bodyFont) {
    try {
      const files = await downloadFont(highlightFont, '400;600;700');
      fontDownloads.push({ name: highlightFont, role: 'Text Highlight', files });
    } catch (err) {
      console.warn(`  Warning: Could not download text-highlight font "${highlightFont}": ${err.message}`);
      fontDownloads.push({ name: highlightFont, role: 'Text Highlight', files: [] });
    }
  }

  // 5. Generate and write font.css
  logSection('Updating font.css...');
  if (fontDownloads.length > 0 && fontDownloads.some(f => f.files.length > 0)) {
    const fontCss = generateFontCss(fontDownloads.filter(f => f.files.length > 0));
    await writeFile(join(ROOT, 'app', 'assets', 'css', 'font.css'), fontCss);
    log('font.css updated');
  } else {
    log('Skipped — no font families to write');
  }

  // 6. Generate and write tailwind.css
  logSection('Updating tailwind.css...');
  const tailwindCss = generateTailwindCss(palettes, semanticTokens, typography, config, radius, spacing);
  await writeFile(join(ROOT, 'app', 'assets', 'css', 'tailwind.css'), tailwindCss);
  log('tailwind.css updated');

  // 7. Generate and write primevuePreset.js
  if (config.primevue.primary && Object.keys(palettes).length > 0) {
    logSection('Updating primevuePreset.js...');
    const presetJs = generatePrimevuePreset(palettes, semanticTokens, typography, rawPrimitives, config);
    await writeFile(join(ROOT, 'primevue', 'primevuePreset.js'), presetJs);
    log('primevuePreset.js updated');
  } else {
    logSection('Skipping primevuePreset.js — no palettes configured');
  }

  // Done
  console.log('\n✅ Design tokens imported successfully!\n');
  console.log('Next steps:');
  console.log('  1. Run `npm run dev` to preview changes');
  console.log('  2. Check /dev/typography for fonts, type scale and PrimeVue component colors');
  console.log('');
}

main().catch((err) => {
  console.error('\n❌ Import failed:', err.message);
  process.exit(1);
});
