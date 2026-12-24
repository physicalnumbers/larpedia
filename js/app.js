import { CARDS, BY, SUBJ } from '../data/index.js';
import { build, find, mark, norm } from './search.js';
import { ready, apply, owner, esc } from './edits.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pic = (e) => `<img src="img/${e.i}.webp" alt="" width="400" height="400" loading="lazy" decoding="async">`;
const im = (e) => `<span class="im w">${pic(e)}</span>`;
// Пока картинка едет, на её месте крутится змея.
for (const t of ['load', 'error']) document.addEventListener(t, (e) => { if (e.target.tagName === 'IMG') e.target.parentNode.classList.remove('w'); }, true);
// Змея вместо кружка у курсора: крутится, пока идёт хоть одна загрузка дольше 90 мс.
const curEl = $('#cur'), html = document.documentElement; let jobs = 0;
addEventListener('pointermove', (e) => { curEl.style.left = e.clientX + 'px'; curEl.style.top = e.clientY + 'px'; }, { passive: true });
const busy = (p) => { let on = false; const t = setTimeout(() => { on = true; if (!jobs++) { (page.open ? page : document.body).append(curEl); curEl.classList.add('on'); html.classList.add('busy'); } }, 90); const end = () => { clearTimeout(t); if (on && !--jobs) { curEl.classList.remove('on'); html.classList.remove('busy'); } }; p.then(end, end); return p; };
const ROM = (n) => [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, '');
const MON = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const ST = { fresh: 'Новое', live: 'Актуально', irony: 'Используют с иронией', dead: 'Вышло из моды', eternal: 'Классика' };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('larp.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('larp.' + k, JSON.stringify(v)); } catch {} } };
const known = new Set(store.get('known', [])); let recent = store.get('recent', []).filter((i) => BY.has(i));
const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 11 || n % 100 > 14) ? b : c);
const date = (d) => { if (!d) return ''; const m = /^(\d{4})-(\d\d)$/.exec(d); return m ? `${MON[m[2] - 1]} ${m[1]}` : d; };
const year = (e) => (/^\d{4}-\d\d$/.test(e.d || '') ? +e.d.slice(0, 4) : 0);
const memes = (e) => e.g === 'tiktok';
const sub = (e) => (year(e) ? date(e.d) : e.d || SUBJ[e.g]);
let toastT; const toast = (t) => { const n = $('#toast'); n.textContent = t; n.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => n.classList.remove('on'), 1200 + t.length * 45); };

// Правки автора ложатся поверх базы. Если они не успели приехать, сайт открывается без них и дорисовывает потом.
let hot = [];
const prep = () => {
  build(CARDS); const l = [...CARDS].filter(year).sort((a, b) => b.d.localeCompare(a.d) || b.h - a.h);
  hot = l.filter((e) => e.s === 'fresh' && e.h >= 4).slice(0, 7); hot.push(...l.filter((e) => !hot.includes(e) && e.h >= 4).slice(0, 7 - hot.length));
};
const early = await Promise.race([ready, new Promise((r) => setTimeout(r, 2500))]);
if (early) apply(BY, early);
prep();

