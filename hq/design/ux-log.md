- 2026-12-23 23:03 UTC PRODUCT/W48: a guest and an organizer who answer in New York and come back in Tokyo (faked API), 390/1000; screenshots read.
  Leak: none in the times. At 390 the final card's zone list is ragged: 'New York (organizer)' wraps its time, 'Seoul' starts in another column.
  Fix: page weight only (minified scripts, 5.1 KB gz less). Open: one column for the zone list (.fz .zl .zc).
- 2026-12-24 00:12 UTC QA/W49: final card with 5 zones, one with '(organizer)', one at night (faked API), 320/375/390/1000; screenshots read.
  Leak: each row had its own columns, so times started in 3 places; on a phone 'EST' fell to a second line.
  Fix: one shared column; the time stays on one line from 375 px. Guard: finalzones.playwright (FAIL pre-fix, PASS fix). Open: at 320 px times still take two lines.
- 2026-12-24 01:05 UTC GROWTH/W50: create, guest, organizer, final card (faked API), clock, DST, pair, hub at 320/360 and 390 with 1.6x text; screenshots read.
  Leak: 'PST · UTC−8 · We…' hid the current time, the days line hid the last day; large text pushed the final card 61 px off screen and cut the name box to 'Your na'.
  Fix: lines wrap; the final card decides by its own text size; the name box takes its own row when tight. Guard: bigtext.playwright (FAIL pre-fix, PASS fix). Open: at 320 px the final card's times still take two lines.
- 2026-12-24 02:03 UTC DISTRIBUTION/W51: create, guest, organizer on a phone held sideways (844x390, 667x375; faked API) + held presses on the floating Create button at 390/844/1000; screenshots read.
  Leak: the floating Create button jumped 118 px while pressed, so many presses made no poll (every screen size); sideways a guest saw no time before scrolling.
  Fix: centring without a transform; compact poll card and bar when sideways. Guard: landscape.playwright (FAIL pre-fix, PASS fix). Open: with a browser toolbar the sideways screen is lower than tested; the last card on the organizer page not reviewed sideways.
