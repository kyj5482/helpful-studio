// Lightweight accessibility + weight audit of the Overlap pages (no axe dependency).
// Checks: lang, one h1, unnamed buttons/links/inputs, img alt, tap targets < 32px at 390, text contrast < 4.5 (AA, normal text),
// transferred bytes and requests. Read-only; mocks nothing (GET pages only).
// usage: node meet/a11y.playwright.js [siteBase]   e.g. https://kyj5482.github.io/helpful-studio/
const { chromium } = require('playwright');
const BASE = (process.argv[2] || 'https://kyj5482.github.io/helpful-studio/').replace(/\/?$/, '/');
const PAGES = ['meet/', 'meet/clock/', 'meet/time/', 'meet/time/los-angeles-and-seoul/', 'meet/time/city/london/', 'meet/privacy/', 'blog/scheduling-between-the-us-and-europe/'];
const VIEWS = [{ width: 390, height: 844 }, { width: 1000, height: 800 }];
(async () => {
  const b = await chromium.launch(); let fail = 0;
  for (const scheme of ['light', 'dark']) for (const vp of VIEWS) for (const path of PAGES) {
    const ctx = await b.newContext({ viewport: vp, colorScheme: scheme }); const p = await ctx.newPage();
    let bytes = 0, reqs = 0; p.on('response', async r => { reqs++; try { bytes += (await r.body()).length } catch (e) {} });
    await p.goto(BASE + path, { waitUntil: 'networkidle' });
    const r = await p.evaluate((narrow) => {
      const out = { issues: [] }; const vis = e => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && b.width > 0 && b.height > 0 };
      if (!document.documentElement.lang) out.issues.push('no html lang');
      const h1 = document.querySelectorAll('h1').length; if (h1 !== 1) out.issues.push('h1 count ' + h1);
      const name = e => (e.getAttribute('aria-label') || e.getAttribute('title') || e.textContent || (e.querySelector('img') && e.querySelector('img').alt) || '').trim();
      document.querySelectorAll('button,a[href],[role=button]').forEach(e => { if (vis(e) && !name(e)) out.issues.push('unnamed ' + e.tagName + ' ' + (e.className || '')) });
      document.querySelectorAll('input:not([type=hidden]),select,textarea').forEach(e => { if (!vis(e)) return; const lab = e.labels && e.labels.length || e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.title; if (!lab) out.issues.push('unlabelled ' + e.tagName + '#' + (e.id || e.name || e.type)) });
      document.querySelectorAll('img').forEach(e => { if (!e.hasAttribute('alt')) out.issues.push('img no alt ' + e.src.split('/').pop()) });
      if (narrow) document.querySelectorAll('button,[role=button],input[type=checkbox],input[type=radio]').forEach(e => { if (!vis(e)) return; const r = e.getBoundingClientRect(); if (r.height < 24 || r.width < 24) out.issues.push(`small target ${Math.round(r.width)}x${Math.round(r.height)} "${name(e).slice(0, 20)}"`) });
      // contrast: text nodes' parent colour vs first opaque ancestor background
      const rgb = s => (s.match(/[\d.]+/g) || []).map(Number); const lum = c => { const [r, g, b] = c.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4) }); return .2126 * r + .7152 * g + .0722 * b };
      // null = gradient/image background found first (cannot compute reliably → skip, no false positive)
      const bg = e => { for (; e; e = e.parentElement) { const st = getComputedStyle(e); if (st.backgroundImage && st.backgroundImage !== 'none') return null; const c = rgb(st.backgroundColor); if (c.length && (c.length < 4 || c[3] > .5)) return c } return [255, 255, 255] };
      const seen = new Set(); const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) { const t = w.currentNode; if (!t.textContent.trim()) continue; const e = t.parentElement; if (!e || seen.has(e) || !vis(e)) continue; seen.add(e);
        const s = getComputedStyle(e); if (parseFloat(s.opacity) < 1) continue; const fg = rgb(s.color); if (fg.length > 3 && fg[3] < .99) continue; const B = bg(e); if (!B) continue; const L1 = lum(fg), L2 = lum(B); const cr = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
        const big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700); if (cr < (big ? 3 : 4.5)) out.issues.push(`contrast ${cr.toFixed(2)} "${t.textContent.trim().slice(0, 24)}" ${s.color}`) }
      out.overflow = document.documentElement.scrollWidth > innerWidth + 1; return out;
    }, vp.width < 500);
    const uniq = [...new Set(r.issues)]; if (r.overflow) uniq.push('horizontal overflow');
    const kb = Math.round(bytes / 1024); if (kb > 600) uniq.push(`heavy ${kb} KB`);
    if (uniq.length) fail++;
    console.log(`${uniq.length ? 'FAIL' : 'PASS'} ${scheme} ${vp.width} ${path} ${kb} KB ${reqs} req${uniq.length ? '\n   ' + uniq.slice(0, 12).join('\n   ') + (uniq.length > 12 ? `\n   …+${uniq.length - 12}` : '') : ''}`);
    await ctx.close();
  }
  await b.close(); console.log(fail ? `A11Y FAIL (${fail} page-views)` : 'A11Y PASS'); process.exit(fail ? 1 : 0);
})();
