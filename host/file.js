// H6: save to a file, read a saved workspace file. Loaded by app.js only when a file is chosen (size budget, H10). A new stored field must be added to clean() or it is lost here.
// A file can be damaged or come from someone else: only known fields of the right kind are taken over, never the object itself.
function clean(o) {
  if (!o || !Array.isArray(o.units)) return null;
  const arr = x => Array.isArray(x) ? x.filter(y => y !== null && y !== undefined) : [], str = (x, n) => typeof x === 'string' ? x.slice(0, n) : '', id = x => Number.isSafeInteger(x) && x > 0 && x < 1e9, num = x => Math.min(30, Math.max(1, Math.round(+x) || 1));
  const zone = z => { try { return typeof z === 'string' && /^[\w+\/-]{1,60}$/.test(z) && !!new Intl.DateTimeFormat('en', { timeZone: z }); } catch { return false; } };
  const date = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && plus(d, 0) === d, time = x => typeof x === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x), N = fresh(), ids = new Set();
  for (const u of arr(o.units).slice(0, 300)) { if (!id(u.id) || ids.has(u.id)) continue; ids.add(u.id); const v = { id: u.id, name: str(u.name, 60), beds: num(u.beds), guests: num(u.guests) };
    if (str(u.cl, 40).trim()) v.cl = str(u.cl, 40); if (zone(u.z)) { v.z = u.z; v.zn = str(u.zn, 60) || u.z; } for (const k of ['in', 'out']) if (time(u[k])) v[k] = u[k]; N.units.push(v); }
  for (const b of arr(o.books).slice(0, 9000)) if (ids.has(b.u) && date(b.s) && date(b.e) && b.e > b.s && b.e >= today()) { const v = { u: b.u, s: b.s, e: b.e, src: str(b.src, 80) || 'file' }; if (zone(b.g)) { v.g = b.g; v.gn = str(b.gn, 60) || b.g; } N.books.push(v); }
  if (Array.isArray(o.tools)) N.tools = TOOLS.map(x => x[0]).filter(k => o.tools.includes(k));
  for (const k of Object.keys(TPL)) if (typeof o.tpl?.[k] === 'string') N.tpl[k] = o.tpl[k].slice(0, 1500);
  N.extra = arr(o.extra).map(x => str(x, 120)).filter(Boolean).slice(0, 200);
  for (const u of ids) { const d = arr(o.done?.[u]).map(x => str(x, 120)).filter(Boolean).slice(0, 300); if (!d.length) continue;
    // Ticks of a cleaning that is over stay out (H13); arr(o.books) still has the stays that ended since the file was saved.
    const on = date(o.on?.[u]) && o.on[u] < today() ? o.on[u] : today(); if (!arr(o.books).some(b => b.u === u && date(b.e) && b.e > on && b.e <= today())) { N.done[u] = d; N.on[u] = on; } }
  const fid = new Set(); for (const f of arr(o.fixes).slice(0, 2000)) if (id(f.id) && !fid.has(f.id) && ids.has(f.u) && str(f.t, 160)) { fid.add(f.id); N.fixes.push({ id: f.id, u: f.u, t: str(f.t, 160) }); }
  // Lines of a rental that was removed need its name from n (H15); its number is never given to a new rental. by = the plans per cleaner (H17), w = the name as written.
  const all = {}, sent = t => {
    if (!t || !date(t.d) || t.d > today()) return null; const gone = {}, lines = L => arr(L).filter(l => { if (!/^\d+ \d{4}-\d\d-\d\d \d\d:\d\d (\d\d:\d\d)?$/.test(l)) return false; const [u, d] = l.split(' '), w = str(t.n?.[u], 60); if (!id(+u) || !date(d) || !ids.has(+u) && !w) return false; if (w) gone[u] = all[u] = w; return true; }).slice(0, 2000);
    const names = n => Object.fromEntries(Object.entries(n || {}).filter(([k, v]) => gone[k] && str(v, 60)).map(([k, v]) => [k, str(v, 60)]));
    return { d: t.d, L: lines(t.L), p: arr(t.p).filter(x => date(x.d) && x.d <= t.d).slice(0, 50).map(x => ({ d: x.d, L: lines(x.L), n: names(x.n) })), n: gone }; };
  N.sent = sent(o.sent); for (const [k, v] of Object.entries(o.by || {}).slice(0, 300)) { const x = /^c:./.test(k) && k.length < 99 && str(v?.w, 40) && sent(v); if (x) N.by[k] = { ...x, w: str(v.w, 40) }; }
  N.n = Math.max(0, ...ids, ...fid, ...Object.keys(all).map(Number)) + 1; return N;
}
async function readFile(i) {
  const no = t => { i.value = ''; say(t); }; let o; if (i.files[0].size > 5e6) return no('This file is too large to be a Host Kit file.');
  try { o = JSON.parse(await i.files[0].text()); } catch { return no('This is not a Host Kit file. Nothing was changed.'); }
  i.value = ''; const d = o && o.app === 'host-kit' ? clean(o.data) : null; if (!d) return no('This is not a Host Kit file. Nothing was changed.');
  if (o.v > 1) return no('This file is from a newer Host Kit. Reload this page, then open it again.');
  const w = new Date(o.saved); pend = { o: d, when: typeof o.saved === 'string' && !isNaN(w) ? w.toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '' };
  if (!hasData(mine())) return useFile(); draw(); $('v-file').querySelector('[data-a=usefile]').focus();
}
function useFile() {
  const o = pend.o; pend = null; demo = false; own = null; log = []; seek = null; S = o; const kept = save(); if (view !== 'all') go('today');
  draw(); scrollTo(0, 0); headOf(view === 'all' || !S.units.length ? 'v-units' : 'v-home').focus({ preventScroll: true }); if (kept) say('Opened: ' + sum(S));
}
function saveFile() {
  const a = document.createElement('a'), o = mine(); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'host-kit', v: 1, saved: new Date().toISOString(), data: o })], { type: 'application/json' })); a.download = 'host-kit-' + today() + '.json';
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); say('File made: ' + sum(o) + (demo ? '. The example is not in it.' : ''));
}
// One rental on paper: empty boxes, whatever is ticked on the screen. Printing the page itself (Ctrl+P) still prints the page.
const title = document.title, unpaper = () => { document.documentElement.classList.remove('sheet'); $('paper').textContent = ''; document.title = title; };
function printList() {
  const u = unit(pickU);
  onPaper(name(u) + ' cleaning checklist', `<h1>${esc(name(u))}</h1><p>Cleaning checklist · ${many(u.beds, 'bed')} · ${many(u.guests, 'guest')}</p><p class="fill"><span>Date</span><span>Cleaned by</span></p><ul>${checklist(u).map(t => `<li>${esc(t)}</li>`).join('')}</ul><p class="fill"><span>Damage or missing items</span></p><p class="fill"><span></span></p>`);
}
// The turnover plan on paper (H22): every cleaning of the next 30 days, week by week, with an empty box.
function printPlan() {
  const T = turnovers(30);
  onPaper('Turnover plan ' + today(), `<h1>Turnover plan</h1><p>${nice(today())} to ${nice(plus(today(), 30))} · ${many(T.length, 'cleaning')}</p>` + weeks(T, x => `<li>${esc(turnText([x]))}${ck(x.u) ? ' · ' + esc(label(ck(x.u))) : ''}</li>`));
}
// A list asked for in the question box (H23): one cleaner, one month. asked() is in say.js.
function printSome(b) {
  const { T, line, head, days } = asked(b.dataset.v);
  onPaper(head + ' ' + today(), `<h1>${esc(head)}</h1><p>${esc(days)} · ${many(T.length, 'cleaning')}</p>` + weeks(T, x => `<li>${esc(line(x))}</li>`));
}
function onPaper(t, h) {
  if (!window.print) return say('This browser cannot print. Copy the text instead.');
  $('paper').innerHTML = h; document.title = t; document.documentElement.classList.add('sheet'); $('msg').textContent = ''; print();
}
addEventListener('afterprint', unpaper);
// The question before a file replaces what is here; drawFile() in app.js shows it while a file waits (pend).
const askFile = () => `<p><strong>Replace what is on this device?</strong></p><ul><li>In the file: ${sum(pend.o)}${pend.when ? '<br><span class="muted">Saved ' + esc(pend.when) + '</span>' : ''}</li><li>On this device now: ${sum(mine())}</li></ul><p class="muted">The two are not mixed. What is on this device now will be gone.</p><div class="row"><button data-a="usefile">Replace with the file</button><button class="sec" data-a="nofile">Keep what is here</button></div>`;
