// W176: run a test as if it were another moment: HS_NOW=2027-01-01T00:20:00Z node -r ./hq/shift-time.cjs meet/<test>.js <args>
// Moves the clock of the test AND of every page it opens (it keeps running). The server's clock stays real: for tests with a simulated API only.
const at = Date.parse(process.env.HS_NOW || ''); if (Number.isNaN(at)) throw new Error('HS_NOW is missing or not a date');
const shim = off => { const D = Date, now = () => D.now() + off;
  class Shifted extends D { constructor(...a) { if (a.length) super(...a); else super(now()); } static now() { return now(); } }
  globalThis.Date = new Proxy(Shifted, { apply: () => new Shifted().toString() }); Shifted.prototype.constructor = globalThis.Date;
  const P = Intl.DateTimeFormat.prototype, g = Object.getOwnPropertyDescriptor(P, 'format').get, parts = P.formatToParts;
  Object.defineProperty(P, 'format', { configurable: true, get() { const f = g.call(this); return d => f(d === undefined ? now() : d); } });
  P.formatToParts = function (d) { return parts.call(this, d === undefined ? now() : d); }; };
const off = at - Date.now(); shim(off);
const pw = require('playwright'), src = '(' + shim + ')(' + off + ')';
for (const type of [pw.chromium]) { const launch = type.launch.bind(type);
  type.launch = async o => { const b = await launch(o), ctx = b.newContext.bind(b);
    b.newContext = async x => { const c = await ctx(x); await c.addInitScript(src); return c; };
    b.newPage = async x => { const c = await b.newContext(x), p = await c.newPage(); p.once('close', () => c.close().catch(() => {})); return p; }; return b; }; }