/* ---------- поиск с подсказками ---------- */
const box = $('#search'), q = $('#q'), sug = $('#sug'), qx = $('#qx');
let items = [], cur = -1;
const open = (v) => { sug.hidden = !v; box.classList.toggle('open', v); q.setAttribute('aria-expanded', v); if (!v) { cur = -1; q.removeAttribute('aria-activedescendant'); } };
const row = (href, pic, title, text, side, n) => `<a class="sug-i" role="option" id="s${n}" aria-selected="false" tabindex="-1" href="${href}">${pic}<div><b>${title}</b><span>${text}</span></div><em>${side}</em></a>`;
function suggest() {
  const v = q.value; qx.hidden = !v; let h = ''; items = [];
  if (!norm(v)) {
    const add = (head, list) => { if (!list.length) return; h += `<div class="sug-h">${head}</div>`; for (const e of list) { h += row('#/' + e.i, im(e), esc(e.t), esc(e.z), esc(sub(e)), items.length); items.push(e); } };
    add('Недавнее', recent.slice(0, 3).map((i) => BY.get(i))); add('Популярное сейчас', hot.filter((e) => !recent.slice(0, 3).includes(e.i)).slice(0, 5));
  } else {
    const r = find(v), s = r.fix || v;
    if (r.fix) h += `<div class="sug-h">Исправлена раскладка: «${norm(r.fix)}»</div>`;
    const nv = norm(s), g = nv.length > 2 && Object.entries(SUBJ).find(([, x]) => norm(x).split(' ').some((w) => w.startsWith(nv)));
    const cnt = g && CARDS.filter((e) => e.g === g[0]).length;
    if (!r.sure && r.list.length && !cnt) h += '<div class="sug-h">Точного совпадения нет. Похожее</div>';
    if (cnt) { h += row('#/s/' + g[0], im(CARDS.find((e) => e.g === g[0])), mark(g[1], s), 'Вся тема целиком', `${cnt} ${plural(cnt, 'статья', 'статьи', 'статей')}`, 0); items.push({ sub: g[0] }); }
    for (const { e, via, snip } of r.list) {
      const alias = via && via.n ? `«${mark(via.raw, s)}»` : esc(sub(e));
      h += row('#/' + e.i, im(e), mark(e.t, s), snip ? mark(snip, s) : esc(e.z), alias, items.length); items.push(e);
    }
    if (!items.length) h = `<p class="sug-0"><b>Ничего не найдено.</b><br>Стоит сократить запрос или взять другое слово. Поиск знает прозвища, опечатки и английские названия.</p>`;
  }
  sug.innerHTML = h; sug.scrollTop = 0; open(true); if (norm(v) && items.length) pick(0, true);
}
function pick(n, quiet) {
  const l = $$('.sug-i', sug); if (!l.length) return; cur = (n + l.length) % l.length;
  l.forEach((x, i) => x.setAttribute('aria-selected', i === cur)); q.setAttribute('aria-activedescendant', 's' + cur); if (!quiet) l[cur].scrollIntoView({ block: 'nearest' });
}
const go = (e) => { open(false); q.blur(); if (e.sub) location.hash = '#/s/' + e.sub; else location.hash = '#/' + e.i; };
q.addEventListener('input', suggest); q.addEventListener('focus', suggest);
q.addEventListener('keydown', (ev) => {
  if (ev.key === 'ArrowDown') { ev.preventDefault(); if (sug.hidden) suggest(); else pick(cur + 1); }
  else if (ev.key === 'ArrowUp') { ev.preventDefault(); pick(cur < 0 ? -1 : cur - 1); }
  else if (ev.key === 'Enter') { ev.preventDefault(); const e = items[Math.max(0, cur)]; if (e && (norm(q.value) || cur >= 0)) go(e); }
  else if (ev.key === 'Escape') { if (q.value) { q.value = ''; suggest(); } else { open(false); q.blur(); } }
});
sug.addEventListener('pointerdown', (e) => e.preventDefault());
sug.addEventListener('pointermove', (e) => { const i = e.target.closest('.sug-i'); if (i && e.pointerType === 'mouse') { const n = +i.id.slice(1); if (n !== cur) pick(n, true); } });
sug.addEventListener('click', (e) => { const i = e.target.closest('.sug-i'); if (i && !e.ctrlKey && !e.metaKey) { e.preventDefault(); go(items[+i.id.slice(1)]); } });
qx.addEventListener('click', () => { q.value = ''; q.focus(); suggest(); });
document.addEventListener('pointerdown', (e) => { if (!box.contains(e.target)) open(false); });
const toSearch = (v) => { if (page.open) closePage(); requestAnimationFrame(() => { if (v != null) q.value = v; q.focus(); suggest(); }); };
document.addEventListener('keydown', (e) => { if ((e.key === '/' || e.key === '.' && e.code === 'Slash') && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); toSearch(''); q.select(); } });
// Строка поиска переезжает в верхнюю полоску, когда главная уехала.
const bar = $('#bar'), home = $('#searchHome');
new IntersectionObserver(([e]) => {
  const up = !e.isIntersecting && e.boundingClientRect.top < 0, f = document.activeElement === q;
  bar.classList.toggle('on', up); bar.inert = !up; (up ? $('#barSlot') : home).append(box); if (f) q.focus({ preventScroll: true }); else open(false);
}, { rootMargin: '-10px 0px 0px' }).observe(home);
// В пустой строке сами меняются примеры.
const EX = ['цикада 3301', 'что такое скуф', 'петрик', 'лабубу', 'могинг', 'закулисье', 'кот шрёдингера', 'римская империя']; let ex = 0;
setInterval(() => { if (!document.hidden && !q.value) q.placeholder = EX[ex = (ex + 1) % EX.length]; }, 2600);
$('#try').innerHTML = 'Например: ' + [['цикада', 'cicada'], ['луксмаксинг', 'looksmaxxing'], ['67', '67'], ['петрик', 'petrik']].filter((x) => BY.has(x[1])).map(([t]) => `<button type="button">${t}</button>`).join(', ');
$('#try').addEventListener('click', (e) => { if (e.target.tagName === 'BUTTON') toSearch(e.target.textContent); });

