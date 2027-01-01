// Lightweight accessibility + weight audit of the Overlap pages (no axe dependency).
// Checks: lang, one h1, unnamed buttons/links/inputs, img alt, tap targets < 32px at 390, text contrast < 4.5 (AA, normal text),
// transferred bytes and requests. Read-only; mocks nothing (GET pages only).
// usage: node meet/a11y.playwright.js [siteBase]   e.g. https://kyj5482.github.io/helpful-studio/
const { chromium } = require('playwright');
const BASE = (process.argv[2] || 'https://kyj5482.github.io/helpful-studio/').replace(/\/?$/, '/');
const PAGES = process.env.A11Y_ONLY ? [process.env.A11Y_ONLY] : ['meet/', 'meet/clock/', 'meet/dst/', 'meet/korea-time/', 'host/', 'meet/time/', 'meet/time/los-angeles-and-seoul/', 'meet/time/city/london/', 'meet/privacy/', 'blog/', 'blog/scheduling-between-the-us-and-europe/', 'feedback/'];
const VIEWS = [{ width: 390, height: 844 }, { width: 1000, height: 800 }];
(async () => {
  const b = await chromium.launch(); let fail = 0;
  for (const scheme of process.env.A11Y_SCHEME ? [process.env.A11Y_SCHEME] : ['light', 'dark']) for (const vp of VIEWS) for (const path of PAGES) {
    const ctx = await b.newContext({ viewport: vp, colorScheme: scheme }); const p = await ctx.newPage();
    let bytes = 0, reqs = 0; p.on('response', async r => { reqs++; try { bytes += (await r.body()).length } catch (e) {} });
    await p.goto(BASE + path, { waitUntil: 'networkidle' });
    const audit = ([narrow, only]) => {
      const out = { issues: [] }; const vis = e => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && b.width > 0 && b.height > 0 };
      if (!only) {
      if (!document.documentElement.lang) out.issues.push('no html lang');
      const h1 = document.querySelectorAll('h1').length; if (h1 !== 1) out.issues.push('h1 count ' + h1);
      const name = e => (e.getAttribute('aria-label') || e.getAttribute('title') || e.textContent || (e.querySelector('img') && e.querySelector('img').alt) || '').trim();
      document.querySelectorAll('button,a[href],[role=button]').forEach(e => { if (vis(e) && !name(e)) out.issues.push('unnamed ' + e.tagName + ' ' + (e.className || '')) });
      document.querySelectorAll('input:not([type=hidden]),select,textarea').forEach(e => { if (!vis(e)) return; const lab = e.labels && e.labels.length || e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.title; if (!lab) out.issues.push('unlabelled ' + e.tagName + '#' + (e.id || e.name || e.type)) });
      document.querySelectorAll('img').forEach(e => { if (!e.hasAttribute('alt')) out.issues.push('img no alt ' + e.src.split('/').pop()) });
      if (narrow) document.querySelectorAll('button,[role=button],input[type=checkbox],input[type=radio]').forEach(e => { if (!vis(e)) return; const r = (/^(checkbox|radio)$/.test(e.type) && e.closest('label') || e).getBoundingClientRect(); /* a tap on its label ticks a box too */ if (r.height < 24 || r.width < 24) out.issues.push(`small target ${Math.round(r.width)}x${Math.round(r.height)} "${name(e).slice(0, 20)}"`) });
      }
      // contrast: text nodes' parent colour vs first opaque ancestor background
      const rgb = s => (s.match(/[\d.]+/g) || []).map(Number); const lum = c => { const [r, g, b] = c.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4) }); return .2126 * r + .7152 * g + .0722 * b };
      // the colours really behind a text: every see-through layer (tint, gradient stop) blended onto the solid one below; worst stop counts; null = picture (skip).
      // W192 12-30: tints under 50% and most gradients used to be skipped, so '1 yes' on a popular time (2.94:1) passed for weeks.
      const over = (t, u) => { const a = t.length < 4 ? 1 : t[3]; return [0, 1, 2].map(i => t[i] * a + u[i] * (1 - a)) }, solid = c => c.length < 4 || c[3] > .99;
      const bg = e => { const up = []; let base = [[255, 255, 255]]; for (; e; e = e.parentElement) { const st = getComputedStyle(e), bi = st.backgroundImage, c = rgb(st.backgroundColor);
        if (bi && bi !== 'none') { if (/url\(/.test(bi)) return null; const q = (bi.match(/rgba?\([^)]*\)/g) || []).map(rgb); if (!q.length) return null; if (q.every(solid)) { base = q; break } up.push(q) }
        if (c.length && solid(c)) { base = [c]; break } if (c.length && c[3] > 0) up.push([c]) }
        for (const l of up.reverse()) base = base.flatMap(b => l.map(t => over(t, b))).slice(0, 16); return base };
      const seen = new Set(); const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) { const t = w.currentNode; if (!t.textContent.trim()) continue; const e = t.parentElement; if (!e || seen.has(e) || !vis(e) || (only && !e.closest(only)) || e.closest('[disabled],.ac.x')) continue; seen.add(e); if (only) out.checked = (out.checked || 0) + 1;
        const s = getComputedStyle(e); if (parseFloat(s.opacity) < 1) continue; const fg = rgb(s.color); if (fg.length > 3 && fg[3] < .99) continue; const B = bg(e); if (!B) continue; const L1 = lum(fg); const cr = Math.min(...B.map(c => { const L2 = lum(c); return (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05) }));
        const big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700); if (cr < (big ? 3 : 4.5)) out.issues.push(`contrast ${cr.toFixed(2)} "${t.textContent.trim().slice(0, 24)}" ${s.color}`) }
      out.overflow = document.documentElement.scrollWidth > innerWidth + 1; return out;
    };
    const r = await p.evaluate(audit, [vp.width < 500, null]);
    const kb = Math.round(bytes / 1024), req0 = reqs; // first-load weight only (stateful passes below navigate again)
    const uniq = [...new Set(r.issues)]; if (r.overflow) uniq.push('horizontal overflow');
    // H3 12-30: Host Kit was only checked empty; the kit with all tools is what a host uses
    if (path === 'host/') {
      try { await p.click('#demo'); await p.waitForSelector('#aq', { timeout: 5000 }); await p.click('[data-a=askx]'); await p.waitForTimeout(500); const h = await p.evaluate(audit, [vp.width < 500, null]); h.issues.forEach(i => uniq.push('workspace ' + i)); if (h.overflow) uniq.push('workspace: horizontal overflow'); // H5: the Today view, then everything on one page
        await p.click('#nav a[href="#all"]'); await p.waitForSelector('#k-fix', { timeout: 5000 }); await p.waitForTimeout(300); const g = await p.evaluate(audit, [vp.width < 500, null]); g.issues.forEach(i => uniq.push('kit ' + i)); if (g.overflow) uniq.push('kit: horizontal overflow'); } catch (e) { uniq.push('kit state not reached: ' + e.message.split('\n')[0]) }
    }
    // stateful pass (12-12): selected 'When can YOU meet?' cells — dark-mode green-on-purple bug slipped past the static pass
    if (path === 'meet/') {
      try { await p.click('text=+ Seoul'); await p.click('text=Next week (Mon–Fri)'); await p.waitForSelector('.ac.on', { timeout: 5000 });
        const g = await p.evaluate(audit, [false, '.ac.on']);
        if (!g.checked) uniq.push('grid: no selected-cell text found'); g.issues.forEach(i => uniq.push('grid ' + i));
        if (g.overflow) uniq.push('grid: horizontal overflow');
        const all = await p.evaluate(audit, [vp.width < 500, null]); all.issues.forEach(i => uniq.push('grid page ' + i)); // W192: legend + guests' hours in the cells
      } catch (e) { uniq.push('grid state not reached: ' + e.message.split('\n')[0]) }
      // all-night note pass (12-14 16:25 QA): the calm .anote status card (shipped 15:25 for far-apart guests) only renders in that state — contrast + overflow + role=status
      try { await p.goto(BASE + 'meet/?ref=clock#/?tz=America/Los_Angeles&g=Europe/London&g=Asia/Seoul&g=Asia/Kolkata', { waitUntil: 'networkidle' }); await p.reload({ waitUntil: 'networkidle' });
        await p.waitForSelector('.anote', { timeout: 5000 });
        const n = await p.evaluate(audit, [false, '.anote']);
        if (!n.checked) uniq.push('anote: no text found'); n.issues.forEach(i => uniq.push('anote ' + i));
        if (n.overflow) uniq.push('anote: horizontal overflow');
        const rs = await p.$eval('.anote', e => e.getAttribute('role')); if (rs !== 'status') uniq.push('anote: role=' + rs);
      } catch (e) { uniq.push('anote state not reached: ' + e.message.split('\n')[0]) }
      // voter pass (12-12 15:25): a voter's tapped slots (.slot.mine) were white text on pale green in dark mode. Mocked poll GET, nothing written.
      try { const t = new Date(Date.now() + 5 * 864e5); t.setUTCHours(15, 0, 0, 0); const sl = [0, 1, 2, 3].map(i => new Date(+t + i * 36e5).toISOString());
        await p.route('**/api/polls/a11yvoter001', r => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ poll: { id: 'a11yvoter001', title: 'A11y voter check', slots: sl, duration: 60, finalSlot: null }, votes: [['Mina', [1, 2]], ['Lee', [1, 2]], ['Ana', [1]]].map(([name, k]) => ({ name, tz: 'Asia/Seoul', slots: k.map(i => sl[i]) })) }) }));
        await p.goto(BASE + 'meet/#/p/a11yvoter001', { waitUntil: 'networkidle' }); await p.reload({ waitUntil: 'networkidle' });
        await p.click('.slot >> nth=0'); await p.waitForSelector('.slot.mine', { timeout: 5000 }); await p.waitForTimeout(400);
        const v = await p.evaluate(audit, [false, '.slot.mine']);
        if (!v.checked) uniq.push('voter: no selected-slot text found'); v.issues.forEach(i => uniq.push('voter ' + i));
        if (!/3 yes/.test(await p.innerText('.days'))) uniq.push('voter: no counts shown'); const all = await p.evaluate(audit, [vp.width < 500, null]); all.issues.forEach(i => uniq.push('voter page ' + i)); // W192: counts on the tinted buttons
        if (process.env.A11Y_SHOTS) await p.screenshot({ path: `${process.env.A11Y_SHOTS}/a11y-voter-${scheme}-${vp.width}.png`, fullPage: true });
      } catch (e) { uniq.push('voter state not reached: ' + e.message.split('\n')[0]) }
      // organizer pass (12-14 21:25 QA): the organizer results view (best-times rows + muted .gz guest-city line shipped 20:25, guest list, share card)
      // was never audited. Mock API via config.js override + localStorage meetMock; nothing is written to the live API.
      try { await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
        await p.goto(BASE + 'meet/', { waitUntil: 'networkidle' });
        const t = new Date(Date.now() + 6 * 864e5); t.setUTCHours(2, 0, 0, 0); const sl = [0, 1].map(i => new Date(+t + i * 36e5).toISOString());
        await p.evaluate(s => { localStorage.setItem('meetMock', JSON.stringify({ a11yorg00001: { poll: { id: 'a11yorg00001', title: 'A11y organizer check', slots: s, duration: 60, finalSlot: null }, org: 'x', votes: { Mina: [s[0]], Sam: s } } })); localStorage.setItem('org_a11yorg00001', 'x'); localStorage.setItem('zones_a11yorg00001', JSON.stringify(['Europe/London', 'Asia/Seoul'])) }, sl);
        await p.goto(BASE + 'meet/#/p/a11yorg00001', { waitUntil: 'networkidle' }); await p.waitForSelector('.best li .gz', { timeout: 5000 }); await p.waitForTimeout(300);
        const o = await p.evaluate(audit, [vp.width < 500, '.best']);
        if (!o.checked) uniq.push('organizer: no best-times text found'); o.issues.forEach(i => uniq.push('organizer ' + i));
        if (o.overflow) uniq.push('organizer: horizontal overflow');
        const all = await p.evaluate(audit, [vp.width < 500, 'main, body']); all.issues.forEach(i => uniq.push('organizer page ' + i));
        await p.unroute('**/config.js');
      } catch (e) { uniq.push('organizer state not reached: ' + e.message.split('\n')[0]) }
      // final-time pass (12-30 QA, W188): the card every guest ends on was never audited: organizer (with the call link field), then a guest whose time moved, then the meeting over. Mock API only.
      try { await p.route('**/config.js', r => r.fulfill({ body: "window.MEET_API='';", contentType: 'text/javascript' }));
        const t = new Date(Date.now() + 6 * 864e5); t.setUTCHours(2, 0, 0, 0); const sl = [0, 1, -240].map(i => new Date(+t + i * 36e5).toISOString()), F = 'a11yfinal001';
        for (const [n, final, org, was] of [['final organizer', sl[0], 1], ['final guest, moved', sl[0], 0, sl[1]], ['final over', sl[2], 0]]) {
          await p.goto('about:blank'); await p.goto(BASE + 'meet/', { waitUntil: 'networkidle' });
          await p.evaluate(([s, F, final, org, was]) => { localStorage.setItem('meetMock', JSON.stringify({ [F]: { poll: { id: F, title: 'A11y final check', slots: s, duration: 90, finalSlot: final, orgTz: 'America/New_York' }, org: 'x', votes: { Mina: [s[0]], Sam: [s[1]] } } })); org ? localStorage.setItem('org_' + F, 'x') : localStorage.removeItem('org_' + F); was ? localStorage.setItem('fin_' + F, was + '|') : localStorage.removeItem('fin_' + F); }, [sl, F, final, org, was]);
          await p.goto('about:blank'); await p.goto(BASE + 'meet/#/p/' + F, { waitUntil: 'networkidle' }); await p.waitForSelector('.card.final', { timeout: 5000 }); await p.waitForTimeout(300);
          if (org && !await p.$('#where')) uniq.push(n + ': no call link field'); if (was && !await p.$('.moved')) uniq.push(n + ': no moved note');
          const c = await p.evaluate(audit, [vp.width < 500, '.card.final']); if (!c.checked) uniq.push(n + ': no text found'); c.issues.forEach(i => uniq.push(n + ' ' + i));
          const all = await p.evaluate(audit, [vp.width < 500, null]); all.issues.forEach(i => uniq.push(n + ' page ' + i)); if (all.overflow) uniq.push(n + ': horizontal overflow');
          if (process.env.A11Y_SHOTS) await p.screenshot({ path: `${process.env.A11Y_SHOTS}/a11y-${n.replace(/\W+/g, '-')}-${scheme}-${vp.width}.png`, fullPage: true });
        }
        await p.unroute('**/config.js');
      } catch (e) { uniq.push('final state not reached: ' + e.message.split('\n')[0]) }
    }
    // clock #dst pass (12-14 06:25 QA): a picked weekday chip + the dated shift list only render after a tap — the static pass never saw them
    if (path === 'meet/clock/') {
      try { await p.goto(BASE + 'meet/clock/#c=Asia/Seoul,America/New_York,Europe/London,Australia/Sydney', { waitUntil: 'networkidle' });
        await p.click('#dstw button:has-text("Wed")'); await p.waitForSelector('#dstl li', { timeout: 5000 }); await p.waitForTimeout(300);
        const d = await p.evaluate(audit, [false, '#dst']);
        if (!d.checked) uniq.push('dst: no card text found'); d.issues.forEach(i => uniq.push('dst ' + i));
        if (d.overflow) uniq.push('dst: horizontal overflow');
        const pressed = await p.$$eval('#dstw button', l => l.filter(x => x.getAttribute('aria-pressed') === 'true').length);
        if (pressed !== 1) uniq.push('dst: weekday chips need exactly 1 aria-pressed=true, got ' + pressed);
      } catch (e) { uniq.push('dst state not reached: ' + e.message.split('\n')[0]) }
    }
    if (kb > 600) uniq.push(`heavy ${kb} KB`);
    if (uniq.length) fail++;
    console.log(`${uniq.length ? 'FAIL' : 'PASS'} ${scheme} ${vp.width} ${path} ${kb} KB ${req0} req${uniq.length ? '\n   ' + uniq.slice(0, 12).join('\n   ') + (uniq.length > 12 ? `\n   …+${uniq.length - 12}` : '') : ''}`);
    await ctx.close();
  }
  await b.close(); console.log(fail ? `A11Y FAIL (${fail} page-views)` : 'A11Y PASS'); process.exit(fail ? 1 : 0);
})();
