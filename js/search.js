// Поиск: понимает опечатки, сленг, латиницу, кириллицу и забытую раскладку.
const RU = 'йцукенгшщзхъфывапролджэячсмитьбю.ё', EN = "qwertyuiop[]asdfghjkl;'zxcvbnm,./`";
export const swapLayout = (s) => [...s.toLowerCase()].map((c) => {
  let i = EN.indexOf(c); if (i >= 0) return RU[i];
  i = RU.indexOf(c); return i >= 0 ? EN[i] : c;
}).join('');

export const norm = (s) => s.toLowerCase().replace(/ё/g, 'е').replace(/[’'`$]/g, '').replace(/[^a-zа-я0-9²=π+]+/g, ' ').trim();

const T = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ж: 'zh', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 's', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'u', я: 'a' };
// Звуковой ключ: «луксмаксинг» и looksmaxxing дают одно и то же.
const sound = (w) => {
  if (/[а-я]/.test(w)) w = [...w].map((c) => T[c] ?? c).join('');
  else w = w.replace(/oo/g, 'u').replace(/ee/g, 'i').replace(/ck/g, 'k').replace(/ph/g, 'f').replace(/th/g, 't').replace(/ch/g, '#').replace(/c(?=[eiy])/g, 's').replace(/[cq]/g, 'k').replace(/#/g, 'ch').replace(/w/g, 'v').replace(/x+/g, 'ks').replace(/y/g, 'i').replace(/j/g, 'dzh');
  return w.replace(/(.)\1+/g, '$1');
};

// Расстояние Дамерау-Левенштейна с ранним выходом, без лишних массивов.
let R0 = new Uint8Array(64), R1 = new Uint8Array(64), R2 = new Uint8Array(64);
const dist = (a, b, max) => {
  const n = a.length, m = b.length;
  if (Math.abs(n - m) > max || n > 60 || m > 60) return 99;
  for (let j = 0; j <= m; j++) R1[j] = j;
  for (let i = 1; i <= n; i++) {
    R2[0] = i; let low = i; const x = a.charCodeAt(i - 1);
    for (let j = 1; j <= m; j++) {
      const y = b.charCodeAt(j - 1);
      let v = Math.min(R1[j] + 1, R2[j - 1] + 1, R1[j - 1] + (x === y ? 0 : 1));
      if (i > 1 && j > 1 && x === b.charCodeAt(j - 2) && a.charCodeAt(i - 2) === y) v = Math.min(v, R0[j - 2] + 1);
      R2[j] = v; if (v < low) low = v;
    }
    if (low > max) return 99;
    const t = R0; R0 = R1; R1 = R2; R2 = t;
  }
  return R1[m];
};

const STOP = new Set(['и', 'в', 'на', 'с', 'о', 'а', 'не', 'что', 'это', 'как', 'кто', 'такое', 'такой', 'такая', 'значит', 'за', 'по', 'the', 'a', 'of', 'из', 'про', 'мем', 'тренд', 'почему']);

let DB = [], VOC = [], VID = new Map();
const vid = (t) => { let i = VID.get(t); if (i === undefined) { i = VOC.length; VID.set(t, i); VOC.push({ t, k: sound(t) }); } return i; };
export function build(list) {
  VOC = []; VID = new Map();
  DB = list.map((e) => {
    const keys = [e.t, ...(e.a || [])].map((raw, n) => {
      const s = norm(raw);
      return { raw, s, n, w: s.split(' ').map(vid), k: s.split(' ').map(sound).join(' '), g: s.split(' ').map(sound).join('') };
    });
    const text = [e.z, e.o, ...(e.f || []), ...(e.p || []), ...(e.n || []), ...(e.v || [])].filter(Boolean);
    return { e, keys, text, body: ' ' + norm(text.join(' ')) + ' ' };
  });
}

function word(q, qk, w, last) {
  if (w.t === q) return 1;
  if (w.t.startsWith(q)) return last ? .86 + .1 * q.length / w.t.length : .7;
  if (w.k === qk && qk.length > 1) return .93;
  if (qk.length > 1 && w.k.startsWith(qk)) return last ? .78 + .1 * qk.length / w.k.length : .62;
  // падежи: «цикаду» и «цикада»
  if (q.length > 4 && w.t.length > 3) {
    const st = q.slice(0, -1);
    if (w.t.startsWith(st) && w.t.length - st.length < 3) return .8;
    if (q.length > 5 && w.t.length > 4 && w.t.startsWith(q.slice(0, -2)) && w.t.length - q.length < 2) return .7;
  }
  const n = qk.length; if (n < 4 || /^\d+$/.test(qk)) return 0;
  const m = n > 7 ? 2 : 1;
  let d = dist(qk, w.k, m);
  if (d <= m) return .68 - d * .1;
  if (last && w.k.length > n) { d = dist(qk, w.k.slice(0, n), m); if (d <= m) return .56 - d * .1; }
  if (n > 3 && w.k.includes(qk)) return .45;
  return 0;
}

function run(q) {
  const s = norm(q); if (!s) return [];
  const all = s.split(' '), core = all.filter((t) => !STOP.has(t)), toks = core.length ? core : all;
  const qs = toks.map((t) => ({ t, k: sound(t) })), full = toks.join(' '), fullK = qs.map((x) => x.k).join(' ');
  const glued = fullK.replace(/ /g, '');
  // Каждое слово запроса сравниваем со словарём один раз.
  const M = qs.map((x, i) => { const last = i === qs.length - 1, a = new Float32Array(VOC.length); for (let j = 0; j < a.length; j++) a[j] = word(x.t, x.k, VOC[j], last); return a; });
  const out = [];
  for (const r of DB) {
    let best = 0, via = null;
    for (const key of r.keys) {
      let sum = 0, hit = 0;
      for (let i = 0; i < qs.length; i++) {
        let m = 0;
        for (const w of key.w) if (M[i][w] > m) m = M[i][w];
        if (m) hit++; sum += m;
      }
      let sc = 0;
      if (hit === qs.length) {
        sc = 60 * sum / qs.length + 12 * qs.length / Math.max(qs.length, key.w.length);
        if (key.s === s || key.s === full) sc += 45; else if (key.k === fullK) sc += 34;
        else if (key.s.startsWith(full)) sc += 22; else if (key.k.startsWith(fullK)) sc += 14;
      } else if (hit && hit / qs.length >= .5 && qs.length > 1) sc = 26 * sum / qs.length;
      if (glued.length > 3 && qs.length + key.w.length > 2 && key.g.startsWith(glued)) sc = Math.max(sc, 74);
      if (key.n === 0) sc *= 1.05;
      if (sc > best) { best = sc; via = key; }
    }
    let snip = null;
    if (best < 40 && full.length > 2) {
      let c = 0;
      for (const { t } of qs) { const st = t.length > 5 ? t.slice(0, -2) : t.length > 4 ? t.slice(0, -1) : t; if (r.body.includes(' ' + st)) c++; }
      if (c === qs.length) {
        const st = qs[0].t.length > 5 ? qs[0].t.slice(0, -2) : qs[0].t;
        const t = r.text.find((x) => (' ' + norm(x)).includes(' ' + st));
        const v = 30 + 4 * Math.min(3, qs.length); if (v > best) { best = v; via = null; snip = t; }
      }
    }
    if (best > 16) out.push({ e: r.e, s: best + (r.e.h || 3) * .9, via, snip });
  }
  return out.sort((a, b) => b.s - a.s);
}

// Итог: список и подсказка, если человек забыл переключить раскладку.
export function find(q, max = 7) {
  let res = run(q), fix = null;
  if (!res.length || res[0].s < 62) {
    const alt = swapLayout(q), r2 = run(alt);
    if (r2.length && r2[0].s > 62 && (!res.length || r2[0].s > res[0].s + 12)) { res = r2; fix = alt; }
  }
  const top = res[0]?.s || 0;
  return { list: res.filter((r) => r.s > Math.max(17, top * .32)).slice(0, max), total: res.length, fix, sure: top > 45 };
}

// Подсветка совпавшего куска в исходном тексте.
export function mark(text, q) {
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const toks = norm(q).split(' ').filter((t) => t && (t.length > 1 || /\d/.test(t)));
  const low = text.toLowerCase().replace(/ё/g, 'е');
  for (const t of toks) for (const cut of [t, t.length > 4 ? t.slice(0, -1) : null, t.length > 6 ? t.slice(0, -2) : null]) {
    if (!cut) continue;
    let i = low.indexOf(cut); while (i > 0 && /[a-zа-я0-9]/.test(low[i - 1])) i = low.indexOf(cut, i + 1);
    if (i >= 0) return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + cut.length)) + '</mark>' + esc(text.slice(i + cut.length));
  }
  return esc(text);
}