/* ---------- расклад и темы ---------- */
const face = (e, top) => `<a class="card" href="#/${e.i}"><small>${esc(top)}</small><span class="pic w">${pic(e)}</span><b>${esc(e.t)}</b></a>`;
const told = $('#told'); const tell = (e) => { if (told.dataset.i === e.i) return; told.dataset.i = e.i; told.innerHTML = `<b>${esc(e.t)}</b><p>${esc(e.z)}</p>`; };
const drawFan = () => {
  $('#fan').innerHTML = hot.map((e, i) => `<li style="--n:${i - (hot.length - 1) / 2}" data-i="${e.i}">${face(e, ROM(i + 1))}</li>`).join(''); tell(hot[hot.length >> 1]);
  const at = (ev) => { const l = ev.target.closest('li'); if (l) tell(BY.get(l.dataset.i)); }; $('#fan').onpointerover = at; $('#fan').onfocusin = at;
  const io = new IntersectionObserver((es) => { if (!matchMedia('(max-width:900px)').matches) return; const h = es.find((x) => x.isIntersecting); if (h) tell(BY.get(h.target.dataset.i)); }, { root: $('#fan'), threshold: .9 }); $$('#fan li').forEach((l) => io.observe(l));
};
const drawTopics = () => { $('#topics').innerHTML = Object.entries(SUBJ).map(([g, n]) => [g, n, CARDS.filter((e) => e.g === g).length]).filter((x) => x[2]).map(([g, n, c]) => `<a href="#/s/${g}">${n}<sup>${c}</sup></a>`).join(' '); };

/* ---------- вся база ---------- */
const fl = { g: '', y: '', s: '', r: '', o: 'new', unk: false }, grid = $('#grid'); let view = [], shown = 0;
const order = { new: (a, b) => (year(b) ? b.d : '0').localeCompare(year(a) ? a.d : '0') || b.h - a.h, hot: (a, b) => b.h - a.h || (year(b) - year(a)), abc: (a, b) => a.t.replace(/^[«"]/, '').localeCompare(b.t.replace(/^[«"]/, ''), 'ru') };
const sel = (k, label, opts) => `<select data-k="${k}" aria-label="${label}"><option value="">${label}</option>${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>`;
$('#filters').innerHTML = sel('g', 'Все темы', Object.entries(SUBJ).filter(([g]) => CARDS.some((e) => e.g === g)).map(([g, x]) => [g, x])) +
  sel('y', 'Любой год', [...new Set(CARDS.map(year))].filter(Boolean).sort((a, b) => b - a).map((y) => [y, y])) + sel('s', 'Любая свежесть', Object.entries(ST)) + sel('r', 'Мир и рунет', [['рф', 'Рунет'], ['мир', 'Мир']]) +
  `<select data-k="o" aria-label="Порядок"><option value="new">Сначала новое</option><option value="hot">Сначала популярное</option><option value="abc">По алфавиту</option></select><button type="button" id="unk" aria-pressed="false">Скрыть изученное</button>`;
