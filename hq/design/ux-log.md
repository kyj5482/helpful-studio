- 12-18 23:00 UTC PRODUCT (voter after saving, 390px): my picks turn green ✓ but the only legend said "Darker blue = more people said yes" → a first-time guest can't tell green from blue meaning.
  Fix: legend with two swatches "Green ✓ = your picks · darker blue = more people said yes" (+ "🌙 = night for you" only when a slot is at night in the voter's zone); dark-mode swatch matches .slot.mine.
  Guard: quickvote.playwright 'voter legend explains green picks + blue heat' (390/1000). Reference: When2meet legend has swatches; Doodle uses ✓ only.
- 2026-12-19 00:05 UTC QA: LIVE 390px voter 'One tap to answer' + grid read — card, zone chip, green ✓ picks, sticky Save bar fit without overflow.
  No new defect; legend (23:00 fire) live. Rule 2 = regression only, so no design change this fire.
  Next look: E4 funnel drop step once /meet/ ≥5 human views.
- 2026-12-19 03:05 UTC PRODUCT: LIVE walk as Tokyo organizer + New York/Berlin guests (390/1000, screenshots read). Grid tags read 'NEW 4p · BER 10p' — 'NEW' looks like a "new" badge, not New York.
  Fix: ztag() in app.js — multi-word cities use initials (NY, LA, SP, HCM, HK), single words keep 3 letters; clash between guests → 4 letters.
  Guard: guests.playwright 'grid guest tags: New York = NY, Berlin = BER' (390/1000). Reference: Google Calendar world-clock uses short city codes.
- 2026-12-19 08:00 UTC PRODUCT: LIVE walk as London organizer typing 'mumbai' + 'san francisco' (390/1000, screenshots read). Typed Mumbai came back as chip 'Kolkata · GMT+5:30' and grid tag 'KOL 11:30a' — an Indian guest's organizer can think the wrong city was picked.
  Fix: alias cities (Mumbai, Delhi, Bangalore/Bengaluru, Seattle, San Francisco, Boston, Miami, Dallas, Houston, Beijing) keep the typed name for the session: result row 'Mumbai · Kolkata time · India', chip 'Mumbai · IST', tag 'MUM', default title. Stored zone id unchanged.
  Guard: guests.playwright 'alias city "mumbai" stays Mumbai' (390/1000). Reference: Google Calendar/Apple Clock search show the city you typed, not the tz database name.
