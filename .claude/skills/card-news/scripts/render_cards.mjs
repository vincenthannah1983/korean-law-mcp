#!/usr/bin/env node
// 카드뉴스 렌더러: JSON 덱 또는 HTML 파일 → 카드마다 1080x1350 PNG 한 장.
//
// 사용:
//   node render_cards.mjs <deck.json | cards.html> --out <폴더> [--font-dir <폴더>] [--selector .card] [--allow-overflow]
//
// --font-dir: 한글 글꼴이 있는 폴더. 두 형식을 받는다.
//   1) fontsource 패키지 폴더(예: node_modules/@fontsource/noto-sans-kr). 400.css, 700.css 같은 굵기별 CSS를 읽는다.
//   2) .woff2/.woff/.ttf/.otf 파일이 들어 있는 폴더. 'CardFont' 이름으로 @font-face를 만든다.
//   생략하면 시스템 글꼴만 쓴다. 한글 글꼴이 없는 환경에서는 네모(두부)로 찍히므로 경고를 낸다.
//
// 결과: <out>/card-01.png ... 와 편집용 <out>/cards.html (JSON 입력일 때).
// 종료 코드: 0 정상, 1 입력·실행 오류, 2 글자 넘침 또는 한글 글꼴 미적용.

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const W = 1080, H = 1350;
const here = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE = path.join(here, '..', 'assets', 'card-template.html');
const CDN_FONT = 'https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-kr@5';

function parseArgs(argv) {
  const a = { selector: '.card', allowOverflow: false };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--out') a.out = argv[++i];
    else if (k === '--font-dir') a.fontDir = argv[++i];
    else if (k === '--selector') a.selector = argv[++i];
    else if (k === '--allow-overflow') a.allowOverflow = true;
    else if (k === '-h' || k === '--help') a.help = true;
    else rest.push(k);
  }
  a.input = rest[0];
  return a;
}

const DEFAULT_THEME = {
  font: "'Noto Sans KR', 'Pretendard', 'CardFont', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",
  bg: '#F7F5F0', text: '#1D1D1F', muted: '#8A8A8E', accent: '#2F5BEA', accentText: '#FFFFFF',
  coverBg: '#1D1D1F', coverText: '#FFFFFF',
  margin: '96px', coverSize: '104px', headlineSize: '72px', bodySize: '40px', kickerSize: '32px', smallSize: '26px',
  handle: '',
};

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// **강조** → 강조색. 그 밖의 마크업은 받지 않는다.
const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<span class="hl">$1</span>');
const kebab = (k) => k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());

const ROLE_CLASS = { cover: 'cover', '표지': 'cover', body: 'body', '본문': 'body', summary: 'summary', '정리': 'summary', cta: 'cta', '저장·팔로우': 'cta', '유도': 'cta' };

