// Supabase 계정과 저장소. 화면은 app.js가 맡고, 여기서는 통신만 한다.
const Cloud = (() => {
  // claude.ai 아티팩트에서는 외부 통신이 막혀 있어 쓰지 않는다
  const on = !!(SUPABASE.url && SUPABASE.key) && !window.claude;
  const here = location.origin + location.pathname;
  // 인증 메일 링크로 돌아오면 주소 끝에 결과가 붙는다. 클라이언트가 지우기 전에 읽어 둔다.
  const back = new URLSearchParams(location.hash.slice(1));
  const link = {type: back.get('access_token') ? back.get('type') : '', error: back.get('error_code') || back.get('error') || ''};
  let sb;
  const ok = r => { if (r.error) throw r.error; return r.data; };
  const COL = {id:'id', title:'title', author:'author', genre:'genre', themes:'themes', status:'status', rating:'rating', pages:'pages', page:'page', start:'started_on', end:'finished_on', one:'one_line', review:'review', quotes:'quotes'};
  const toRow = b => { const r = {}; for (const k in COL) r[COL[k]] = b[k] === '' || b[k] == null ? null : b[k];
    r.themes ||= []; r.quotes ||= []; r.created_at = new Date(b.created || Date.now()).toISOString(); r.updated_at = new Date(b.updated || Date.now()).toISOString(); return r; };
  const toBook = r => { const b = {}; for (const k in COL) if (r[COL[k]] != null) b[k] = r[COL[k]];
    b.created = Date.parse(r.created_at); b.updated = Date.parse(r.updated_at); return b; };
  const lib = () => new Promise((yes, no) => { const s = document.createElement('script'); s.src = 'vendor/supabase-2.120.0.js'; s.onload = yes; s.onerror = () => no(new Error('client')); document.head.append(s); });
  return {
    on, link,
    async init(fn) {
      if (link.error) history.replaceState(null, '', here);
      await lib();
      // 메일을 다른 기기에서 열어도 인증이 끝나도록 implicit 방식을 쓴다
      sb = supabase.createClient(SUPABASE.url, SUPABASE.key, {auth: {flowType: 'implicit', storageKey: 'chaekgyeol-auth'}});
      // 콜백 안에서 바로 요청하면 인증 잠금에 걸리므로 한 박자 늦춘다
      sb.auth.onAuthStateChange((ev, s) => setTimeout(() => fn(ev, s?.user || null)));
    },
    async signUp(email, password) { ok(await sb.auth.signUp({email, password, options: {emailRedirectTo: here}})); },
    async signIn(email, password) { ok(await sb.auth.signInWithPassword({email, password})); },
    async resend(email) { ok(await sb.auth.resend({type: 'signup', email, options: {emailRedirectTo: here}})); },
    async forgot(email) { ok(await sb.auth.resetPasswordForEmail(email, {redirectTo: here})); },
    async setPassword(password) { ok(await sb.auth.updateUser({password})); },
    async signOut() { ok(await sb.auth.signOut({scope: 'local'})); },
    // 한 번에 최대 1000줄까지 오므로 나눠 읽는다
    async pull() {
      const rows = [], N = 1000;
      const prof = sb.from('profiles').select('data').maybeSingle().then(ok);
      prof.catch(() => {});
      for (let i = 0; ; i += N) { const d = ok(await sb.from('books').select('*').order('id').range(i, i + N - 1)); rows.push(...d); if (d.length < N) break; }
      return {books: rows.map(toBook), profile: (await prof)?.data || null};
    },
    // app.js가 쓰는 저장 통로. claude.ai 저장소와 같은 모양이다. 주인이 바뀐 뒤 늦게 쓰는 일을 막으려고 user_id를 직접 적는다.
    col: uid => ({doc: id => ({
      set: async b => { ok(await sb.from('books').upsert({...toRow(b), user_id: uid})); },
      delete: async () => { ok(await sb.from('books').delete().eq('user_id', uid).eq('id', id)); }
    })}),
    root: uid => ({doc: name => ({set: async data => { if (name === 'profile') ok(await sb.from('profiles').upsert({user_id: uid, data, updated_at: new Date().toISOString()})); }})})
  };
})();
