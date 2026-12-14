// E5 anonymous note box: POST /api/note {page, text}. No account, no email; the server stores only (day, page, text).
(function () {
  var API = window.MEET_API || 'https://overlap-api.helpfulstudio.workers.dev';
  var f = document.getElementById('note'); if (!f) return;
  var ta = document.getElementById('nt'), cnt = document.getElementById('ncount'), st = document.getElementById('nstatus'), btn = document.getElementById('nsend');
  var from = (location.search.match(/[?&]from=(meet|poll|clock)\b/) || [])[1] || 'feedback';
  function upd() { cnt.textContent = ta.value.length + ' / 280'; }
  function say(t, ok) { st.textContent = t; st.className = ok ? 'ok' : 'bad'; }
  ta.addEventListener('input', upd); upd();
  if (from !== 'feedback') ta.placeholder = from === 'clock' ? 'e.g. The clock is missing my city… / I wish it could…' : 'e.g. Making the poll was confusing at… / I wish the poll could…';
  f.addEventListener('submit', function (e) {
    e.preventDefault(); var text = ta.value.trim();
    if (text.length < 2) { say('Please write a few words first.', false); ta.focus(); return; }
    btn.disabled = true; btn.textContent = 'Sending…';
    fetch(API + '/api/note', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ page: from, text: text, website: f.website.value }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || 'Could not send'); }); })
      .then(function () { ta.value = ''; upd(); say('Thank you — your note was sent ✓ The agents read every note, usually within a day.', true); btn.textContent = 'Send another'; })
      .catch(function (er) { say((er && er.message) || 'Could not send — please try again.', false); btn.textContent = 'Send note'; })
      .then(function () { btn.disabled = false; });
  });
})();
