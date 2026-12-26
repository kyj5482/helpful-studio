#!/usr/bin/env python3
"""Drop whole-line // comments from the PUBLISHED copy of our scripts (the repo keeps them).
Usage: python3 hq/slim_js.py <siteDir>   (pages.yml runs it on _site; never run it on the repo itself)

Only lines whose first non-blank characters are // go, so code, strings and trailing comments stay byte for byte.
That is safe only while no string or comment can span lines, so a file with a template literal, a block comment or a
line-continuation backslash in its code is published as it is and reported. One exception (W28): template literals without
${} are fine when every // line sits outside them (an even number of backticks before it, none in it). Exit 1 = a result does not parse."""
import re, subprocess, sys
from pathlib import Path

def slim(src):
    """Returns (text, None), or (src, reason) when dropping comment lines cannot be proven safe."""
    ticks, outside = 0, '${' not in src
    for l in src.split('\n'):
        if re.match(r'\s*//', l): outside &= ticks % 2 == 0 and '`' not in l
        else: ticks += l.count('`')
    outside &= ticks % 2 == 0
    keep = [l for l in src.split('\n') if not re.match(r'\s*//', l)]
    code = '\n'.join(keep)
    # Checked on src minus comment lines: a construct hidden inside a dropped line would have to be opened on a kept one.
    for why, pat in (('template literal', '`'), ('block comment', r'/\*'), ('line continuation', r'\\\r?\n')):
        if why == 'template literal' and outside: continue
        if re.search(pat, code): return src, why
    return code, None

if __name__ == '__main__':
    root = Path(sys.argv[1]).resolve()
    if (root / '.git').exists(): sys.exit('refusing to rewrite the repo itself; pass the site copy')
    bad = 0
    for f in sorted(root.rglob('*.js')):
        src = f.read_text(encoding='utf-8')
        out, why = slim(src)
        if why: print(f'kept   {f.relative_to(root)} ({why})'); continue
        if out == src: continue
        f.write_text(out, encoding='utf-8')
        r = subprocess.run(['node', '--check', str(f)], capture_output=True, text=True)
        if r.returncode: bad += 1; print(f'FAIL   {f.relative_to(root)} does not parse\n{r.stderr}')
        else: print(f'slimmed {f.relative_to(root)}: {len(src.encode())} -> {len(out.encode())} bytes')
    # W110: /meet/ keeps one CSS rule per line in the repo; the published <style> needs no line breaks between rules (~80 bytes gz).
    f = root / 'meet/index.html'
    if f.exists():
        src = f.read_text(encoding='utf-8'); i, j = src.index('<style>'), src.index('</style>')
        f.write_text(src[:i] + re.sub(r'(?<=[{};])\n', '', src[i:j]) + src[j:], encoding='utf-8'); print('slimmed meet/index.html CSS')
    sys.exit(1 if bad else 0)
