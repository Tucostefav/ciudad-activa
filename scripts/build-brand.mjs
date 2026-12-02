// Genera las imágenes base de la marca CiudadActiva a partir del logo vectorial.
// Salida:
//   resources/   -> entradas de @capacitor/assets (ícono y splash de Android)
//   resources/store/ -> imágenes para la ficha de Google Play
//   src/assets/icon/favicon.png -> ícono de la web
// Uso: npm run brand
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

// Archivo JavaScript: los tipos se documentan con JSDoc
const PRIMARY = '#1565c0';
const PRIMARY_DARK = '#0d47a1';
const PRIMARY_LIGHT = '#1e88e5';
const ACCENT = '#00897b';
const SPLASH_DARK = '#0f1b2d';

/**
 * Pin de ubicación con edificios, dibujado en un lienzo de 1024 px.
 * Su centro visual queda en (512, 515).
 * @type {string}
 */
const PIN = `
  <path d="M512 860 C430 760 252 600 252 430 A260 260 0 1 1 772 430 C772 600 594 760 512 860 Z" fill="#ffffff"/>
  <rect x="380" y="400" width="80" height="140" rx="6" fill="${PRIMARY}"/>
  <rect x="470" y="300" width="85" height="240" rx="6" fill="${ACCENT}"/>
  <rect x="565" y="370" width="80" height="170" rx="6" fill="${PRIMARY}"/>
  <rect x="360" y="540" width="305" height="22" rx="11" fill="${PRIMARY_DARK}"/>
  <g fill="#ffffff">
    <rect x="398" y="425" width="18" height="22" rx="3"/><rect x="424" y="425" width="18" height="22" rx="3"/>
    <rect x="398" y="465" width="18" height="22" rx="3"/><rect x="424" y="465" width="18" height="22" rx="3"/>
    <rect x="490" y="330" width="18" height="22" rx="3"/><rect x="517" y="330" width="18" height="22" rx="3"/>
    <rect x="490" y="372" width="18" height="22" rx="3"/><rect x="517" y="372" width="18" height="22" rx="3"/>
    <rect x="490" y="414" width="18" height="22" rx="3"/><rect x="517" y="414" width="18" height="22" rx="3"/>
    <rect x="490" y="456" width="18" height="22" rx="3"/><rect x="517" y="456" width="18" height="22" rx="3"/>
    <rect x="583" y="395" width="18" height="22" rx="3"/><rect x="609" y="395" width="18" height="22" rx="3"/>
    <rect x="583" y="437" width="18" height="22" rx="3"/><rect x="609" y="437" width="18" height="22" rx="3"/>
    <rect x="583" y="479" width="18" height="22" rx="3"/><rect x="609" y="479" width="18" height="22" rx="3"/>
  </g>`;

/** @type {string} */
const GRADIENT = `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${PRIMARY_LIGHT}"/>
      <stop offset="1" stop-color="${PRIMARY_DARK}"/>
    </linearGradient>
  </defs>`;

/**
 * Coloca el pin centrado en (cx, cy) con la escala indicada.
 * @param {number} cx
 * @param {number} cy
 * @param {number} scale
 * @returns {string}
 */
function placePin(cx, cy, scale) {
  return `<g transform="translate(${cx} ${cy}) scale(${scale}) translate(-512 -515)">${PIN}</g>`;
}

/**
 * Lienzo SVG con el contenido indicado.
 * @param {number} width
 * @param {number} height
 * @param {string} content
 * @returns {string}
 */
function svg(width, height, content) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${content}</svg>`;
}

/**
 * Convierte un SVG en PNG.
 * @param {string} source
 * @param {string} output
 * @param {number} [size] lado final en px; si no se indica se usa el tamaño del SVG
 * @returns {Promise<void>}
 */
async function render(source, output, size) {
  const image = sharp(Buffer.from(source));
  await (size ? image.resize(size, size) : image).png().toFile(output);
  console.log(`Generated ${output}`);
}

const iconOnly = svg(1024, 1024, `${GRADIENT}<rect width="1024" height="1024" fill="url(#bg)"/>${placePin(512, 512, 0.78)}`);
// @capacitor/assets ya reduce el primer plano a la zona segura (66 % central), por eso va a tamaño completo
const iconForeground = svg(1024, 1024, placePin(512, 512, 0.78));
const iconBackground = svg(1024, 1024, `${GRADIENT}<rect width="1024" height="1024" fill="url(#bg)"/>`);
const splash = svg(2732, 2732, `<rect width="2732" height="2732" fill="${PRIMARY}"/>${placePin(1366, 1366, 1)}`);
const splashDark = svg(2732, 2732, `<rect width="2732" height="2732" fill="${SPLASH_DARK}"/>${placePin(1366, 1366, 1)}`);
const featureGraphic = svg(
  1024,
  500,
  `${GRADIENT}<rect width="1024" height="500" fill="url(#bg)"/>${placePin(250, 250, 0.5)}
  <text x="470" y="235" font-family="Roboto, Arial, sans-serif" font-size="78" font-weight="700" fill="#ffffff">CiudadActiva</text>
  <text x="472" y="300" font-family="Roboto, Arial, sans-serif" font-size="34" fill="#e3f2fd">Reporta incidencias de tu ciudad</text>`,
);

mkdirSync('resources/store', { recursive: true });

await render(iconOnly, 'resources/icon-only.png');
await render(iconForeground, 'resources/icon-foreground.png');
await render(iconBackground, 'resources/icon-background.png');
await render(splash, 'resources/splash.png');
await render(splashDark, 'resources/splash-dark.png');
await render(iconOnly, 'resources/store/play-icon-512.png', 512);
await render(featureGraphic, 'resources/store/feature-graphic.png');
await render(iconOnly, 'src/assets/icon/favicon.png', 64);