const cell = (e) => `<li class="cell${known.has(e.i) ? ' known' : ''}" data-i="${e.i}">${face(e, sub(e))}</li>`;
function more(n = 48) { const part = view.slice(shown, shown + n); if (!part.length) return; grid.insertAdjacentHTML('beforeend', part.map(cell).join('')); shown += part.length; $('#more').hidden = shown >= view.length; }
function redraw() {
  view = CARDS.filter((e) => (!fl.g || e.g === fl.g) && (!fl.y || year(e) === +fl.y) && (!fl.s || e.s === fl.s) && (!fl.r || e.r === fl.r) && (!fl.unk || !known.has(e.i))).sort(order[fl.o]);
  grid.innerHTML = view.length ? '' : '<li class="empty">По этим условиям статей нет.</li>'; shown = 0; $('#more').hidden = !view.length; more();
  $('#baseCount').textContent = `${view.length} ${plural(view.length, 'статья', 'статьи', 'статей')}`;
  for (const s of $$('select', $('#filters'))) { const v = fl[s.dataset.k]; if (s.value !== String(v)) s.value = v; s.classList.toggle('set', !!v && s.dataset.k !== 'o'); } $('#unk').setAttribute('aria-pressed', fl.unk);
}
$('#filters').addEventListener('change', (e) => { if (e.target.dataset.k) { fl[e.target.dataset.k] = e.target.value; redraw(); } });
$('#unk').addEventListener('click', () => { fl.unk = !fl.unk; redraw(); });
new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) more(); }, { rootMargin: '900px' }).observe($('#more'));

