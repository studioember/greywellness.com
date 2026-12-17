// Validate the generated site, including reciprocal language links and crawl targets.
import { readdir, readFile, access } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const root = 'output/site';
const origin = 'https://greywellness.com';
const rateData = JSON.parse(await readFile('_data/rates.json', 'utf8'));
const locations = JSON.parse(await readFile('_data/locations.json', 'utf8'));
async function walk(dir) {
  const files = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(files.map(f => f.isDirectory() ? walk(join(dir, f.name)) : join(dir, f.name)))).flat();
}
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*["']([^"']*)["']/g)].map(m => [m[1], m[2]]));
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'g'))].map(m => attrs(m[0]));
const pages = new Map();
const fragments = [];
for (const path of (await walk(root)).filter(p => p.endsWith('.html'))) {
  const url = origin + path.slice(root.length).replace(/index\.html$/, '');
  const html = await readFile(path, 'utf8');
  assert.doesNotMatch(html, /googletagmanager\.com|google-analytics\.com|\bgtag\s*\(|\bdataLayer\b|googleadservices\.com|doubleclick\.net/i, `No Google Analytics or Ads tracking: ${url}`);
  if (url === origin + '/') continue; // Locale redirect, intentionally excluded from sitemap.
  const head = html.split('</head>')[0];
  const meta = tags(head, 'meta');
  const links = tags(head, 'link');
  assert.equal(links.filter(t => t.rel === 'canonical').length, 1, url);
  assert.equal(links.find(t => t.rel === 'canonical').href, url, url);
  assert.match(head, /<title>[^<]+<\/title>/, url);
  assert.ok(meta.find(t => t.name === 'description')?.content?.trim(), url);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `Exactly one H1: ${url}`);
  const noindex = meta.some(t => t.name === 'robots' && t.content.includes('noindex'));
  const alternates = links.filter(t => t.hreflang);
  assert.equal(new Set(alternates.map(t => t.hreflang)).size, alternates.length, `Duplicate hreflang: ${url}`);
  const lang = tags(html, 'html')[0].lang;
  assert.equal(alternates.find(t => t.hreflang === lang)?.href, url, url);
  assert.equal(meta.find(t => t.property === 'og:url')?.content, url, url);
  const image = meta.find(t => t.property === 'og:image')?.content;
  assert.ok(image?.startsWith(origin + '/'), `Social image: ${url}`);
  await access(root + new URL(image).pathname);
  const schemas = [];
  for (const match of html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const schema = JSON.parse(match[1]);
    schemas.push(...(schema['@graph'] ?? [schema]));
    const check = value => {
      if (!value || typeof value !== 'object') return;
      if (value.areaServed) assert.ok(value.areaServed.some(a => a.name === 'District of Columbia'), `DC missing in schema: ${url}`);
      Object.values(value).forEach(check);
    };
    check(schema);
  }
  const ids = new Set([...html.matchAll(/\sid=["']([^"']+)["']/g)].map(([, id]) => id));
  const resources = [...tags(html, 'a'), ...tags(html, 'img'), ...tags(html, 'link'), ...tags(html, 'script')];
  for (const tag of resources) {
    const target = tag.href || tag.src;
    if (!target) continue;
    const resolved = new URL(target, url);
    if (resolved.origin !== origin) continue;
    const path = decodeURI(resolved.pathname);
    await access(root + path + (path.endsWith('/') ? 'index.html' : ''));
    if (tag.href && resolved.hash.length > 1 && (path.endsWith('/') || path.endsWith('.html'))) {
      fragments.push({ from: url, to: origin + path.replace(/index\.html$/, ''), id: decodeURIComponent(resolved.hash.slice(1)) });
    }
  }
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
  const mainLinks = new Set(tags(main, 'a').map(a => a.href));
  pages.set(url, { alternates, lang, noindex, ids, schemas, meta, mainLinks, main });
}
for (const { from, to, id } of fragments) {
  assert.ok(pages.get(to)?.ids.has(id), `Missing fragment ${to}#${id} linked from ${from}`);
}
for (const [url, { alternates, lang, schemas, noindex }] of pages) {
  const home = `${origin}/${lang}/`;
  const trail = schemas.find(s => s['@type'] === 'BreadcrumbList')?.itemListElement;
  if (!noindex && url !== home) {
    assert.equal(trail?.[0].item, home, `Breadcrumb root: ${url}`);
    assert.equal(trail.at(-1).item, url, `Breadcrumb destination: ${url}`);
    for (const [index, crumb] of trail.entries()) {
      assert.equal(crumb.position, index + 1);
      assert.ok(crumb.name.trim() && pages.get(crumb.item)?.lang === lang, `Invalid breadcrumb: ${url}`);
    }
  }
  const article = schemas.find(s => s['@type'] === 'BlogPosting');
  if (article) {
    assert.equal(trail[1].item, home + 'blog/');
    assert.equal(trail[2].name, article.articleSection);
    assert.equal(article.publisher['@id'], origin + '/#practice');
    if (['Insomnia', 'Insomnio', 'Trauma', 'Anxiety', 'Ansiedad'].includes(article.articleSection)) {
      const { mainLinks } = pages.get(url);
      assert.ok(mainLinks.has(`/${lang}/locations/`), url);
      assert.ok(mainLinks.has(`/${lang}/pages/sleep/`), url);
      if (article.articleSection === 'Trauma') assert.ok(mainLinks.has(`/${lang}/pages/trauma/`), url);
    }
    if (article.author.name === 'Mónica Grey') {
      assert.equal(article.author['@id'], origin + '/#monica-grey');
      assert.equal(article.author.url, home + 'pages/about/');
    }
  }
  for (const alt of alternates) {
    assert.ok(pages.has(alt.href), `Missing alternate: ${alt.href}`);
    if (alt.hreflang !== 'x-default') {
      assert.equal(pages.get(alt.href).lang, alt.hreflang, url);
      assert.ok(pages.get(alt.href).alternates.some(a => a.hreflang === lang && a.href === url), `Nonreciprocal: ${url}`);
    }
  }
}
const sitemap = await readFile(root + '/sitemap.xml', 'utf8');
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)];
const listed = entries.map(m => m[1].match(/<loc>(.*?)<\/loc>/)[1]);
assert.equal(new Set(listed).size, listed.length, 'Duplicate sitemap URL');
assert.deepEqual(new Set(listed), new Set([...pages].filter(([, p]) => !p.noindex).map(([url]) => url)), 'Sitemap must cover every canonical content page');
for (const [, entry] of entries) {
  const url = entry.match(/<loc>(.*?)<\/loc>/)[1];
  const actual = tags(entry, 'xhtml:link').map(a => [a.hreflang, a.href]).sort();
  const expected = pages.get(url).alternates.map(a => [a.hreflang, a.href]).sort();
  assert.deepEqual(actual, expected, `Sitemap/head alternates differ: ${url}`);
}
for (const [en, es] of [
  ['category/anxiety', 'category/ansiedad'],
  ['category/insomnia', 'category/insomnio'],
  ['category/trauma', 'category/trauma'],
  ['posts/waking-up-at-3am', 'posts/despertarse-a-las-3-am'],
  ['posts/cbti-vs-sleep-medication', 'posts/tcc-i-vs-medicamentos-insomnio'],
]) {
  assert.equal(pages.get(`${origin}/en/blog/${en}/`).alternates.find(a => a.hreflang === 'es')?.href, `${origin}/es/blog/${es}/`);
}
for (const [lang, other] of [['en', 'es'], ['es', 'en']]) {
  const base = `${origin}/${lang}/`;
  const home = pages.get(base);
  assert.equal(home.alternates.find(a => a.hreflang === other)?.href, `${origin}/${other}/`);
  const sleepUrl = base + 'pages/sleep/';
  const sleep = pages.get(sleepUrl);
  const nightmares = lang === 'en' ? /nightmares?/i : /pesadillas/i;
  for (const page of [home, sleep]) {
    assert.match(page.meta.find(t => t.name === 'description').content, nightmares);
    assert.match(page.meta.find(t => t.property === 'og:title').content, nightmares);
  }
  const practice = home.schemas.find(s => s['@type'] === 'MedicalOrganization');
  const catalog = practice.hasOfferCatalog;
  const profile = pages.get(base + 'pages/about/').schemas.find(s => s['@type'] === 'ProfilePage');
  assert.equal(profile.inLanguage, lang);
  assert.equal(profile.mainEntity['@id'], origin + '/#monica-grey');
  assert.equal(profile.mainEntity.worksFor['@id'], practice['@id']);
  assert.deepEqual(profile.mainEntity, practice.founder);
  for (const path of ['pages/contact/', 'for-providers/']) {
    const point = pages.get(base + path).schemas.find(s => s.contactPoint).contactPoint;
    assert.equal(point.url, base + path);
    assert.deepEqual(point, practice.contactPoint.find(c => c.url === point.url));
    assert.deepEqual(point.availableLanguage, ['en', 'es']);
    assert.equal(point.telephone, practice.telephone);
    if (path === 'for-providers/') {
      assert.ok(point.faxNumber && !point.email, 'Referrals use phone and fax');
    } else {
      assert.equal(point.email, practice.email);
    }
  }
  for (const topic of ['anxiety', 'trauma']) {
    const url = base + 'pages/' + topic + '/';
    const { schemas } = pages.get(url);
    const page = schemas.find(s => s['@type'] === 'MedicalWebPage');
    const service = schemas.find(s => s['@type'] === 'Service');
    assert.equal(page.inLanguage, lang);
    assert.equal(page.mainEntity['@id'], service['@id']);
    assert.equal(service.provider.founder['@id'], practice.founder['@id']);
    assert.equal(catalog.itemListElement.find(o => o.itemOffered.url === url)?.itemOffered.name, service.name);
    assert.match(page.about.name, topic === 'trauma' ? /CPT/ : lang === 'en' ? /CBT/ : /TCC/);
  }
  const rates = pages.get(base + 'rates/');
  const offers = rates.schemas.find(s => s.makesOffer).makesOffer;
  const ratesHtml = await readFile(`${root}/${lang}/rates/index.html`, 'utf8');
  const rows = [...ratesHtml.matchAll(/<div\s+id="([^"]+)"[^>]*>\s*<dt\b([\s\S]*?)<\/dt>\s*<dd[^>]*>\s*\$(\d+)\s*<\/dd>/g)];
  assert.ok(rows.length > 0 && rows.length === offers.length, `One offer per fee: ${lang}`);
  for (const [, id, label, price] of rows) {
    const offer = offers.find(o => o.url === base + 'rates/#' + id);
    assert.equal(offer.price, Number(price), id);
    assert.equal(offer.priceCurrency, 'USD');
    assert.ok(label.includes(offer.itemOffered.serviceType), id);
  }
  const medicalPage = sleep.schemas.find(s => s['@type'] === 'MedicalWebPage');
  for (const [anchor, topic] of [['cbt-i', /insomni/i], ['cbt-n', nightmares]]) {
    const url = sleepUrl + '#' + anchor;
    const service = sleep.schemas.find(s => s['@type'] === 'Service' && s.url === url);
    assert.ok(service && sleep.ids.has(anchor), `Missing sleep service or section: ${url}`);
    assert.match(service.name, topic);
    assert.deepEqual(catalog.itemListElement.find(o => o.itemOffered.url === url)?.itemOffered, service);
    const condition = medicalPage.about.find(c => topic.test(c.name));
    assert.equal(condition?.possibleTreatment.name, service.name, url);
  }
  const faq = pages.get(base + 'pages/faq/').schemas.find(s => s['@type'] === 'FAQPage');
  assert.match(faq.mainEntity.find(q => nightmares.test(q.name))?.acceptedAnswer.text, /CBT-N/);
  const policy = rateData[lang].paymentPolicy;
  assert.match(policy, lang === 'en' ? /select insurance plans in Maryland/ : /algunos planes de seguro médico en Maryland/);
  assert.match(policy, lang === 'en' ? /current participation and active coverage/ : /participando en tu plan y que tu cobertura está activa/);
  assert.match(policy, lang === 'en' ? /Verification of benefits does not guarantee payment/ : /verificación de beneficios no garantiza el pago/);
  assert.match(policy, lang === 'en'
    ? /Virginia, Washington, DC, and Florida are private pay/
    : /Virginia, Washington, DC y Florida son de pago particular/);
  assert.ok(faq.mainEntity.some(q => q.acceptedAnswer.text === policy), `FAQ payment policy: ${lang}`);
  assert.equal(rates.schemas.find(s => s.makesOffer).description, policy);
  assert.ok(rates.meta.find(t => t.name === 'description').content.includes(policy));
  const directory = base + 'locations/';
  const index = pages.get(directory);
  assert.equal(index?.noindex, false, directory);
  assert.ok(index.main.includes(policy), directory);
  for (const field of ['lead', 'question', 'answer', 'local']) {
    const unique = new Set(locations.map(area => area[lang][field].replaceAll(area.name.split(',')[0], '')));
    assert.equal(unique.size, locations.length, `Repeated location ${field} in ${lang}`);
  }
  for (const area of locations) {
    const url = directory + area.slug + '/';
    const page = pages.get(url);
    assert.ok(index.mainLinks.has(new URL(url).pathname), `Missing directory link: ${url}`);
    assert.equal(page?.noindex, false, url);
    assert.equal(page.alternates.find(a => a.hreflang === other)?.href, url.replace(`/${lang}/`, `/${other}/`));
    assert.equal(page.schemas.find(s => s['@type'] === 'BreadcrumbList').itemListElement[1].item, directory);
    const medical = page.schemas.find(s => s['@type'] === 'MedicalWebPage');
    assert.equal(medical.spatialCoverage.name, area.name);
    assert.equal(medical.mainEntity['@id'], page.schemas.find(s => s['@type'] === 'Service')['@id']);
    assert.equal(page.meta.find(t => t.name === 'description').content, area[lang].lead);
    for (const text of [area.name, area[lang].question, area[lang].answer, area[lang].local, policy]) {
      assert.ok(text && page.main.includes(text), `Missing location content: ${url}`);
    }
    assert.ok(page.mainLinks.has(area.url) && page.mainLinks.has('#contact-form'), url);
    assert.ok(page.ids.has(`gf-contact-${lang}-form`), `Missing consultation form: ${url}`);
  }
  for (const path of ['', 'pages/faq/', 'rates/', 'for-providers/']) {
    const html = await readFile(`${root}/${lang}/${path}index.html`, 'utf8');
    const body = html.split('</head>')[1].replace(/<script\b[\s\S]*?<\/script>/g, '');
    assert.ok(body.includes(policy), `Missing payment policy on ${base}${path}`);
    assert.doesNotMatch(body, /is a private-pay practice|es una práctica de pago particular/);
  }
}
for (const file of ['llms.txt', 'llms-full.txt']) {
  const content = await readFile(`${root}/${file}`, 'utf8');
  assert.ok(content.includes('Washington, DC'));
  assert.match(content, /CBT-N/);
  for (const lang of ['en', 'es']) {
    assert.ok(content.includes(`${origin}/${lang}/pages/sleep/#cbt-n`), file);
    assert.ok(content.includes(rateData[lang].paymentPolicy), `Missing ${lang} payment policy in ${file}`);
  }
  for (const match of content.matchAll(/https:\/\/greywellness\.com\/[^\s)]+/g)) {
    const { pathname: path, hash } = new URL(match[0]);
    if (hash) assert.ok(pages.get(origin + path)?.ids.has(hash.slice(1)), match[0]);
    await access(root + path + (path.endsWith('/') ? 'index.html' : ''));
  }
}
assert.match(await readFile(root + '/robots.txt', 'utf8'), /Sitemap: https:\/\/greywellness\.com\/sitemap.xml/);
console.log(`SEO checks passed for ${pages.size} pages: metadata, H1s, JSON-LD, bilingual sleep treatments, DC service areas, local targets, reciprocal translations, sitemap, and AI context links.`);
