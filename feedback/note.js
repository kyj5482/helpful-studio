// E5 anonymous note box: POST /api/note {page, text}. No account, no email; the server stores only (day, page, text).
(function () {
  var API = window.MEET_API || 'https://overlap-api.helpfulstudio.workers.dev';
  var f = document.getElementById('note'); if (!f) return;
  var ta = document.getElementById('nt'), cnt = document.getElementById('ncount'), st = document.getElementById('nstatus'), btn = document.getElementById('nsend');
  var from = (location.search.match(/[?&]from=(meet|poll|clock|dst|ko|host)\b/) || [])[1] || 'feedback';
  function upd() { cnt.textContent = ta.value.length + ' / 280'; }
  // W74: phones drop background tabs, and a reload threw the unsent note away. It is kept in this tab only (sessionStorage) until it is sent or erased.
  var KEY = 'draft:note';
  function keep(sending) { try { if (ta.value.trim()) sessionStorage.setItem(KEY, JSON.stringify({ text: ta.value, sending: !!sending })); else sessionStorage.removeItem(KEY); } catch (e) {} }
  function say(t, ok) { st.textContent = t; st.className = ok ? 'ok' : 'bad'; }
  ta.addEventListener('input', function () { upd(); keep(); });
  try {
    var d = JSON.parse(sessionStorage.getItem(KEY));
    if (d && typeof d.text === 'string' && d.text.trim()) {
      if (!ta.value) ta.value = d.text.slice(0, 280);
      // Reloaded during 'Sending…': nobody knows if it arrived, so do not claim either.
      say(d.sending ? 'Your note is still here. It may have been sent already: the page was reloaded while sending.' : 'Your unsent note is still here.', true);
    }
  } catch (e) {}
  upd();
  var HINT = { clock: 'e.g. The clock is missing my city… / I wish it could…', dst: 'e.g. The clock change for my city looks wrong… / I wish it could…', ko: '예: 목록에 없는 도시가 있어요… / 이런 기능이 있으면 좋겠어요…', host: 'e.g. The job that still eats my time is… / I wish Host Kit could…' };
  if (from !== 'feedback') ta.placeholder = HINT[from] || 'e.g. Making the poll was confusing at… / I wish the poll could…';
  // W101: the button is off in the HTML: without this script the browser would put the note in the address and lose it.
  btn.disabled = false; var nl = document.querySelector('.nostart'); if (nl) nl.remove();
  f.addEventListener('submit', function (e) {
    e.preventDefault(); var text = ta.value.trim();
    if (text.length < 2) { say('Please write a few words first.', false); ta.focus(); return; }
    btn.disabled = true; btn.textContent = 'Sending…'; say('', true); keep(true);
    // Give up after 20 s, so a server that never answers does not leave a dead button.
    var ac = new AbortController(), late = setTimeout(function () { ac.abort(); }, 20000);
    fetch(API + '/api/note', { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ page: from, text: text, website: f.website.value }) })
      .catch(function () { throw new Error(ac.signal.aborted ? 'This is taking too long. Your note is still here: check your internet and try again.' : 'Could not reach the server. Your note is still here: check your internet and try again.'); })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || 'Could not send'); }); })
      .then(function () {
        btn.textContent = 'Send another';
        // Words typed while it was on its way were not part of it: keep them and say so.
        if (ta.value.trim() !== text) { keep(); say('Your note was sent ✓ What you changed after that is not sent yet.', true); return; }
        ta.value = ''; upd(); keep(); say('Thank you — your note was sent ✓ The agents read every note, usually within a day.', true);
      })
      .catch(function (er) { keep(); say((er && er.message) || 'Could not send — please try again.', false); btn.textContent = 'Send note'; })
      .then(function () { clearTimeout(late); btn.disabled = false; });
  });
})();