/* ---------- карточка ---------- */
const page = $('#page'), inn = $('#pageIn');
const src = (u) => { const i = /^https?:/.test(u) ? -1 : u.indexOf(':'), k = i < 0 ? 'x' : u.slice(0, i), v = u.slice(i + 1); return k === 'c' ? [`https://cyber.sports.ru/memes/blogs/${v}.html`, 'Кибер на Sports.ru'] : k === 't' ? [`https://t-j.ru/${v}/`, 'Т—Ж'] : k === 'w' ? [`https://en.wikipedia.org/wiki/${v}`, 'Wikipedia: ' + decodeURIComponent(v).replace(/_/g, ' ')] : k === 'r' ? [`https://ru.wikipedia.org/wiki/${v}`, 'Википедия: ' + v.replace(/_/g, ' ')] : [v, new URL(v).hostname.replace('www.', '')]; };
const HOW = { tiktok: 'История и смысл', slang: 'Как это понимать', hist: 'Как было', riddle: 'Что случилось', film: 'О чём речь', music: 'О чём речь', games: 'О чём речь', lit: 'О чём речь', myth: 'О чём миф' };
const SAY = { tiktok: 'Как употребляют', slang: 'Как употребляют' };
const blk = (c, h, b) => `<section class="c-b ${c}"><h3>${h}</h3>${b}</section>`, ul = (l) => `<ul>${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
const para = (t) => t.split('\n').map((x) => `<p>${esc(x)}</p>`).join('');
function card(e) {
  const rel = (e.l || []).map((i) => BY.get(i)).filter(Boolean);
  const fill = CARDS.filter((x) => x.g === e.g && x !== e && !rel.includes(x) && x.k === e.k); while (rel.length < 4 && fill.length) rel.push(fill.splice(Math.random() * fill.length | 0, 1)[0]);
  const meta = [`<a href="#/s/${e.g}">${SUBJ[e.g]}</a>`, e.k, e.r === 'рф' ? 'рунет' : null, esc(date(e.d))].filter(Boolean).join(', ');
  return `<button class="x" type="button" aria-label="Закрыть">×</button>${owner() ? `<a class="to-ed" href="#/edit/${e.i}">Править</a>` : ''}<article class="leaf">
  <div class="big"><small>${esc(date(e.d) || SUBJ[e.g])}</small>${im(e).replace('loading="lazy" ', '')}${e.s ? `<span class="st">${ST[e.s]}</span>` : ''}</div>
  <div class="txt"><h2 id="cardT">${esc(e.t)}</h2><p class="c-meta">${meta}</p>
  <p class="c-z">${esc(e.z)}</p>${e.w ? `<p class="c-w"><span>${esc(e.w)}</span></p>` : ''}
  <p class="c-jump"><button type="button" data-to="c-yes">Подтверждено</button><button type="button" data-to="c-may">Не подтверждено${e.v?.length ? `<i>${e.v.length}</i>` : ''}</button></p>
  ${blk('c-yes', 'Подтверждено', `${e.o ? `<h4>${HOW[e.g] || 'Подробнее'}</h4>${para(e.o)}` : ''}${e.f?.length ? `<h4>Факты</h4>${ul(e.f)}` : ''}`)}
  ${blk('c-may', 'Не подтверждено', e.v?.length ? `<p class="c-note">Догадки, версии и теории. Доказательств у них нет или их недостаточно.</p>${ul(e.v)}` : '<p class="c-note">Известных догадок и теорий по этой теме в базе нет.</p>')}
  ${e.n?.length ? blk('c-no', 'Частые ошибки', ul(e.n)) : ''}
  ${e.p?.length ? blk('c-say', SAY[e.g] || 'Что сказать в разговоре', `<ul>${e.p.map((p) => `<li><button type="button">${esc(p)}</button></li>`).join('')}</ul>`) : ''}
  <div class="c-act"><button class="btn${known.has(e.i) ? ' on' : ''}" type="button" data-a="know">${known.has(e.i) ? 'Изучено' : 'Отметить изученным'}</button><button class="btn" type="button" data-a="share">Поделиться</button><button class="btn" type="button" data-a="find">Новый поиск</button></div>
  ${rel.length ? blk('', 'По теме', `<div class="c-rel">${rel.slice(0, 8).map((x) => face(x, sub(x))).join('')}</div>`) : ''}
  ${e.u?.length ? blk('c-src', 'Источники', `<p>${e.u.map((u) => { const [h, t] = src(u); return `<a href="${esc(h)}" target="_blank" rel="noopener">${esc(t)}</a>`; }).join(', ')}</p>`) : ''}</div></article>`;
}
let now = null, y0 = 0;
const show = (html) => { inn.innerHTML = html; if (!page.open) { y0 = scrollY; page.showModal(); document.body.classList.add('lock'); } page.scrollTop = 0; };
const closePage = () => { if (page.open) page.close(); };
page.addEventListener('close', () => { document.body.classList.remove('lock'); now = null; if (location.hash.length > 2 && !location.hash.startsWith('#/s/')) history.pushState(null, '', '#/'); document.title = TITLE; });
page.addEventListener('click', async (ev) => {
  if (ev.target === page || ev.target.closest('.x')) return closePage();
  const b = ev.target.closest('button'); if (!b || !now) return;
  if (b.dataset.to) $('.' + b.dataset.to, inn).scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  else if (b.closest('.c-say')) { try { await navigator.clipboard.writeText(b.textContent); toast('Скопировано'); } catch { toast('Не вышло скопировать'); } }
  else if (b.dataset.a === 'know') { const on = !known.has(now.i); known[on ? 'add' : 'delete'](now.i); store.set('known', [...known]); b.classList.toggle('on', on); b.textContent = on ? 'Изучено' : 'Отметить изученным'; $(`.cell[data-i="${now.i}"]`)?.classList.toggle('known', on); stat(); }
  else if (b.dataset.a === 'share') { const d = { title: now.t, text: `${now.t}. ${now.z}`, url: location.href }; try { if (navigator.share && matchMedia('(hover:none)').matches) await navigator.share(d); else { await navigator.clipboard.writeText(location.href); toast('Ссылка скопирована'); } } catch {} }
  else if (b.dataset.a === 'find') toSearch('');
});
const TITLE = document.title;
function route() {
  open(false);
  const h = decodeURIComponent(location.hash); if (h && !h.startsWith('#/')) return; const id = h.slice(2);
  if (id.startsWith('s/')) { const g = id.slice(2); if (page.open) closePage(); if (SUBJ[g]) { Object.assign(fl, { g, y: '', s: '', r: '', unk: false }); redraw(); $('#base').scrollIntoView(); } return; }
  if (id === 'edit' || id.startsWith('edit/')) return void editor(BY.get(id.slice(5)));
  const e = BY.get(id); if (!e) { if (page.open) closePage(); return; }
  now = e; show(card(e)); const bi = $('.big img'); if (!bi.complete) busy(new Promise((r) => { bi.onload = bi.onerror = r; })); document.title = `${e.t}. Ларпедия`; recent = [e.i, ...recent.filter((x) => x !== e.i)].slice(0, 12); store.set('recent', recent);
}
addEventListener('hashchange', route);
// Правка: без ключа открывается вход, с ключом сама статья.
async function editor(e) {
  const at = location.hash, m = await busy(import('./editor.js')); if (location.hash !== at) return;
  const go = (h) => { if (location.hash === h) route(); else location.replace(h); };
  now = null; show(''); document.title = `Правка${e ? `. ${e.t}` : ''}. Ларпедия`;
  if (!e || !owner()) return m.gate(inn, { BY, next: at, done: (h) => go(h || '#/edit') });
  m.edit(inn, e, { link: (u) => src(u)[0], pic: im(e), HOW: HOW[e.g] || 'Подробнее', SAY: SAY[e.g] || 'Что сказать в разговоре', ST, done: (r) => {
    if (r === 'saved') { refresh(); toast('Сохранено. У всех обновится через минуту-две'); } go('#/' + e.i);
  } });
}
const refresh = () => { prep(); drawFan(); redraw(); };
const stat = () => { const n = [...known].filter((i) => BY.has(i)).length; $('#footStat').textContent = `В базе ${CARDS.length} ${plural(CARDS.length, 'статья', 'статьи', 'статей')}. ${n ? `Изучено ${n}.` : ''}`; };

/* ---------- старт ---------- */
// Карта раскрывается из того места, куда ткнули.
addEventListener('pointerdown', (e) => { page.style.setProperty('--x', e.clientX + 'px'); page.style.setProperty('--y', e.clientY + 'px'); }, true);
drawFan(); drawTopics(); redraw(); stat(); route();
if (!early) ready.then((l) => { if (!Object.keys(l).length) return; apply(BY, l); refresh(); if (now) { const t = page.scrollTop; route(); page.scrollTop = t; } });
const well = import('./well.js').then((m) => {
  const w = m.start($('#well'), { still: matchMedia('(prefers-reduced-motion:reduce)').matches });
  q.addEventListener('input', () => w.kick(.9)); let y = scrollY;
  addEventListener('scroll', () => { w.kick(Math.min(1.2, Math.abs(scrollY - y) / 90)); y = scrollY; }, { passive: true });
  addEventListener('hashchange', () => { if (page.open) w.kick(3); });
}).catch((e) => { html.classList.add('nogl'); console.info('Бездна не открылась:', e.message); });
// Заставка: ждём шрифты и бездну, но не дольше шести секунд.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
busy(Promise.race([Promise.all([well.then(() => wait(120)), document.fonts.load('400 60px Monomakh', 'Ларпедия').then(() => document.fonts.ready), wait(store.get('been', 0) ? 500 : 1500)]), wait(6000)])).finally(() => { $('#boot').classList.add('off'); store.set('been', 1); });
