import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const root = 'output/site';
const locations = JSON.parse(await readFile('_data/locations.json', 'utf8'));
for (const lang of ['en', 'es']) {
  const html = await readFile(`${root}/${lang}/for-providers/index.html`, 'utf8');
  assert.doesNotMatch(html, /googletagmanager|google-analytics|gtag\(|dataLayer|facebook\.net|verified-seal\.js|fonts\.googleapis|fonts\.gstatic/i, `${lang}: no tracking or remote font resources`);
  assert.doesNotMatch(html, /<(form|iframe|input|textarea)\b/i, `${lang}: no patient data collection`);
  const resources = [...html.matchAll(/<(?:script|img|link)\b[^>]*>/gi)].map(m => m[0]).filter(tag => !/rel="(?:canonical|alternate)"/.test(tag)).join('\n');
  assert.doesNotMatch(resources, /(?:src|href)=["'](?:https?:)?\/\//i, `${lang}: no automatic third-party resources`);
  assert.match(html, /name="referrer"\s+content="no-referrer"/);
  assert.match(html, /connect-src 'none'/);
  assert.match(html, /form-action 'none'/);
  assert.match(html, /frame-src 'none'/);
  assert.match(html, new RegExp(`rel="canonical"\\s+href="https://greywellness.com/${lang}/for-providers/"`));
  const other = lang === 'en' ? 'es' : 'en';
  assert.match(html, new RegExp(`hreflang="${other}"\\s+href="https://greywellness.com/${other}/for-providers/"`));
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.match(html, /tel:\+12402038879/);
  assert.match(html, /Washington, DC/);
  assert.match(html, /fax/i);
  assert.match(html, /\(240\) 627-2513/, 'Referral page includes the fax number');
  const form = lang === 'en' ? 'grey-wellness-provider-referral.pdf' : 'grey-wellness-formulario-de-referido.pdf';
  const formUrl = `/assets/downloads/${form}`;
  assert.ok(html.includes(`href="${formUrl}" download`), 'Referral page links to the downloadable form');
  assert.equal((await readFile(`${root}${formUrl}`)).subarray(0, 5).toString(), '%PDF-');
  assert.match(html, /class="referral-print-only referral-website"/);
  assert.match(html, /src="\/assets\/img\/website-qr\.png"/);
  assert.match(html, /href="https:\/\/greywellness\.com">https:\/\/greywellness\.com<\/a>/);
  assert.match(html, /assets\/css\/referrals\.css/);
  assert.match(html, /hosting|alojamiento/);
  assert.match(html, /private pay|pago particular/);
  assert.match(html, /No referral fees|No hay pagos por referidos/);
  const guide = `/${lang}/for-providers/`;
  assert.ok(html.includes(`href="${guide}" aria-current="page"`), 'Current guide marked in menu');
  assert.match(html, /Primary care|Atención primaria/);
  assert.match(html, /Sleep medicine|Medicina del sueño/);
  assert.match(html, /Psychiatry and psychotherapy|Psiquiatría y psicoterapia/);
  const routes = ['pages/sleep', 'pages/trauma', 'pages/anxiety', ...locations.map(area => 'locations/' + area.slug)];
  for (const route of routes) {
    const page = await readFile(`${root}/${lang}/${route}/index.html`, 'utf8');
    const main = page.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
    const link = main?.indexOf(`href="${guide}"`);
    assert.ok(link >= 0 && link < main.indexOf('id="contact-form"'), `Missing referral link before patient form on ${lang}/${route}`);
  }
  for (const file of ['llms.txt', 'llms-full.txt']) {
    assert.ok((await readFile(`${root}/${file}`, 'utf8')).includes('https://greywellness.com' + guide), file);
  }
  const home = await readFile(`${root}/${lang}/index.html`, 'utf8');
  assert.ok(home.match(/<nav\b[\s\S]*?<\/nav>/)?.[0].includes(`href="${guide}"`), 'Guide in main menu');
  assert.match(home, new RegExp(`href="/${lang}/for-providers/"`), 'Discoverable from footer');
  assert.match(home, new RegExp(`href="/${lang}/for-providers/"[^>]*>Fax: 240-627-2513</a>`), 'Footer fax links to the matching referral page');
  assert.match(await readFile(`${root}/sitemap.xml`, 'utf8'), new RegExp(`https://greywellness.com/${lang}/for-providers/`));
}
const css = await readFile(`${root}/assets/css/referrals.css`, 'utf8');
assert.ok((await readFile(`${root}/assets/img/website-qr.png`)).length > 0, 'Website QR asset is included');
assert.match(css, /@media print/);
assert.match(css, /break-inside: avoid/);
console.log('Referral checks passed: both languages, privacy boundaries, fax number and footer links, print support, discovery, and metadata.');
