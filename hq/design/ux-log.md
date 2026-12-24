- 2026-12-24 01:05 UTC GROWTH/W50: create, guest, organizer, final card (faked API), clock, DST, pair, hub at 320/360 and 390 with 1.6x text; screenshots read.
  Leak: 'PST · UTC−8 · We…' hid the current time, the days line hid the last day; large text pushed the final card 61 px off screen and cut the name box to 'Your na'.
  Fix: lines wrap; the final card decides by its own text size; the name box takes its own row when tight. Guard: bigtext.playwright (FAIL pre-fix, PASS fix). Open: at 320 px the final card's times still take two lines.
- 2026-12-24 02:03 UTC DISTRIBUTION/W51: create, guest, organizer on a phone held sideways (844x390, 667x375; faked API) + held presses on the floating Create button at 390/844/1000; screenshots read.
  Leak: the floating Create button jumped 118 px while pressed, so many presses made no poll (every screen size); sideways a guest saw no time before scrolling.
  Fix: centring without a transform; compact poll card and bar when sideways. Guard: landscape.playwright (FAIL pre-fix, PASS fix). Open: with a browser toolbar the sideways screen is lower than tested; the last card on the organizer page not reviewed sideways.
- 2026-12-24 03:05 UTC PRODUCT/W52: held presses on every visible main button (grid cells left out) of create, guest, organizer, final card (faked API), clock, DST, feedback at 390/1000; clock screenshots read.
  Leak: the world clock rebuilt its list during a press: while typing a name, another city's ✕ or '+ Name' did nothing; keyboard focus was lost every 15 s.
  Fix: a refresh waits for the end of the press and puts focus back. Guard: clockpress.playwright (FAIL pre-fix, PASS fix). Open: at 390 the clock's '+ Name' button wraps to its own line under some cities.
- 2026-12-24 04:04 UTC QA/W53: time cells of organizer and guest by touch at 390 (emulated iPhone, faked API): quick, 0.9 s, 1.5 s and slipping taps, swipes, two fingers, grips; screenshots read.
  Leak: a tap over 0.6 s or slipping 8 px was dropped without a word; a slipping tap on a grip did nothing.
  Fix: same cell and < 20 px = a tap, however long. Guard: slowtap.playwright (FAIL pre-fix, PASS fix). Open: not felt on a real phone.
