/* Baut den Web-Teil der Android-App: kopiert die Web-App nach www/ und
   setzt config.js auf Englisch + leere App. Aufruf: npm run build (in android-app/). */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(here, '..', '..');
const out = path.resolve(here, '..', 'www');
const FILES = ['index.html', 'styles.css', 'i18n.js', 'core.js', 'charts.js', 'muscles.js', 'app.js', 'manifest.webmanifest'];

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'icons'), { recursive: true });
for (const f of FILES) fs.copyFileSync(path.join(src, f), path.join(out, f));
for (const f of fs.readdirSync(path.join(src, 'icons'))) fs.copyFileSync(path.join(src, 'icons', f), path.join(out, 'icons', f));
fs.writeFileSync(path.join(out, 'config.js'), "window.APP = { lang: 'en', fresh: true, native: true };\n");

// Englische Texte im statischen HTML
const html = path.join(out, 'index.html');
fs.writeFileSync(html, fs.readFileSync(html, 'utf8')
  .replace('<html lang="de">', '<html lang="en">')
  .replace('Trainingslog mit Fortschrittsdiagrammen und Körpertracking', 'Workout log with progress charts and body tracking'));
console.log('www/ gebaut:', fs.readdirSync(out).join(', '));
