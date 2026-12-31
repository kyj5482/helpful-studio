// Needs cities.js. The clock and the checker load it with the page, the poll form (size) when its city box is first used.
// W206: 'London, Tokyo' typed or pasted into a city box said 'No city found'. Two known cities at least. Asked only when cityFind has nothing → null, or [cities to add [[zone, typed text, name]…], label, note, text that stays in the box].
// Sure matches only (no slips, no bare UTC offset: that names a city nobody chose). A country counts when it has one clock here and nothing before it was unknown. Words with only spaces between them: all must be known cities. Guard: manycities.playwright.js
(()=>{const seen={};window.cityMany=(rows,q,has,room)=>{let w=q.split(/\s*[,;/&|·•、，]\s*(?:and\s+)?|\s+and\s+|\s+[+-]\s+/i).map(x=>x.trim()).filter(Boolean),sp=w.length<2,all=[],no=[],last;if(sp)w=q.trim().split(/\s+/);if(w.length>(sp?9:30)||/vancouver, *washington/i.test(q))return null;
  const look=t=>seen[t]??=/[+−-]\s?\d/.test(t)||!/\p{L}{2}/u.test(t)?[]:cityFind(rows,t).filter(x=>x[0]<3);
  // 'Paris, Texas', 'London, Germany': a city and a place it is not in = one place we do not know, not two cities. 'Boston, LA' and 'London, NYC' are two. 'Seoul, Korea' = Seoul.
  const place=(t,r)=>last&&/,\s*$/.test(q.slice(0,q.indexOf(t)))&&/^[a-z .']+$/i.test(t)&&!/^(la|sf|nyc)$/i.test(t)&&(Object.hasOwn(citySt,t.toLowerCase())||r[0]&&r[0][0]>=1&&(r.some(x=>x[1]===last)||t!==t.toUpperCase()));
  for(let i=0,n;i<w.length;i+=n){let r,t;for(n=Math.min(sp?3:2,w.length-i);n;n--){r=look(t=w.slice(i,i+n).join(sp?' ':', '));if(r[0]&&(r[0][0]<(sp&&/^[ -~]+$/.test(t)?1:2)||n<2&&!sp&&!no.length&&r.length<2))break}
    if(n<2&&!sp){r=look(t=w[i]);if(place(t,r)){if(!r.some(x=>x[1]===last))return null;n=1;last='';continue}}
    if(n){const z=r[0][1];last=r[0][0]<1?z:'';if(!all.some(x=>x[0]===z))all.push([z,t,cityHit(z,t)||rows.find(r=>r[0]===z)[1]])}else{no.push(w[i]);n=1;last=''}}
  if(all.length<2||sp&&no.length)return null;const add=all.filter(x=>!has.includes(x[0])),go=add.slice(0,room),l=go.map(x=>x[2]);
  return[go,l.length?'Add '+l.join(', ').replace(/, ([^,]*)$/,' and $1'):'',no.length?'Not found: '+no.join(', '):l.length?'':'These are already in your list',no.concat(add.slice(room).map(x=>x[1])).join(', ')]};})();
