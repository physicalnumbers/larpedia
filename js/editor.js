// Вход автора и правка статьи. Файл загружается, только когда он нужен.
import { esc, owner, login, logout, log, source, texts, same, save, draft } from './edits.js';

const NEW = 'https://github.com/settings/personal-access-tokens/new?name=larpedia&description=' + encodeURIComponent('Правка статей на сайте') + '&target_name=physicalnumbers&expires_in=366&contents=write';
const day = (at) => new Date(at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
const X = '<button class="x" type="button" aria-label="Закрыть">×</button>';
const wait = '<i class="snk s ed-snk" aria-hidden="true"></i>';

/* ---------- вход ---------- */
export function gate(box, { BY, next, done }) {
  const list = log().filter((x) => BY.has(x.i));
  box.innerHTML = owner() ? `${X}<div class="ed-gate"><h2 id="cardT">Правка статей</h2>
    <p>Ключ сохранён в этом браузере. В каждой статье справа вверху есть кнопка «Править».</p>
    ${list.length ? `<h3>Исправленные статьи</h3><ul class="ed-log">${list.map((x) => `<li><a href="#/${x.i}">${esc(BY.get(x.i).t)}</a> <span>${day(x.at)}</span></li>`).join('')}</ul>` : '<p>Исправленных статей пока нет.</p>'}
    <p><button class="btn" type="button" data-e="out">Выйти</button></p></div>`
    : `${X}<div class="ed-gate"><h2 id="cardT">Правка статей</h2>
    <p>Менять тексты может только владелец сайта. Для этого нужен ключ GitHub. Он создаётся один раз и хранится в этом браузере.</p>
    <ol><li><a href="${NEW}" target="_blank" rel="noopener">Открыть страницу создания ключа</a>. Название, срок на год и право записи уже заполнены.</li>
    <li>В разделе Repository access выбрать Only select repositories, затем larpedia.</li>
    <li>Внизу нажать Generate token и скопировать ключ. Он начинается с github_pat_.</li>
    <li>Вставить ключ сюда.</li></ol>
    <form class="ed-key"><label for="edKey">Ключ</label><div><input id="edKey" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…"><button class="btn on" type="submit">Войти</button></div><p class="ed-st" role="status"></p></form>
    <p class="ed-note">Ключ отправляется только на api.github.com и открывает доступ только к этому сайту. На чужом устройстве после работы нужно нажать «Выйти».</p></div>`;
  box.querySelector('[data-e=out]')?.addEventListener('click', () => { logout(); done(null); });
  const f = box.querySelector('.ed-key'); if (!f) return;
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault(); const b = f.querySelector('button'), st = f.querySelector('.ed-st'); if (b.disabled) return;
    b.disabled = true; st.innerHTML = wait + ' Проверка ключа';
    try { await login(f.querySelector('input').value); done(next); } catch (e) { st.textContent = e.message; b.disabled = false; }
  });
}

