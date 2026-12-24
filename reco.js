// 추천 계산: 별점 기록 + 취향 설정 + 연령대 + 지금 기분을 더해 순위를 매긴다.
if (typeof require !== 'undefined') Object.assign(globalThis, require('./books.js'));

const norm = s => String(s || '').toLowerCase().replace(/[\s\p{P}\p{S}]/gu, '');
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
const BYTITLE = new Map(CATALOG.map(b => [norm(b.title), b]));
const inCatalog = t => BYTITLE.get(norm(t));

// 책 한 권이 취향에 주는 신호. 별 3을 기준으로 위는 +, 아래는 -
function signal(b) {
  if (b.status === 'dropped') return b.rating ? Math.min(-0.3, (b.rating - 3) / 2) : -0.5;
  if (b.rating) return (b.rating - 2.75) / 2;
  return {done: .25, reading: .3, want: .2}[b.status] || 0;
}
function traits(b) {
  const c = inCatalog(b.title);
  return {genre: b.genre || c?.genre || '', themes: b.themes?.length ? b.themes : c?.themes || [], author: b.author || c?.author || ''};
}
// 분야·주제·저자별 선호 점수
function affinity(books) {
  const raw = {genre: {}, theme: {}, author: {}};
  const add = (m, k, v) => { if (k) { const e = m[k] ||= {sum: 0, n: 0}; e.sum += v; e.n++; } };
  for (const b of books) {
    const s = signal(b), t = traits(b);
    add(raw.genre, t.genre, s); add(raw.author, norm(t.author), s);
    for (const x of t.themes) add(raw.theme, x, s);
  }
  const out = {};
  for (const k in raw) out[k] = Object.fromEntries(Object.entries(raw[k]).map(([n, e]) => [n, e.sum / Math.sqrt(e.n + 1)]));
  return out;
}
const allowed = (c, age) => age === 'k' ? c.lvl === 0 : age === 't' ? c.lvl <= 1 : true;

function anchor(c, books) {
  let best = null, top = 1.5;
  for (const b of books) {
    if (!(b.rating >= 4) || b.status === 'dropped') continue;
    const t = traits(b), shared = c.themes.filter(x => t.themes.includes(x)), author = !!t.author && norm(t.author) === norm(c.author);
    const s = (author ? 2 : 0) + (t.genre === c.genre ? .7 : 0) + shared.length * .8 + (b.rating - 4) * .4;
    if (s > top && (author || shared.length)) { top = s; best = {b, shared, author}; }
  }
  return best;
}
const eul = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? '을' : '를'); };

function reasons(c, books, p, want) {
  const r = [], a = anchor(c, books);
  if (a) r.push(a.author ? `별점 ${a.b.rating}를 준 『${a.b.title}』의 저자예요.` : `별점 ${a.b.rating}를 준 『${a.b.title}』처럼 ${eul(a.shared.slice(0, 2).join('·'))} 다뤄요.`);
  const liked = [...(p.like || []).filter(g => g === c.genre), ...(p.themes || []).filter(t => c.themes.includes(t))];
  if (liked.length) r.push(`고른 취향과 맞아요: ${liked.slice(0, 3).join(', ')}`);
  if (want.mood && c.moods.includes(want.mood)) r.push(`지금 찾는 느낌: ${MOODS[want.mood]}`);
  if (p.age && c.ages.includes(p.age) && r.length < 3) r.push(`${AGES[p.age]}에 어울리는 책으로 골랐어요.`);
  return r.length ? r : ['아직 취향을 잘 몰라서 두루 읽히는 책으로 골랐어요.'];
}

function recommend(books, p = {}, want = {}, day = '') {
  const have = new Set([...books.map(b => norm(b.title)), ...(p.nope || []).map(norm)]);
  const af = affinity(books), no = {};
  for (const t of p.nope || []) { const c = inCatalog(t); if (c) no[c.genre] = (no[c.genre] || 0) + 1; }
  const pool = CATALOG.filter(c => !have.has(norm(c.title)) && allowed(c, p.age) && !(p.avoid || []).includes(c.genre)
      && (!want.len || c.len === want.len) && (!want.mood || c.moods.includes(want.mood)))
    .map(c => {
      let s = (af.genre[c.genre] || 0) + (af.author[norm(c.author)] || 0) * 1.2;
      for (const t of c.themes) s += (af.theme[t] || 0) * .5 + ((p.themes || []).includes(t) ? .5 : 0);
      if ((p.like || []).includes(c.genre)) s += 1.1;
      if (p.age) s += c.ages.includes(p.age) ? .7 : "kt".includes(p.age) || /[2-6]/.test(c.ages) ? -.7 : -4; // 어른에게 어린이 전용 책은 뒤로
      if (!want.len && p.len) s += p.len === c.len ? .4 : 0;
      s -= Math.min(.6, (no[c.genre] || 0) * .15);
      return {c, s: s + hash(c.title + day) % 100 / 250};
    });
  // 같은 분야나 저자가 몰리지 않게 하나씩 고른다
  const out = [], g = {}, a = {};
  while (pool.length) {
    let bi = 0, bs = -1e9;
    pool.forEach((x, i) => { const s = x.s - (g[x.c.genre] || 0) * .45 - (a[x.c.author] || 0) * .8; if (s > bs) { bs = s; bi = i; } });
    const [{c}] = pool.splice(bi, 1);
    g[c.genre] = (g[c.genre] || 0) + 1; a[c.author] = (a[c.author] || 0) + 1;
    out.push({...c, why: reasons(c, books, p, want)});
  }
  return out;
}
if (typeof module !== 'undefined') module.exports = {recommend, affinity, norm, inCatalog, hash};
