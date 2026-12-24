// Правки автора. Лежат отдельно от базы, в data/edits.json, и накладываются поверх неё.
// Исходный текст статьи не теряется: его всегда можно вернуть.
const REPO = 'physicalnumbers/larpedia', FILE = 'data/edits.json';
const WHO = { name: 'physicalnumbers', email: 'physicalnumbers@users.noreply.github.com' };
const LISTS = 'afvnpu', KEYS = [...'tdszwo' + LISTS];

const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('larp.' + k)); if (v === null) localStorage.removeItem('larp.' + k); else localStorage.setItem('larp.' + k, JSON.stringify(v)); } catch {} return null; };
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- наложение ---------- */
// Только что сохранённое держим и у себя: сайту нужна минута-другая, чтобы обновиться у всех.
let all = {};
const merge = (srv) => {
  const mine = ls('mine') || {};
  for (const [i, x] of Object.entries(mine)) if ((srv[i]?.at || '') >= x.at) delete mine[i];
  ls('mine', Object.keys(mine).length ? mine : null);
  return all = { ...srv, ...mine };
};
export const ready = fetch(`${FILE}?t=${Date.now() / 6e4 | 0}`).then((r) => (r.ok ? r.json() : null)).then((j) => merge(j?.e || {})).catch(() => merge({}));

const base = new Map();
const pick = (c) => Object.fromEntries(KEYS.map((k) => [k, LISTS.includes(k) ? [...(c[k] || [])] : c[k] ?? '']));
const good = (k, v) => (LISTS.includes(k) ? Array.isArray(v) && v.every((x) => typeof x === 'string') : typeof v === 'string');
export const source = (c) => base.get(c.i) || pick(c);
export const texts = pick;
export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export function put(c, x) {
  if (!c) return;
  if (!base.has(c.i)) base.set(c.i, pick(c));
  Object.assign(c, structuredClone(base.get(c.i)));
  for (const k of KEYS) if (x && good(k, x[k])) c[k] = LISTS.includes(k) ? [...x[k]] : x[k];
}
export const apply = (BY, list) => { for (const [i, x] of Object.entries(list)) put(BY.get(i), x); };
export const log = () => Object.entries(all).filter(([, x]) => Object.keys(x).length > 1).sort((a, b) => b[1].at.localeCompare(a[1].at)).map(([i, x]) => ({ i, at: x.at }));

/* ---------- черновики ---------- */
export const draft = { get: (i) => ls('draft.' + i), set: (i, v) => ls('draft.' + i, v), drop: (i) => ls('draft.' + i, null) };

/* ---------- ключ и GitHub ---------- */
export const owner = () => !!ls('key');
export const logout = () => ls('key', null);
const api = async (path, key, opt = {}) => {
  try { return await fetch(`https://api.github.com/repos/${REPO}${path}`, { cache: 'no-store', ...opt, body: opt.body && JSON.stringify(opt.body), headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + key, 'X-GitHub-Api-Version': '2022-11-28' } }); }
  catch { throw new Error('Нет связи с GitHub. Нужно проверить интернет и попробовать ещё раз.'); }
};
const why = (r) => new Error(r.status === 401 ? 'Ключ не подошёл или у него кончился срок. Нужно создать новый.'
  : r.status === 403 || r.status === 404 ? 'У ключа нет права менять этот сайт. При создании нужны репозиторий larpedia и право Contents: Read and write.'
    : `GitHub ответил ошибкой ${r.status}. Нужно попробовать позже.`);
export async function login(raw) {
  const key = raw.replace(/\s+/g, ''); if (!key || /[^\x21-\x7e]/.test(key)) throw new Error('Это не похоже на ключ. Он начинается с github_pat_.');
  // Пробная запись: кусочек текста, который ни на что не ссылается и сайт не меняет. Так видно, что право писать есть.
  const r = await api('/git/blobs', key, { method: 'POST', body: { content: 'larpedia', encoding: 'utf-8' } });
  if (!r.ok) throw why(r);
  ls('key', key); if (!owner()) throw new Error('Браузер не дал сохранить ключ. В приватном окне правка не работает.');
}
const enc = (s) => { const b = new TextEncoder().encode(s); let t = ''; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(t); };
const dec = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

// next: новый набор текстов. В файл идёт только то, что отличается от исходной статьи.
export async function save(c, next) {
  const key = ls('key'), from = source(c), x = {}; if (!key) throw new Error('Нужно войти заново.');
  for (const k of KEYS) if (!same(from[k], next[k])) x[k] = next[k];
  x.at = new Date().toISOString();
  for (let n = 0; ; n++) {
    const r = await api(`/contents/${FILE}?ref=main`, key); if (!r.ok) throw why(r);
    const f = await r.json(); let j; try { j = JSON.parse(dec(f.content)); if (!j.e) throw 0; } catch { throw new Error('Файл с правками не читается. Сохранение остановлено, чтобы не стереть старые правки.'); }
    j.e[c.i] = x;
    const w = await api(`/contents/${FILE}`, key, { method: 'PUT', body: { branch: 'main', sha: f.sha, message: `Правка: ${next.t}`, content: enc(JSON.stringify(j, null, 1) + '\n'), committer: WHO, author: WHO } });
    if (w.ok) break;
    // Файл успели изменить с другого устройства: берём свежий и вписываем правку туда.
    if ((w.status !== 409 && w.status !== 422) || n > 2) throw why(w);
  }
  ls('mine', { ...(ls('mine') || {}), [c.i]: x }); all[c.i] = x; put(c, x);
}
