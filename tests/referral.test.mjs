import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { CHROME_STORE_URL } from '../assets/stores.mjs';

const locales = {
  es: ['', 'Ajustes → Mi plan y ayuda', '2 €/mes', '20 €'],
  en: ['en/', 'Settings → My plan and help', '€2/month', '€20'],
  fr: ['fr/', 'Réglages → Mon forfait et aide', '2 €/mois', '20 €'],
  de: ['de/', 'Einstellungen → Mein Tarif und Hilfe', '2 €/Monat', '20 €'],
  pt: ['pt/', 'Configurações → Meu plano e ajuda', '2 €/mês', '20 €'],
};

for (const [lang, [prefix, instructions, monthly, lifetime]] of Object.entries(locales)) {
  test(`${lang}: referral page uses the official listing and localized redemption details`, () => {
    const html = readFileSync(new URL(`../${prefix}r/index.html`, import.meta.url), 'utf8');
    for (const value of [CHROME_STORE_URL, instructions, monthly, lifetime]) {
      assert.ok(html.includes(value), value);
    }
    assert.match(html, /<button[^>]+id="copy-code"/);
    assert.match(html, /role="status"/);
    assert.equal([...html.matchAll(/data-referral-language/g)].length, 4);
    assert.match(html, /name="robots" content="noindex,follow"/);
    assert.match(html, /name="referrer" content="no-referrer"/);
  });

  test(`${lang}: referral page carries the localized discount banner, hidden until Stripe confirms it`, () => {
    const html = readFileSync(new URL(`../${prefix}r/index.html`, import.meta.url), 'utf8');
    assert.match(html, /<div class="offer" id="referral-offer" hidden/);
    for (const key of ['title', 'monthly-once', 'monthly-months', 'monthly-forever', 'lifetime', 'join', 'terms']) {
      assert.match(html, new RegExp(`data-${key}="[^"]+"`), key);
    }
    assert.match(html, /data-title="[^"]*\{percent\}[^"]*Difmeil Pro/);
    assert.match(html, /data-monthly-months="[^"]*\{n\}/);
    assert.match(html, /data-terms="[^"]*\{plans\}/);
  });
}