function fontCss(fontDir) {
  if (!fontDir) return { css: '', families: [] };
  const dir = path.resolve(fontDir);
  if (!fs.existsSync(dir)) throw new Error(`글꼴 폴더가 없다: ${dir}`);
  const base = pathToFileURL(dir).href + '/';
  const weightCss = fs.readdirSync(dir).filter((f) => /^\d00\.css$/.test(f)).sort();
  if (weightCss.length) {
    const want = weightCss.filter((f) => ['400.css', '500.css', '700.css', '800.css'].includes(f));
    const use = want.length ? want : weightCss;
    const css = use.map((f) => fs.readFileSync(path.join(dir, f), 'utf8').replace(/url\(\.\//g, `url(${base}`)).join('\n');
    const families = [...new Set([...css.matchAll(/font-family:\s*'([^']+)'/g)].map((m) => m[1]))];
    return { css, families };
  }
  const files = fs.readdirSync(dir).filter((f) => /\.(woff2?|ttf|otf)$/i.test(f));
  if (!files.length) throw new Error(`글꼴 폴더에 CSS도 글꼴 파일도 없다: ${dir}`);
  const fmt = { woff2: 'woff2', woff: 'woff', ttf: 'truetype', otf: 'opentype' };
  const weightOf = (f) => (/variable/i.test(f) ? '100 900' : /black|heavy/i.test(f) ? 900 : /extrabold/i.test(f) ? 800 : /bold/i.test(f) && !/semi/i.test(f) ? 700 : /semibold/i.test(f) ? 600 : /medium/i.test(f) ? 500 : /light/i.test(f) ? 300 : 400);
  const css = files.map((f) => `@font-face{font-family:'CardFont';font-weight:${weightOf(f)};src:url(${base}${encodeURIComponent(f)}) format('${fmt[f.split('.').pop().toLowerCase()]}');}`).join('\n');
  return { css, families: ['CardFont'] };
}

function buildHtml(deck, font, forEditing) {
  const theme = { ...DEFAULT_THEME, ...(deck.theme || {}) };
  if (font.families.length && !(deck.theme && deck.theme.font)) {
    theme.font = font.families.map((f) => `'${f}'`).join(', ') + ', ' + DEFAULT_THEME.font;
  }
  const vars = Object.entries(theme).filter(([k]) => k !== 'handle').map(([k, v]) => `  --${kebab(k)}: ${v};`).join('\n');
  const total = deck.cards.length;
  const cards = deck.cards.map((c, i) => {
    const role = ROLE_CLASS[c.role] || 'body';
    const paras = (Array.isArray(c.body) ? c.body : String(c.body ?? '').split(/\n+/)).filter((p) => String(p).trim());
    return `<section class="card ${role}" data-index="${i + 1}">
  ${c.kicker ? `<div class="kicker">${inline(c.kicker)}</div>` : ''}
  <h1 class="headline">${inline(c.headline).replace(/\n/g, '<br>')}</h1>
  ${paras.length ? `<div class="body">${paras.map((p) => `<p>${inline(p)}</p>`).join('')}</div>` : ''}
  ${theme.handle ? `<div class="handle">${esc(theme.handle)}</div>` : ''}
  <div class="page">${i + 1} / ${total}</div>
</section>`;
  }).join('\n');
  const tpl = fs.readFileSync(TEMPLATE, 'utf8');
  const link = forEditing
    ? ['400', '700', '800'].map((w) => `<link rel="stylesheet" href="${CDN_FONT}/${w}.css">`).join('\n')
    : '';
  return tpl
    .replace('{{TITLE}}', esc(deck.title || '카드뉴스'))
    .replace('{{FONT_LINK}}', link)
    .replace('{{FONT_CSS}}', forEditing ? '' : font.css)
    .replace('{{THEME_VARS}}', vars)
    .replace('{{CARDS}}', cards);
}

function loadPlaywright() {
  const tries = [process.cwd() + '/', here + '/', import.meta.url];
  for (const t of tries) {
    try { return createRequire(t)('playwright'); } catch {}
  }
  try { return createRequire(import.meta.url)('playwright-core'); } catch {}
  return null;
}

async function main() {
  const a = parseArgs(process.argv.slice(2));
  if (a.help || !a.input || !a.out) {
    console.log('사용: node render_cards.mjs <deck.json | cards.html> --out <폴더> [--font-dir <폴더>] [--selector .card] [--allow-overflow]');
    process.exit(a.help ? 0 : 1);
  }
  const input = path.resolve(a.input);
  const out = path.resolve(a.out);
  fs.mkdirSync(out, { recursive: true });
  const font = fontCss(a.fontDir);

  let pageUrl, editable = null;
  if (/\.json$/i.test(input)) {
    const deck = JSON.parse(fs.readFileSync(input, 'utf8'));
    if (!Array.isArray(deck.cards) || !deck.cards.length) throw new Error('deck.cards 배열이 비었다');
    const renderPath = path.join(out, '.render.html');
    fs.writeFileSync(renderPath, buildHtml(deck, font, false));
    editable = path.join(out, 'cards.html');
    fs.writeFileSync(editable, buildHtml(deck, font, true));
    pageUrl = pathToFileURL(renderPath).href;
  } else {
    pageUrl = pathToFileURL(input).href;
  }

  const pw = loadPlaywright();
  if (!pw) {
    console.error('playwright를 찾지 못했다. `npm i playwright && npx playwright install chromium` 후 다시 실행하거나, cards.html을 그대로 전달한다.');
    if (editable) console.error(`편집용 HTML: ${editable}`);
    process.exit(1);
  }
  const browser = await pw.chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.goto(pageUrl, { waitUntil: 'load' });
  // HTML 입력에도 글꼴 폴더를 적용한다.
  if (!/\.json$/i.test(input) && font.css) {
    await page.addStyleTag({ content: font.css + (font.families.length ? `\n${a.selector}{font-family:${font.families.map((f) => `'${f}'`).join(',')},sans-serif;}` : '') });
  }
  await page.evaluate(async () => { await document.fonts.ready; });
  // 화면에 있는 한글을 모두 쓰도록 글꼴 조각을 미리 불러온다.
  await page.evaluate(async (sel) => {
    const nodes = [...document.querySelectorAll(sel + ' *')];
    const loads = [];
    for (const n of nodes) {
      const cs = getComputedStyle(n);
      const t = n.textContent || '';
      if (t.trim()) loads.push(document.fonts.load(`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, t.slice(0, 200)));
    }
    await Promise.allSettled(loads);
    await document.fonts.ready;
  }, a.selector);

  const report = await page.evaluate(({ sel, W, H }) => {
    const cards = [...document.querySelectorAll(sel)];
    const faces = [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, ''));
    const res = cards.map((card, i) => {
      const r = card.getBoundingClientRect();
      const problems = [];
      if (Math.round(r.width) !== W || Math.round(r.height) !== H) problems.push(`카드 크기 ${Math.round(r.width)}x${Math.round(r.height)}`);
      if (card.scrollHeight > card.clientHeight + 1 || card.scrollWidth > card.clientWidth + 1) problems.push(`내용이 카드보다 큼(scroll ${card.scrollWidth}x${card.scrollHeight})`);
      // 아래 한계선: 페이지 번호·계정 표시가 있으면 그 윗선 - 8px, 없으면 아래 여백의 절반.
      const foot = [...card.querySelectorAll('.page, .handle')].map((el) => el.getBoundingClientRect().top).filter((t) => t > r.top);
      const limit = foot.length ? Math.min(...foot) - 8 : r.bottom - parseFloat(getComputedStyle(card).paddingBottom) * 0.5;
      for (const el of card.querySelectorAll('*')) {
        if (el.classList.contains('page') || el.classList.contains('handle')) continue;
        const e = el.getBoundingClientRect();
        if (!e.width && !e.height) continue;
        if (e.bottom > limit + 0.5 || e.right > r.right + 0.5 || e.left < r.left - 0.5 || e.top < r.top - 0.5) {
          problems.push(`넘침: <${el.tagName.toLowerCase()} class="${el.className}"> "${(el.textContent || '').trim().slice(0, 20)}"`);
          break;
        }
      }
      return { index: i + 1, problems };
    });
    return { count: cards.length, faces: [...new Set(faces)], res };
  }, { sel: a.selector, W, H });

  if (!report.count) {
    console.error(`'${a.selector}' 요소가 없다. HTML의 카드마다 class="card"를 붙이거나 --selector로 지정한다.`);
    await browser.close();
    process.exit(1);
  }

  const files = [];
  const cards = await page.$$(a.selector);
  for (let i = 0; i < cards.length; i++) {
    const f = path.join(out, `card-${String(i + 1).padStart(2, '0')}.png`);
    await cards[i].screenshot({ path: f });
    files.push(f);
  }
  await browser.close();
  if (editable) fs.rmSync(path.join(out, '.render.html'), { force: true });

  // PNG 헤더에서 실제 크기를 읽어 확인한다.
  let bad = false;
  for (const f of files) {
    const b = fs.readFileSync(f);
    const w = b.readUInt32BE(16), h = b.readUInt32BE(20);
    const r = report.res[files.indexOf(f)];
    const ok = w === W && h === H && !r.problems.length;
    if (!ok) bad = true;
    console.log(`${path.basename(f)}  ${w}x${h}  ${ok ? 'OK' : '확인 필요: ' + [w === W && h === H ? '' : `크기 ${w}x${h}`, ...r.problems].filter(Boolean).join('; ')}`);
  }
  const koreanFont = report.faces.some((f) => /KR|Korean|Pretendard|Gothic|CardFont|Nanum|Spoqa|SUIT/i.test(f));
  console.log(`불러온 글꼴: ${report.faces.join(', ') || '(웹폰트 없음)'}`);
  if (!koreanFont) { console.log('경고: 한글 웹폰트가 적용되지 않았다. 시스템 대체 글꼴(중국어용 글꼴이면 자형이 어색하다)로 찍혔거나, 한글 글꼴이 아예 없으면 네모로 찍힌다. --font-dir를 지정한다.'); bad = true; }
  if (editable) console.log(`편집용 HTML: ${editable}`);
  if (bad && !a.allowOverflow) process.exit(2);
}

main().catch((e) => { console.error('오류:', e.message); process.exit(1); });
