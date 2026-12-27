"""Builds meet/geo.js (IANA zones + countries, tzdata zone.tab) and meet/land.js (world land outline, Natural Earth 110m via world-atlas, public domain)."""
import json,re,sys
land=json.load(open(sys.argv[1]))
sc,tr=land['transform']['scale'],land['transform']['translate']
arcs=[]
for a in land['arcs']:
    x=y=0;pts=[]
    for dx,dy in a:
        x+=dx;y+=dy;pts.append((x*sc[0]+tr[0],y*sc[1]+tr[1]))
    arcs.append(pts)
def ring(idx):
    out=[]
    for i in idx:
        p=arcs[i] if i>=0 else arcs[~i][::-1]
        out+=p if not out else p[1:]
    return out
def proj(lon,lat): return (round(lon+180,1), round(84-lat,1))
d=[]
def geoms(g):
    if g['type']=='GeometryCollection':
        for x in g['geometries']: yield from geoms(x)
    else: yield g
obj=list(land['objects'].values())[0]
for g in geoms(obj):
    polys=g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']]
    for poly in polys:
        for r in poly:
            pts=[proj(*p) for p in ring(r)]
            # drop Antarctica/southern strip and dedupe consecutive points
            if all(y>142 for _,y in pts): continue
            seg=[];last=None
            for p in pts:
                if p!=last: seg.append(p);last=p
            if len(seg)<4: continue
            # split at antimeridian jumps so polygons crossing +/-180 don't draw long horizontal strokes
            parts=[[seg[0]]]
            for a,b in zip(seg,seg[1:]):
                if abs(b[0]-a[0])>180: parts.append([b])
                else: parts[-1].append(b)
            for pp in parts:
                if len(pp)>=3: d.append('M'+' '.join(f'{x} {min(y,142)}' for x,y in pp)+'Z')
iso={}
for l in open('/usr/share/zoneinfo/iso3166.tab'):
    if l.startswith('#') or not l.strip(): continue
    c,n=l.rstrip('\n').split('\t'); iso[c]=n
def coord(s):
    import re
    m=re.match(r'([+-])(\d{2})(\d{2})(\d{2})?([+-])(\d{3})(\d{2})(\d{2})?',s)
    la=(int(m[2])+int(m[3])/60+(int(m[4] or 0))/3600)*(1 if m[1]=='+' else -1)
    lo=(int(m[6])+int(m[7])/60+(int(m[8] or 0))/3600)*(1 if m[5]=='+' else -1)
    return round(la,2),round(lo,2)
zones=[]
for l in open('/usr/share/zoneinfo/zone.tab'):
    if l.startswith('#') or not l.strip(): continue
    c,co,z,*_=l.rstrip('\n').split('\t'); la,lo=coord(co); zones.append([z,la,lo,iso.get(c,c)])
zones.append(['UTC',0,0,'Coordinated Universal Time'])
# Sent small (W28, 12-23): the outline as whole tenths with relative steps, zones without coordinates
# (nothing reads them; the two 0s keep the [id, lat, lon, country] shape). Both files turn themselves back at load.
def pack(land, zones):
    tenth=lambda t:[round(float(x)*10) for x in re.findall(r'-?\d*\.?\d+',t)]
    join=lambda ns:''.join(str(n) if n<0 or i==0 else f' {n}' for i,n in enumerate(ns))
    # W116: drawn at ~2 px per unit, so fourths of a unit are enough (tenths before W116, fifths before W121; saved ~2.3 KB gz).
    path=[];prev=None
    for ring in re.findall(r'M([^A-Za-z]*)Z',land):
        n=[int(v/2.5+.5) for v in tenth(ring)];q=[]
        for p in zip(n[::2],n[1::2]):
            if not q or q[-1]!=p: q.append(p)
        i=1
        while i<len(q)-1:  # a point on the straight line between its neighbours draws nothing
            (ax,ay),(bx,by),(cx,cy)=q[i-1:i+2]
            if (bx-ax)*(cy-by)==(by-ay)*(cx-bx) and (bx-ax)*(cx-bx)+(by-ay)*(cy-by)>0: q.pop(i)
            else: i+=1
        if q[0]==q[-1]: q.pop()
        if len(q)<3: continue
        path.append(('M'+join(q[0]) if prev is None else 'm'+join([q[0][0]-prev[0],q[0][1]-prev[1]]))+'l'+join([v for a,b in zip(q,q[1:]) for v in (b[0]-a[0],b[1]-a[1])])+'z');prev=q[0]
    z='|'.join(f'{a}={c}' for a,_,_,c in zones)
    assert "'" not in ''.join(path) and all(ch not in c+a for a,_,_,c in zones for ch in '|="\\') and z.count('|')==len(zones)-1
    # W126: two files. geo.js loads with the page; land.js (~8 KB gz) only when somebody opens the time zone map (landIn in app.js).
    return ('window.LAND="'+''.join(path)+'".replace(/\\d+/g,n=>n/4);\n', 'window.GEO={zones:"'+z+'".split("|").map(s=>{const[i,c]=s.split("=");return[i,0,0,c]})};\n')
if __name__=='__main__':
    outline,geo=pack(''.join(d),zones); open('meet/land.js','w').write(outline); open('meet/geo.js','w').write(geo)
    print(len(d),'rings',len(zones),'zones')
