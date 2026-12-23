import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendModules = path.resolve(__dirname, '../../frontend/node_modules');
const require = createRequire(path.join(frontendModules, 'package.json'));

const React = require('react');
const ReactDOMServer = require('react-dom/server');
const { QRCodeSVG } = require('qrcode.react');

const url = process.argv[2] || 'https://kalaa-kathaa.vercel.app';
const svgStr = ReactDOMServer.renderToStaticMarkup(
  React.createElement(QRCodeSVG, { value: url, level: 'M', size: 256, marginSize: 2 })
);

const viewBoxMatch = svgStr.match(/viewBox="0 0 (\d+) (\d+)"/);
const size = viewBoxMatch ? parseInt(viewBoxMatch[1], 10) : 33;

// Extract filled module rectangles from QRCodeSVG's foreground <path d="...">
const paths = [...svgStr.matchAll(/<path[^>]*d="([^"]+)"/g)].map((m) => m[1]);
const fgPath = paths[paths.length - 1] || '';

const cells = [];
// Format emitted by qrcode.react: M2 2h7v1H2z or M24,2 h7v1H24z
const rectRe = /M(\d+)[,\s]+(\d+)\s*h(\d+)v1H\d+z/g;
let m;
while ((m = rectRe.exec(fgPath)) !== null) {
  const x = parseInt(m[1], 10);
  const y = parseInt(m[2], 10);
  const w = parseInt(m[3], 10);
  for (let dx = 0; dx < w; dx++) {
    cells.push([x + dx, y]);
  }
}

if (cells.length === 0) {
  throw new Error(`Failed to extract QR modules from SVG path: ${fgPath.slice(0, 120)}`);
}

process.stdout.write(JSON.stringify({ size, cells }));
