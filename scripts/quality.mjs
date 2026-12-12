// Control de calidad de BRICO web. Corre todo y falla si algo no cumple.
// Uso: npm run build && npm run check   (CHECK_SKIP=lighthouse para saltear Lighthouse)
import { spawn, execSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';

const PORT = 4329;
const BASE = `http://localhost:${PORT}`;
const PAGES = ['/', '/catalogo', '/producto/porta-manguera', '/lienzo', '/profesionales', '/nosotros', '/contacto', '/404.html'];
const WIDTHS = [360, 768, 1440];
const skip = (process.env.CHECK_SKIP || '').split(',');
const results = [];
const ok = (name, pass = true, detail = "") => { results.push({ name, pass, detail }); console.log(`${pass ? '✓' : '✗'} ${name}${detail ? ` · ${detail}` : ''}`); };
mkdirSync('reports/screens', { recursive: true });

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

// 1. Marca: solo colores y fuentes permitidos en el código fuente
{
  const brand = JSON.parse(readFileSync('scripts/brand.json', 'utf8'));
  const allowed = new Set([...brand.palette, ...brand.derived, ...(brand.materials || [])].map((c) => c.toUpperCase()));
  const bad = [];
  for (const f of walk('src')) {
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g)) if (!allowed.has(m[0].toUpperCase())) bad.push(`${f}: ${m[0]}`);
    for (const m of src.matchAll(/font-family:\s*([^;]+)/g)) if (!brand.fonts.some((x) => m[1].includes(x))) bad.push(`${f}: font ${m[1]}`);
  }
  ok('Marca: colores y tipografía', bad.length === 0, bad.slice(0, 5).join(' | '));
}

// 2. HTML válido
try { execSync('node_modules/.bin/html-validate dist/index.html dist/404.html', { stdio: 'pipe' }); ok('HTML válido'); }
catch (e) { ok('HTML válido', false, (e.stdout.toString() + e.stderr.toString()).split('\n').filter(Boolean).slice(0, 8).join(' ')); }

// 3. Peso de la página más pesada: su HTML + todo el CSS/JS + fuentes latinas woff2
{
  const files = walk('dist');
  const html = Math.max(...files.filter((f) => f.endsWith('.html')).map((f) => statSync(f).size));
  const shared = files.filter((f) => /\.(css|js)$/.test(f) || /latin-\d+-normal.*\.woff2$/.test(f)).reduce((s, f) => s + statSync(f).size, 0);
  const kb = (html + shared) / 1024;
  ok('Peso por página (HTML+CSS+JS+fuentes) < 300 KB', kb < 300, `${kb.toFixed(0)} KB`);
}

// Servidor local
const srv = spawn('npx', ['astro', 'preview', '--port', String(PORT)], { stdio: 'ignore' });
for (let i = 0; i < 60; i++) { try { await fetch(BASE); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
try {
  for (const path of PAGES) {
    const ctx = await browser.newContext(); const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('requestfailed', (r) => errors.push(`falló ${r.url()}`));
    page.on("response", (r) => r.status() >= 400 && !path.includes("404") && errors.push(`${r.status()} ${r.url()}`));

    for (const w of WIDTHS) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto(BASE + path, { waitUntil: 'networkidle' });
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      ok(`${path} @${w}px sin scroll horizontal`, over <= 0, over > 0 ? `${over}px de más` : '');
      const small = await page.evaluate(() => [...document.querySelectorAll('a,button,input,select,textarea')]
        .filter((el) => el.offsetParent && !el.classList.contains('skip'))
        .map((el) => (el.closest('label') && el.matches('input[type=checkbox],input[type=radio]') ? el.closest('label') : el))
        .map((el) => { const r = el.getBoundingClientRect(); return { t: el.textContent.trim().slice(0, 20), h: r.height, w: r.width }; })
        .filter((r) => r.h < 44 || r.w < 44));
      ok(`${path} @${w}px botones y links ≥ 44px`, small.length === 0, small.map((s) => `${s.t} ${s.w.toFixed(0)}×${s.h.toFixed(0)}`).join(', '));
      const tiny = await page.evaluate(() => [...document.querySelectorAll('body *')].filter((el) => el.childNodes.length && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(el).fontSize) < 13).length);
      ok(`${path} @${w}px texto ≥ 13px`, tiny === 0, tiny ? `${tiny} elementos` : '');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.screenshot({ path: `reports/screens/${path === '/' ? 'home' : path.replace(/\W/g, '')}-${w}.png`, fullPage: true });
      await page.emulateMedia({ reducedMotion: 'reduce' }); // animaciones de entrada terminadas: se evalúa el estado final
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      ok(`${path} @${w}px accesibilidad (axe)`, axe.violations.length === 0, axe.violations.map((v) => `${v.id}(${v.nodes.length})`).join(', '));
    }
    ok(`${path} sin errores de consola ni recursos rotos`, errors.length === 0, errors.slice(0, 3).join(' | '));

    // SEO básico
    const seo = await page.evaluate(() => ({
      title: document.title,
      desc: document.querySelector('meta[name=description]')?.content || '',
      h1: document.querySelectorAll('h1').length,
      lang: document.documentElement.lang,
      canon: !!document.querySelector('link[rel=canonical]'),
      og: !!document.querySelector('meta[property="og:image"]'),
      icon: !!document.querySelector('link[rel=icon]'),
    }));
    const seoBad = [];
    if (seo.title.length < 10 || seo.title.length > 60) seoBad.push(`título ${seo.title.length} car.`);
    if (seo.desc.length < 50 || seo.desc.length > 160) seoBad.push(`descripción ${seo.desc.length} car.`);
    if (seo.h1 !== 1) seoBad.push(`${seo.h1} h1`);
    if (!seo.lang) seoBad.push('sin lang');
    if (!seo.canon) seoBad.push('sin canonical');
    if (!seo.og) seoBad.push('sin imagen para compartir');
    if (!seo.icon) seoBad.push('sin favicon');
    ok(`${path} SEO y vista previa al compartir`, seoBad.length === 0, seoBad.join(', '));
    await ctx.close();
  }

  // Links internos
  try { execSync(`node_modules/.bin/linkinator ${BASE} --recurse --skip "^https?://(?!localhost)"`, { stdio: 'pipe' }); ok('Links internos sin romper'); }
  catch (e) { ok('Links internos sin romper', false, e.stdout.toString().split('\n').filter((l) => /\[(4|5)\d\d\]|BROKEN/.test(l)).slice(0, 5).join(' ')); }
  for (const f of ['/robots.txt', '/sitemap-index.xml', '/og.png', '/favicon.svg']) {
    const r = await fetch(BASE + f); ok(`Existe ${f}`, r.ok);
  }
} finally { await browser.close(); srv.kill(); }

// Lighthouse
if (!skip.includes('lighthouse')) {
  try { execSync('npx lhci autorun', { stdio: 'pipe', env: { ...process.env } }); ok('Lighthouse ≥ 95 en las 4 categorías y Core Web Vitals'); }
  catch (e) { ok('Lighthouse ≥ 95 en las 4 categorías y Core Web Vitals', false, (e.stdout?.toString() || '').split('\n').filter((l) => /✘|failure|expected/i.test(l)).slice(0, 8).join(' ')); }
}

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} controles OK`);
process.exit(failed.length ? 1 : 0);
