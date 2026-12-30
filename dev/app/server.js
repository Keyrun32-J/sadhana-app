// The account server. Two versions with the same functions: a stand-in on this phone for the test version, and Supabase when config.js names one.
// send(email, name, isNew): a six-digit code is sent. verify(email, code): signs in and answers { email, name, joined, sub, state }
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
const LIVE = !!(CONFIG.server.url && CONFIG.server.key);
const oops = (say) => Object.assign(new Error(say), { say });
const TestServer = {
  all: () => store('sadhana-test-server') || {}, put(m, x) { const A = this.all(); if (x) A[m] = { ...A[m], ...x }; else delete A[m]; store('sadhana-test-server', A); },
  async send(email, name, isNew) { if (!isNew && !this.all()[email]) throw oops('There is no account with this email yet. Check the spelling, or create an account.'); this.code = String(100000 + Math.floor(Math.random() * 900000)); this.name = name; return this.code; },
  async verify(email, code) { if (code !== this.code) throw oops('That code is not right. Please check it.'); const old = this.all()[email]; if (!old) this.put(email, { name: this.name, joined: Date.now() }); else if (this.name) this.put(email, { name: this.name }); this.code = null; return { email, city: '', about: NOBODY, ...this.all()[email] }; },
  async pull(me) { const x = this.all()[me.email]; if (!x) throw oops('signed out'); return { email: me.email, city: '', about: NOBODY, ...x }; },
  async push(me, state) { this.put(me.email, { state }); }, async setSub(me, sub, joined) { this.put(me.email, { sub, ...(joined && { joined }) }); },
  async city(me, c) { this.put(me.email, { city: c }); return c; }, async about(me, x) { const a = { ...NOBODY, ...this.all()[me.email]?.about, ...x, at: Date.now() }; this.put(me.email, { about: a }); return a; }, async remove(me) { this.put(me.email, null); }, async out() {}, async settings() { return null; }, async use() {}, async forget() {}, async consent() {},
};
const LiveServer = {
  async call(path, { method = 'GET', body, me, prefer, again, stay } = {}) {
    if (me && me.exp < Date.now() + 60000 && !again) await this.fresh(me); let r;
    try { r = await fetch(CONFIG.server.url + path, { method, keepalive: !!stay, headers: { apikey: CONFIG.server.key, Authorization: 'Bearer ' + (me?.token || CONFIG.server.key), 'Content-Type': 'application/json', ...(prefer && { Prefer: prefer }) }, body: body && JSON.stringify(body) }); } catch (e) { throw oops('No connection. Please check the internet and try again.'); }
    const t = await r.text(), j = t ? JSON.parse(t) : null; if (!r.ok) throw Object.assign(oops(r.status === 429 ? 'Please wait a minute, then ask for a new code.' : 'That did not work. Please try again.'), { status: r.status, code: j?.error_code || j?.code }); return j;
  },
  keep(me, j) { Object.assign(me, { id: j.user.id, token: j.access_token, renew: j.refresh_token, exp: Date.now() + j.expires_in * 1000 }); return me; },
  // one renewal at a time: a renewal token works only once
  fresh(me) { return (this.busy ??= this.call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: me.renew } }).then((j) => { this.keep(me, j); if (Me.now === me) store('sadhana-account', me); }).finally(() => { this.busy = null; })); },
  async send(email, name, isNew) { this.name = name; try { await this.call('/auth/v1/otp', { method: 'POST', body: { email, create_user: isNew, data: name ? { name } : {} } }); } catch (e) { if (!isNew && /otp_disabled|signup_disabled|user_not_found/.test(e.code)) throw oops('There is no account with this email yet. Check the spelling, or create an account.'); throw e; } },
  async verify(email, code) { let j; try { j = await this.call('/auth/v1/verify', { method: 'POST', body: { type: 'email', email, token: code } }); } catch (e) { throw e.status ? oops('That code is not right, or it is too old. Please check it.') : e; } const me = this.keep({ email, name: j.user.user_metadata?.name || this.name || '' }, j); const f = await this.facts(me); return { ...me, ...f }; },
  async facts(me) { const [p, m, city, about] = await Promise.all([this.call('/rest/v1/progress?select=state', { me }), this.call('/rest/v1/membership?select=joined,plan,status,until', { me }), this.city(me).catch(() => undefined), this.about(me).catch(() => undefined)]), x = m?.[0]; return { state: p?.[0]?.state, joined: x ? Date.parse(x.joined) : Date.now(), sub: x?.status ? { plan: x.plan, status: x.status, until: Date.parse(x.until) } : null, ...(typeof city === 'string' && { city }), ...(about?.likes && { about }) }; },
  // server/places.sql. Without c it only reads
  async city(me, c) { return this.call('/rest/v1/rpc/app_city', { method: 'POST', me, body: c === undefined ? {} : { p_city: c, p_set: true } }); },
  // server/about.sql. Without x it only reads
  async about(me, x) { return this.call('/rest/v1/rpc/app_about', { method: 'POST', me, body: x ? { p: x } : {} }); },
  async pull(me) { const f = await this.facts(me); return { ...me, ...f }; },
  async push(me, state) { await this.call('/rest/v1/progress?on_conflict=user_id', { method: 'POST', me, prefer: 'resolution=merge-duplicates,return=minimal', body: { user_id: me.id, state } }); },
  async remove(me) { await this.call('/rest/v1/rpc/delete_my_account', { method: 'POST', me, body: {} }); }, async out(me) { await this.call('/auth/v1/logout', { method: 'POST', me }).catch(() => {}); },
  // people without an account: a random number for this phone, minutes today, days finished. server/usage.sql
  async use(x) { await this.call('/rest/v1/rpc/app_use', { method: 'POST', body: x, stay: 1 }); }, async forget(id) { await this.call('/rest/v1/rpc/app_forget', { method: 'POST', body: { p_phone: id } }); },
  // what was agreed to, one row for each answer. server/consent.sql
  async consent(me, x) { await this.call('/rest/v1/rpc/app_consent', { method: 'POST', me, body: x }); },
  async settings() { return (await this.call('/rest/v1/settings?select=*'))?.[0]; },
};
const Server = LIVE ? LiveServer : TestServer;
