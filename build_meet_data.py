"""Builds meet/geo.js: world land outline (Natural Earth 110m via world-atlas, public domain) + IANA zone coordinates (tzdata zone.tab)."""
import json,sys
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
open('meet/geo.js','w').write('window.GEO='+json.dumps({'land':''.join(d),'zones':zones},separators=(',',':'))+';')
print(len(d),'rings',len(zones),'zones')
