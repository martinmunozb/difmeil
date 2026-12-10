import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import test from 'node:test';
const root = new URL('../', import.meta.url);
const origin = 'https://difmeil.com';
const store = 'https://chromewebstore.google.com/detail/difmeil/eojoffejiddgjbjgkkgkfhccgofjejad';
const directStore = 'https://chromewebstore.google.com/detail/eojoffejiddgjbjgkkgkfhccgofjejad';
const routes = {
  es: ['/guias/gestionar-varias-cuentas-gmail/', '/guias/notificaciones-varias-cuentas-gmail/'],
  en: ['/en/guides/manage-multiple-gmail-accounts/', '/en/guides/notifications-multiple-gmail-accounts/'],
  fr: ['/fr/guides/gerer-plusieurs-comptes-gmail/', '/fr/guides/notifications-plusieurs-comptes-gmail/'],
  de: ['/de/ratgeber/mehrere-gmail-konten-verwalten/', '/de/ratgeber/benachrichtigungen-mehrere-gmail-konten/'],
  pt: ['/pt/guias/gerenciar-varias-contas-gmail/', '/pt/guias/notificacoes-varias-contas-gmail/'],
};
const read = (file) => readFileSync(new URL(file.replace(/^\//, ''), root), 'utf8');
const titles = new Set();
test('localized sources retain complete sections, FAQs, comparisons and installation steps', () => {
  const english = JSON.parse(read('scripts/guides/en.json'));
  for (const lang of Object.keys(routes)) {
    const content = JSON.parse(read(`scripts/guides/${lang}.json`));
    assert.deepEqual(Object.keys(content.ui).sort(), Object.keys(english.ui).sort());
    assert.deepEqual(content.guides.map(g => g.key), ['inbox', 'notifications']);
    for (const [index, guide] of content.guides.entries()) {
      assert.deepEqual(guide.sections.map(s => s.id), english.guides[index].sections.map(s => s.id));
      for (const [n, section] of guide.sections.entries()) {
        const base = english.guides[index].sections[n].html;
        for (const tag of ['h2', 'h3', 'details', 'tr', 'li']) {
          if (guide.key === 'notifications' && section.id === 'faq' && tag === 'details') {
            assert.ok((section.html.match(/<details>/g) ?? []).length >= 7, lang);
            continue;
          }
          assert.equal((section.html.match(new RegExp(`<${tag}\\b`, 'g')) ?? []).length, (base.match(new RegExp(`<${tag}\\b`, 'g')) ?? []).length, `${lang}/${guide.key}/${section.id}: incomplete ${tag}`);
        }
        if (lang !== 'en') assert.notEqual(section.html, base, `${lang}: untranslated section`);
      }
    }
  }
});
for (const [lang, paths] of Object.entries(routes)) {
  for (const [index, path] of paths.entries()) {
    test(`${lang} guide ${index + 1}: localized static document, metadata and reciprocal language destinations`, () => {
      assert.ok(existsSync(new URL(path.slice(1) + 'index.html', root)), `missing ${path}`);
      const html = read(path + 'index.html');
      assert.match(html, new RegExp(`<html lang="${lang}">`));
      assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
      const title = html.match(/<title>(.*?)<\/title>/)[1];
      assert.ok(!titles.has(title)); titles.add(title);
      assert.match(html, /<meta name="description" content="[^"]{60,200}">/);
      assert.ok(html.includes(`rel="canonical" href="${origin + path}"`));
      assert.ok(html.includes(`property="og:url" content="${origin + path}"`));
      const alternates = Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map(m => [m[1], m[2]]));
      assert.equal(Object.keys(alternates).length, 6);
      for (const code of Object.keys(routes)) {
        assert.equal(alternates[code], origin + routes[code][index]);
        assert.ok(html.includes(`href="${routes[code][index]}" hreflang="${code}" lang="${code}"`), 'selector must link equivalent article');
      }
      assert.equal(alternates['x-default'], origin + routes.en[index]);
      assert.ok(html.includes(`href="${paths[1-index]}"`), 'missing related guide');
      assert.ok(read(lang === 'es' ? 'index.html' : `${lang}/index.html`).includes(`href="${path}"`), 'orphan page');
      assert.ok(read('sitemap.xml').includes(`<loc>${origin + path}</loc>`));
      assert.ok(read('llms.txt').includes(`](${origin + path})`));
      assert.match(html, /class="guide-hero-cta"/);
      assert.match(html, /src="\/assets\/product\/appearance.png" width="1280" height="800"/);
      assert.ok((html.match(/<details>/g) ?? []).length >= 5);
      assert.doesNotMatch(html, /\{\{|undefined|noindex|gtag\(|oppref|aggregateRating|FAQPage/);
      assert.doesNotMatch(html, /utm_/);
    });
    test(`${lang} guide ${index + 1}: links, article and breadcrumb structured data`, () => {
      assert.ok(existsSync(new URL(path.slice(1) + 'index.html', root)), `missing ${path}`);
      const html = read(path + 'index.html');
      const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
      assert.equal(ids.length, new Set(ids).size);
      for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
        const u = new URL(ref.replaceAll('&amp;', '&'), origin + path);
        if (u.hostname === 'chromewebstore.google.com') {
          assert.equal(u.href, path === routes.en[1] ? directStore : store);
        }
        if (u.origin !== origin) continue;
        const file = u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname;
        assert.ok(existsSync(new URL(file.slice(1), root)), `missing ${ref}`);
        if (u.hash) assert.ok(read(file).includes(`id="${decodeURIComponent(u.hash.slice(1))}"`), `missing fragment ${ref}`);
      }
      const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
      const article = graph['@graph'].find(d => d['@type'] === 'Article');
      const crumbs = graph['@graph'].find(d => d['@type'] === 'BreadcrumbList');
      assert.equal(article.inLanguage, lang);
      assert.equal(article.mainEntityOfPage, origin + path);
      const source = JSON.parse(read(`scripts/guides/${lang}.json`)).guides[index];
      assert.equal(article.headline, source.seoTitle ?? source.title);
      assert.equal(article.description, source.seoDescription ?? source.description);
      assert.equal(html.match(/<h1>(.*?)<\/h1>/)[1], source.title);
      assert.equal(crumbs.itemListElement.at(-1).item, origin + path);
      assert.equal(article.image, origin + '/assets/product/appearance.png');
    });
  }
}

test('notification guides link directly to per-account setup and duplicate-alert troubleshooting', () => {
  for (const [lang, paths] of Object.entries(routes)) {
    const html = read(paths[1] + 'index.html');
    assert.ok(html.indexOf('class="guide-answer"') < html.indexOf('class="guide-hero-image"'), lang);
    assert.match(html, /class="guide-answer"[\s\S]*?href="#one-account"[\s\S]*?href="#duplicate-alerts"/, lang);
    assert.match(html, /<section id="one-account"><h2>[\s\S]*?<li><strong>Android<\/strong>[\s\S]*?<\/ol><p>[^<]+<\/p><\/section>/, lang);
    assert.match(html, /<h3 id="duplicate-alerts">/, lang);
    assert.match(html, /<section id="setup">(?:(?!<\/section>)[\s\S])*?<p><a class="btn btn-primary" href="https:\/\/chromewebstore\.google\.com\//, lang);
    const date = html.match(/"dateModified": "(\d{4}-\d\d-\d\d)"/)?.[1];
    assert.equal(date, JSON.parse(read(`scripts/guides/${lang}.json`)).guides[1].dateModified, lang);
    assert.ok(html.includes(`<time datetime="${date}">`), lang);
  }
});

test('the English notification guide answers the main search intents in visible HTML', () => {
  const html = read(routes.en[1] + 'index.html');
  assert.match(html, /<section id="one-account"><h2>How to get Gmail notifications from only one account<\/h2>/);
  assert.match(html, /<h3 id="duplicate-alerts">How to stop duplicate Gmail notifications<\/h3>/);
  const title = 'Gmail Notifications for One or Multiple Accounts';
  const description = 'Turn on Gmail notifications for one account or several on desktop, Android or iPhone. Learn how to mute other accounts and stop duplicate alerts.';
  assert.ok(html.includes(`<title>${title}</title>`));
  assert.ok(html.includes('<h1>How to Set Up Gmail Notifications for One or More Accounts</h1>'));
  for (const property of ['property="og', 'name="twitter']) {
    assert.ok(html.includes(`<meta ${property}:title" content="${title}">`));
    assert.ok(html.includes(`<meta ${property}:description" content="${description}">`));
  }
  assert.ok(html.includes(`<meta name="description" content="${description}">`));
  const answer = html.match(/<div class="guide-answer">([\s\S]*?)<\/div>/)[1];
  for (const fragment of ['desktop', 'mobile', 'one-account', 'duplicate-alerts', 'setup']) {
    assert.ok(answer.includes(`href="#${fragment}"`), fragment);
  }
  assert.match(html, /class="guide-hero-cta"><a[^>]+>Install Difmeil for Free<\/a>/);
  assert.match(html, /<p class="guide-lead">[^<]*up to three Gmail accounts/);
  assert.match(html, /<summary>Can I turn on notifications for only one Gmail account\?<\/summary>/);
  assert.match(html, /<summary>Why am I getting duplicate Gmail notifications\?<\/summary>/);
  assert.ok((html.match(/<details>/g) ?? []).length >= 9);
});

test('the English homepage and the account guide serve distinct install and setup intents', () => {
  const home = read('en/index.html');
  const inbox = read(routes.en[0] + 'index.html');
  assert.match(home, /<title>Gmail Unified Inbox for Chrome \| Difmeil<\/title>/);
  assert.match(inbox, /<a href="https:\/\/jasonsavard\.com\/wiki\/Checker_Plus_for_Gmail/);
  assert.ok(inbox.includes(`href="${routes.en[1]}#duplicate-alerts"`));
});