/* ---------- правка ---------- */
const plain = (u) => { try { return decodeURI(u); } catch { return u; } };
const line = (s) => s.replace(/\s+/g, ' ').trim();
export function edit(box, e, { link, HOW, SAY, ST, pic, done }) {
  const was = texts(e), from = source(e), d = draft.get(e.i), val = d ? { ...was, ...d } : was;
  const urls = new Map([...from.u, ...was.u].map((u) => [plain(link(u)), u]));
  const area = (k, v, label, cls = '') => `<textarea class="${cls}" rows="1" data-k="${k}" aria-label="${esc(label)}">${esc(v)}</textarea>`;
  const one = (k, label, hint = '', cls = '') => `<label class="ed-f"><b>${label}</b>${hint ? `<small>${hint}</small>` : ''}${area(k, val[k], label, cls)}</label>`;
  const item = (k, v, label) => `<li>${area(k, v, label)}<button type="button" data-e="del" aria-label="Убрать пункт">×</button></li>`;
  const list = (k, label) => `<ul class="ed-l" data-l="${k}">${val[k].map((v) => item(k, v, label)).join('')}</ul><button class="ed-add" type="button" data-e="add" data-l="${k}" data-n="${esc(label)}">Добавить пункт</button>`;
  const more = (k, label, v) => `<label class="ed-f"><b>${label}</b><small>Каждое с новой строки.</small><textarea rows="2" data-m="${k}">${esc(v.join('\n'))}</textarea></label>`;
  box.innerHTML = `${X}<form class="leaf ed" novalidate>
  <div class="big">${pic}</div>
  <div class="txt"><p class="c-meta">Правка статьи <a href="#/${e.i}">${esc(was.t)}</a></p>
  ${d ? '<p class="ed-draft">Открыт черновик, который не был сохранён. <button type="button" data-e="fresh">Убрать черновик</button></p>' : ''}
  ${one('t', 'Название', '', 'ed-t')}
  <div class="ed-2">${one('d', 'Когда', 'Месяц пишется так: 2026-12. Можно и словами.')}
  ${e.s ? `<label class="ed-f"><b>Актуальность</b><small>Подпись под картинкой.</small><select data-k="s">${Object.entries(ST).map(([v, t]) => `<option value="${v}"${v === val.s ? ' selected' : ''}>${t}</option>`).join('')}</select></label>` : ''}</div>
  ${one('z', 'Коротко', '', 'ed-z')}
  ${one('w', 'Предупреждение', 'Показывается, только если заполнено.')}
  <section class="c-b c-yes"><h3>Подтверждено</h3>${one('o', HOW, 'Новый абзац начинается с новой строки.')}<h4>Факты</h4>${list('f', 'Факт')}</section>
  <section class="c-b c-may"><h3>Не подтверждено</h3>${list('v', 'Версия')}</section>
  <section class="c-b"><h3>Частые ошибки</h3>${list('n', 'Ошибка')}</section>
  <section class="c-b"><h3>${SAY}</h3>${list('p', 'Фраза')}</section>
  <section class="c-b">${more('a', 'Другие названия для поиска', val.a)}${more('u', 'Ссылки на источники', val.u.map((u) => plain(link(u))))}</section>
  <div class="ed-bar"><button class="btn on" type="submit">Сохранить</button><button class="btn" type="button" data-e="cancel">Отмена</button>${same(from, was) ? '' : '<button class="btn" type="button" data-e="back">Вернуть исходный текст</button>'}<p class="ed-st" role="status"></p></div>
  </div></form>`;

  const f = box.querySelector('form'), st = f.querySelector('.ed-st'), $$ = (s) => [...f.querySelectorAll(s)];
  const fit = (t) => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 6 + 'px'; };
  const fitAll = () => $$('textarea').forEach(fit); fitAll(); document.fonts?.ready.then(fitAll);
  let wide = 0; const ro = new ResizeObserver(([x]) => { if (!f.isConnected) return ro.disconnect(); const n = Math.round(x.contentRect.width); if (n !== wide) { wide = n; fitAll(); } }); ro.observe(f.querySelector('.txt'));
  const rows = (k) => f.querySelector(`[data-m=${k}]`).value.split('\n').map((x) => x.trim()).filter(Boolean);
  const read = () => {
    const v = { ...texts(e) };
    for (const t of $$('.ed-f [data-k]')) v[t.dataset.k] = t.dataset.k === 'o' ? t.value.split('\n').map(line).filter(Boolean).join('\n') : line(t.value);
    for (const l of $$('[data-l].ed-l')) v[l.dataset.l] = [...l.querySelectorAll('textarea')].map((t) => line(t.value)).filter(Boolean);
    v.a = rows('a').map(line); v.u = rows('u').map((x) => urls.get(x) || x);
    return v;
  };
  const start = read(); let timer, off = false;
  const keep = () => { clearTimeout(timer); if (off) return; const v = read(); if (same(v, start) && !d) draft.drop(e.i); else draft.set(e.i, v); };
  const leave = (to) => { off = true; clearTimeout(timer); done(to); };
  f.addEventListener('input', (ev) => { if (ev.target.tagName === 'TEXTAREA') fit(ev.target); clearTimeout(timer); timer = setTimeout(keep, 400); st.textContent = ''; });
  f.addEventListener('focusout', keep);
  const add = (k, name, after) => { const l = f.querySelector(`.ed-l[data-l=${k}]`); const h = item(k, '', name); if (after) after.insertAdjacentHTML('afterend', h); else l.insertAdjacentHTML('beforeend', h); const t = (after ? after.nextElementSibling : l.lastElementChild).querySelector('textarea'); fit(t); t.focus(); };
  f.addEventListener('keydown', (ev) => {
    const t = ev.target; if (t.tagName !== 'TEXTAREA') return;
    if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); f.requestSubmit(); return; }
    if (ev.key !== 'Enter' || ev.isComposing || t.dataset.m || t.dataset.k === 'o') return;
    ev.preventDefault(); const li = t.closest('li'); if (li && t.value.trim()) add(t.dataset.k, t.getAttribute('aria-label'), li);
  });
  const send = async (v) => {
    const b = $$('.ed-bar button'); b.forEach((x) => { x.disabled = true; }); st.innerHTML = wait + ' Сохранение';
    try { await save(e, v); draft.drop(e.i); leave('saved'); }
    catch (err) { draft.set(e.i, v); b.forEach((x) => { x.disabled = false; }); st.textContent = err.message + ' Текст остался в черновике.'; }
  };
  f.addEventListener('submit', (ev) => {
    ev.preventDefault(); if (f.querySelector('[type=submit]').disabled) return;
    const v = read(), bad = !v.t ? ['t', 'Нужно название.'] : !v.z ? ['z', 'Нужна хотя бы одна фраза в поле «Коротко».'] : v.u.some((x) => !/^([ctwr]:\S+|https?:\/\/[^\s/]+\.\S+)$/.test(x)) ? ['u', 'Ссылка на источник должна начинаться с https://.'] : null;
    if (bad) { st.textContent = bad[1]; const t = f.querySelector(`[data-k=${bad[0]}],[data-m=${bad[0]}]`); t.focus(); t.scrollIntoView({ block: 'center' }); return; }
    if (same(v, texts(e))) { draft.drop(e.i); return leave('same'); }
    send(v);
  });
  f.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-e]'); if (!b) return; const a = b.dataset.e;
    if (a === 'add') add(b.dataset.l, b.dataset.n);
    else if (a === 'del') { const li = b.closest('li'), to = li.nextElementSibling || li.previousElementSibling; li.remove(); (to?.querySelector('textarea') || f.querySelector('.ed-bar button')).focus({ preventScroll: true }); keep(); }
    else if (a === 'fresh') { off = true; clearTimeout(timer); draft.drop(e.i); edit(box, e, { link, HOW, SAY, ST, pic, done }); }
    // Опасные кнопки срабатывают со второго нажатия.
    else if ((a === 'cancel' && !same(read(), texts(e))) || a === 'back') { if (b.dataset.sure) { if (a === 'back') send(source(e)); else { draft.drop(e.i); leave('cancel'); } } else { const t = b.textContent; b.dataset.sure = 1; b.textContent = a === 'back' ? 'Точно вернуть?' : 'Точно отменить?'; setTimeout(() => { delete b.dataset.sure; b.textContent = t; }, 4000); } }
    else if (a === 'cancel') { draft.drop(e.i); leave('cancel'); }
  });
}
