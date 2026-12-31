// W98: a browser set to a 24-hour language (German, French, British English …) reads 15:00, not 3 PM. Every shown time goes through T24(): '9:30 AM', '9 AM' or '9a' → '09:30', '09:00'.
// Only our own formatted times are passed in, never names or titles. A 12-hour browser gets the text back unchanged. Guard: clock24.playwright.js
window.H24=(()=>{try{return/^h2/.test(new Intl.DateTimeFormat(undefined,{hour:'numeric'}).resolvedOptions().hourCycle)}catch{return false}})();
window.T24=s=>window.H24?String(s).replace(/\b(\d{1,2})(:\d\d)?\s?([ap])m?\b/gi,(_,h,m,x)=>String(h%12+(/p/i.test(x)?12:0)).padStart(2,'0')+(m||':00')):s;
// W102: the device's time zone. Some browsers report none, or 'Etc/Unknown', which Intl then refuses: every tool page stopped half-drawn. Those count as UTC. Guard: hiddenzone.playwright.js
window.DEVTZ=(()=>{try{const z=Intl.DateTimeFormat().resolvedOptions().timeZone;new Intl.DateTimeFormat('en',{timeZone:z});return z||'UTC'}catch{return'UTC'}})();
// Big cities that are not IANA zone names → the zone whose clock they use. Shared by the /meet/ picker and /meet/clock/ (W15, 12-22).
// zone: [country, 'City,City,…'] — '' = the zone's own city only (the clock adds it). Rule: a city goes under a zone ONLY if both have the same clock all year
// (Calgary = Edmonton, never Denver). meet/cities.test.py checks zone ids, duplicates and clocks.
// Zone ids are plain ASCII; show the real spelling (search ignores accents and dots, so typing 'sao paulo' still works).
window.ZNAME={'America/Sao_Paulo':'São Paulo','America/Bogota':'Bogotá','America/Asuncion':'Asunción','America/Cancun':'Cancún','America/Merida':'Mérida','America/Ciudad_Juarez':'Ciudad Juárez','America/Mazatlan':'Mazatlán','America/Bahia_Banderas':'Bahía de Banderas','America/Argentina/Cordoba':'Córdoba','America/Belem':'Belém','America/Maceio':'Maceió','America/Cuiaba':'Cuiabá','America/Araguaina':'Araguaína','America/Eirunepe':'Eirunepé','America/Curacao':'Curaçao','America/St_Johns':'St. John’s','America/St_Lucia':'St. Lucia','America/St_Kitts':'St. Kitts','America/St_Vincent':'St. Vincent','America/St_Thomas':'St. Thomas','America/St_Barthelemy':'St. Barthélemy','Atlantic/St_Helena':'St. Helena','Africa/Sao_Tome':'São Tomé','Africa/Lome':'Lomé','Indian/Reunion':'Réunion','Indian/Mahe':'Mahé','Pacific/Noumea':'Nouméa','Asia/Ho_Chi_Minh':'Ho Chi Minh City','Antarctica/DumontDUrville':'Dumont d’Urville'};
window.CITY2={
'America/New_York':['USA','Boston,Miami,Atlanta,Washington,Philadelphia,Pittsburgh,Orlando,Tampa,Charlotte,Raleigh,Baltimore,Cleveland,Columbus,Cincinnati,Jacksonville,Buffalo,Newark,Knoxville,Charleston,Brooklyn,Manhattan,Richmond,Hartford,Providence,Rochester,Albany,Syracuse,Durham,Greensboro,Savannah,Fort Lauderdale,Princeton,Cambridge MA,Portland ME,Arlington VA,Norfolk VA'],
'America/Detroit':['USA','Ann Arbor,Grand Rapids'],
'America/Chicago':['USA','Dallas,Houston,Austin,San Antonio,Fort Worth,Minneapolis,St. Louis,Kansas City,New Orleans,Nashville,Memphis,Milwaukee,Oklahoma City,Omaha,Pensacola,Wichita,Evansville,Bowling Green,Fargo,Sioux Falls,Madison,Des Moines,Little Rock,Tulsa,Baton Rouge,Mobile,Huntsville,Birmingham AL,Plano,Arlington TX,St. Paul,Lincoln,Jackson MS,Rochester MN'],
'America/Denver':['USA','Salt Lake City,Albuquerque,Colorado Springs,El Paso,Rapid City,Scottsbluff,Boulder,Santa Fe,Billings,Provo'],
'America/Phoenix':['USA','Tucson,Scottsdale,Mesa,Tempe'],
'America/Los_Angeles':['USA','San Francisco,Seattle,San Diego,Las Vegas,San Jose,Portland,Sacramento,Oakland,Palo Alto,Reno,Coeur d’Alene,Fresno,Long Beach,Anaheim,Irvine,Santa Monica,Santa Barbara,Pasadena,Berkeley,San Mateo,Mountain View,Cupertino,Sunnyvale,Santa Clara,Bellevue,Redmond,Tacoma,Spokane'],
'America/Edmonton':['Canada','Calgary,Banff'],'America/Winnipeg':['Canada','Kenora'],'America/Regina':['Canada','Saskatoon'],
'America/Toronto':['Canada','Montreal,Ottawa,Quebec City,Mississauga,Waterloo,Hamilton,Kitchener,Markham,Brampton,London Ontario'],
'America/Vancouver':['Canada','Victoria,Surrey,Burnaby,Richmond BC'],
'America/Mexico_City':['Mexico','Guadalajara,Puebla,Queretaro,Leon'],'America/Monterrey':['Mexico',''],'America/Tijuana':['Mexico',''],
'America/Bogota':['Colombia','Medellin,Cali,Cartagena,Barranquilla'],'America/Guayaquil':['Ecuador','Quito'],
'America/Sao_Paulo':['Brazil','Rio de Janeiro,Brasilia,Belo Horizonte,Curitiba,Porto Alegre,Campinas,Florianopolis,Salvador'],
'America/Montevideo':['Uruguay',''],'America/Costa_Rica':['Costa Rica',''],'America/Panama':['Panama',''],
'Europe/London':['United Kingdom','Manchester,Edinburgh,Birmingham,Glasgow,Liverpool,Leeds,Bristol,Cardiff,Belfast,Cambridge,Oxford,Newcastle upon Tyne,Nottingham,Sheffield,Southampton,Brighton,Aberdeen,Leicester,Reading,York'],
'Europe/Dublin':['Ireland','Cork,Galway'],
'Europe/Paris':['France','Lyon,Marseille,Toulouse,Nice,Bordeaux,Lille,Strasbourg,Nantes,Montpellier,Grenoble'],
'Europe/Berlin':['Germany','Munich,Frankfurt,Hamburg,Cologne,Stuttgart,Dusseldorf,Leipzig,Dresden,Nuremberg,Hanover,Bremen,Essen,Dortmund,Karlsruhe,Heidelberg,Bonn,Mannheim'],
'Europe/Madrid':['Spain','Barcelona,Valencia,Seville,Malaga,Bilbao,Zaragoza,Granada,Palma,Alicante'],
'Europe/Rome':['Italy','Milan,Naples,Turin,Florence,Venice,Bologna,Genoa,Palermo,Verona,Pisa,Bari'],
'Europe/Zurich':['Switzerland','Geneva,Basel,Bern,Lausanne,Zug,Lugano'],
'Europe/Amsterdam':['Netherlands','Rotterdam,The Hague,Utrecht,Eindhoven'],
'Europe/Brussels':['Belgium','Antwerp,Ghent'],'Europe/Vienna':['Austria','Salzburg,Graz'],
'Europe/Lisbon':['Portugal','Porto,Braga'],'Europe/Warsaw':['Poland','Krakow,Wroclaw,Gdansk,Poznan,Lodz,Katowice'],
'Europe/Prague':['Czech Republic','Brno'],'Europe/Budapest':['Hungary',''],'Europe/Bucharest':['Romania','Cluj,Timisoara,Iasi'],
'Europe/Stockholm':['Sweden','Gothenburg,Malmo'],'Europe/Copenhagen':['Denmark','Aarhus'],'Europe/Oslo':['Norway','Bergen'],'Europe/Helsinki':['Finland','Tampere'],
'Europe/Athens':['Greece','Thessaloniki'],'Europe/Kyiv':['Ukraine','Lviv,Kharkiv,Odesa,Dnipro'],'Europe/Moscow':['Russia','St Petersburg'],'Europe/Istanbul':['Turkey','Ankara,Izmir'],
'Asia/Jerusalem':['Israel','Tel Aviv,Haifa'],'Asia/Dubai':['UAE','Abu Dhabi,Sharjah'],'Asia/Qatar':['Qatar','Doha'],'Asia/Kuwait':['Kuwait','Kuwait City'],'Asia/Riyadh':['Saudi Arabia','Jeddah,Mecca,Dammam,Medina'],
'Africa/Cairo':['Egypt','Alexandria,Giza'],'Africa/Lagos':['Nigeria','Abuja,Ibadan,Kano'],'Africa/Nairobi':['Kenya','Mombasa'],'Africa/Johannesburg':['South Africa','Cape Town,Durban,Pretoria'],'Africa/Casablanca':['Morocco','Rabat,Marrakesh'],'Africa/Addis_Ababa':['Ethiopia',''],
'Asia/Kolkata':['India','Mumbai,Delhi,New Delhi,Bangalore,Bengaluru,Hyderabad,Chennai,Pune,Ahmedabad,Jaipur,Kochi,Gurgaon,Noida,Lucknow,Chandigarh,Indore,Coimbatore,Surat,Nagpur,Goa,Trivandrum'],
'Asia/Karachi':['Pakistan','Lahore,Islamabad,Rawalpindi,Faisalabad'],'Asia/Dhaka':['Bangladesh','Chittagong'],
'Asia/Shanghai':['China','Beijing,Shenzhen,Guangzhou,Hangzhou,Chengdu,Nanjing,Wuhan,Suzhou,Xian,Tianjin,Chongqing,Qingdao,Dalian,Xiamen'],
'Asia/Taipei':['Taiwan','Kaohsiung,Taichung,Hsinchu'],
'Asia/Tokyo':['Japan','Osaka,Kyoto,Yokohama,Nagoya,Fukuoka,Sapporo,Kobe,Hiroshima,Sendai,Okinawa'],
'Asia/Seoul':['South Korea','Busan,Incheon,Daegu,Daejeon,Gwangju,Pangyo,Jeju,Suwon,Ulsan,Seongnam'],
'Asia/Ho_Chi_Minh':['Vietnam','Hanoi,Da Nang,Saigon'],'Asia/Bangkok':['Thailand','Chiang Mai,Phuket'],
'Asia/Kuala_Lumpur':['Malaysia','Penang,Johor Bahru'],'Asia/Jakarta':['Indonesia','Bandung,Surabaya,Medan,Yogyakarta'],'Asia/Makassar':['Indonesia','Bali,Denpasar'],
'Asia/Manila':['Philippines','Cebu,Davao,Makati,Quezon City'],
'Australia/Melbourne':['Australia','Geelong'],'Australia/Sydney':['Australia','Canberra,Newcastle NSW,Wollongong'],'Australia/Brisbane':['Australia','Gold Coast,Cairns'],'Australia/Darwin':['Australia',''],'Australia/Hobart':['Australia',''],
'Pacific/Auckland':['New Zealand','Wellington,Christchurch,Hamilton NZ']};
// Other words people type → the cities they mean, best first (W18, 12-22). A state with two clocks lists a city for each: never pick one silently.
(()=>{const SYN={};`et,est,edt,eastern=New York,Toronto|ct,cdt,central=Chicago|cst=Chicago,Shanghai|mt,mdt,mountain=Denver|mst=Denver,Phoenix|pt,pst,pdt,pacific=Los Angeles|akst,akdt,alaska=Anchorage|hst,hawaii=Honolulu|ast=Halifax|nst,ndt,newfoundland=St Johns
gmt=London,UTC|bst,uk,gb,britain,great britain,england=London|utc,zulu=UTC|cet,cest,central european=Paris,Berlin,Madrid,Rome|eet,eest=Athens,Helsinki,Kyiv|wet=Lisbon|msk=Moscow|ist=Kolkata,Dublin,Jerusalem|gst,uae,united arab emirates=Dubai|myanmar,burma=Yangon|npt=Kathmandu|sgt=Singapore|hkt=Hong Kong|jst=Tokyo|kst,korea,south korea=Seoul|sast=Johannesburg|brt=Sao Paulo
aest=Sydney,Brisbane|aedt=Sydney|acst=Adelaide,Darwin|acdt=Adelaide|awst=Perth|nzst,nzdt=Auckland|usa,us,united states=New York,Chicago,Denver,Los Angeles
la=Los Angeles|ny,nyc=New York|sf,san fran,bay area=San Francisco|dc,washington dc,virginia,maryland=Washington|washington state=Seattle|silicon valley=San Jose|jackson=Jackson MS|newcastle=Newcastle upon Tyne,Newcastle NSW|saint louis=St. Louis|saint paul=St. Paul|washington=Washington,Seattle|philly,pennsylvania,delaware=Philadelphia|new jersey,nj=Newark|massachusetts=Boston|connecticut,maine,vermont,new hampshire,rhode island,west virginia=New York|georgia=Atlanta,Tbilisi|ohio=Columbus|north carolina=Charlotte|south carolina=Charleston|michigan=Detroit,Menominee|florida=Miami,Pensacola|tennessee=Nashville,Knoxville|kentucky=Louisville,Bowling Green|indiana=Indianapolis,Evansville
texas=Dallas,El Paso|illinois,iowa,arkansas,mississippi,alabama=Chicago|wisconsin=Milwaukee|minnesota=Minneapolis|missouri=St. Louis|louisiana=New Orleans|kansas=Wichita,Denver|nebraska=Omaha,Scottsbluff|north dakota=Fargo,Denver|south dakota=Sioux Falls,Rapid City|colorado,wyoming,montana=Denver|utah=Salt Lake City|new mexico=Albuquerque|arizona=Phoenix|idaho=Boise,Coeur d’Alene|california=Los Angeles|nevada=Las Vegas|oregon=Portland,Boise
ontario=Toronto,Kenora|quebec=Montreal|alberta=Edmonton|manitoba=Winnipeg|saskatchewan=Regina|bc,british columbia=Vancouver|nova scotia=Halifax|new brunswick=Moncton|scotland=Edinburgh|wales=Cardiff|northern ireland=Belfast|bavaria,bayern,münchen=Munich|holland=Amsterdam|nsw,new south wales=Sydney|victoria=Victoria,Melbourne|queensland=Brisbane|tasmania=Hobart|south australia=Adelaide|western australia=Perth|northern territory=Darwin
köln=Cologne|praha=Prague|wien=Vienna|roma=Rome|milano=Milan|napoli=Naples|torino=Turin|firenze=Florence|venezia=Venice|genève,genf=Geneva|czechia=Prague|türkiye=Istanbul|nz=Auckland|hk=Hong Kong|kl=Kuala Lumpur|hcmc=Ho Chi Minh City|ksa=Riyadh|cdmx=Mexico City|joburg=Johannesburg|gurugram=Gurgaon|kerala=Kochi|warszawa=Warsaw|lisboa=Lisbon|sevilla=Seville|københavn=Copenhagen|bruxelles,brussel=Brussels|den haag=The Hague|kiev,київ,киев=Kyiv|москва,moskva=Moscow|bombay=Mumbai|madras=Chennai|calcutta=Kolkata|burma,rangoon=Yangon
서울,한국,대한민국,首尔,首爾,ソウル=Seoul|부산=Busan|東京,东京,日本,도쿄,일본=Tokyo|大阪,오사카=Osaka|京都=Kyoto|北京,베이징=Beijing|上海,中国,中國,상하이,중국=Shanghai|香港,홍콩=Hong Kong|台北,臺北=Taipei|深圳=Shenzhen|广州,廣州=Guangzhou|新加坡,싱가포르=Singapore|뉴욕,纽约=New York|미국=New York,Chicago,Denver,Los Angeles|런던,伦敦,영국=London|파리,巴黎,프랑스=Paris|로스앤젤레스,엘에이=Los Angeles|시드니,호주=Sydney|샌프란시스코=San Francisco|시애틀=Seattle|시카고=Chicago|보스턴=Boston|워싱턴=Washington,Seattle|애틀랜타=Atlanta|댈러스=Dallas|하와이,호놀룰루=Honolulu|캐나다=Toronto,Vancouver|토론토=Toronto|밴쿠버=Vancouver|베를린,독일=Berlin|프랑크푸르트=Frankfurt|암스테르담=Amsterdam|하노이=Hanoi|호치민,베트남=Ho Chi Minh City|방콕,태국=Bangkok|마닐라,필리핀=Manila|두바이=Dubai|인도=Kolkata|멜버른=Melbourne|오클랜드=Auckland`.split(/[|\n]/).forEach(x=>{const[k,v]=x.split('=');k.split(',').forEach(a=>SYN[cityFold(a)]=v.split(',').map(cityFold))});
// 'São', 'Zürich', 'Kraków', 'Łódź' = 'sao', 'zurich', 'krakow', 'lodz'
function cityFold(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ł/g,'l').replace(/ø/g,'o').replace(/[.'’]/g,'').replace(/[\s,]+/g,' ').trim()}
const FC={},fc=s=>FC[s]??=cityFold(s);
// One typing slip: a wrong, missing, extra or swapped letter ('sidney', 'newyork').
const near=(a,b)=>{let i=0;while(i<a.length&&a[i]===b[i])i++;const x=a.slice(i),y=b.slice(i);return x.slice(1)===y.slice(1)||x===y.slice(1)||x.slice(1)===y||x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2)};
// How well typed text means this zone → [score, city]; lower is better, 9 = no match, city '' = the zone's own name.
// 0 exact name · 1 other word for it · 3 name starts so · 4 a later word starts so · 5 start of an other word · 8 one typing slip
const cityMatch=window.cityMatch=(zone,q,name)=>{const f=cityFold(q),c=CITY2[zone],own=[name||'',zone.split('/').pop().replace(/_/g,' ')].filter(Boolean).map(x=>[fc(x),'']),all=own.concat(c&&c[1]&&f.length>1?c[1].split(',').map(x=>[fc(x),x]):[]);
  if(!f)return[9,''];const by=(n,t)=>{const h=all.find(x=>t(x[0]));return h&&[n,h[1]]},syn=(n,l)=>{for(let i=0;l&&i<l.length;i++){const h=by(n+i/100,x=>x===l[i]);if(h)return h}};
  return by(0,x=>x===f)||syn(1,Object.hasOwn(SYN,f)&&SYN[f])||by(3,x=>x.startsWith(f))||by(4,x=>x.includes(' '+f))||f.length>2&&syn(5,SYN[Object.keys(SYN).find(k=>k.startsWith(f))])||f.length>4&&by(8,x=>near(f,x))||[9,'']};
// W121: 'Paris, France', 'Boston, MA', 'London UK' → the city plus the place it is in. Every place we know must fit, else no match: 'Paris, Texas' is not our Paris. Guard: search.playwright.js
// Two-letter codes: the zones a US state or Canadian province uses.
const ST={};`New_York:ct,de,fl,ga,in,ky,ma,md,me,mi,nc,nh,nj,ny,oh,pa,ri,sc,tn,va,vt,dc,wv|Detroit:mi|Indiana/Indianapolis:in|Kentucky/Louisville:ky|Chicago:al,ar,fl,ia,il,in,ks,ky,la,mn,mo,ms,nd,ne,ok,sd,tn,tx,wi|Denver:co,ks,mt,nd,ne,nm,sd,tx,ut,wy|Boise:id,or|Phoenix:az|Los_Angeles:ca,id,nv,or,wa|Anchorage:ak|Toronto:on,qc|Winnipeg:mb,on|Regina:sk|Edmonton:ab|Vancouver:bc|Halifax:ns|Moncton:nb|St_Johns:nl`.split('|').forEach(x=>{const[z,l]=x.split(':');l.split(',').forEach(a=>(ST[a]??=[]).push('America/'+z))});ST.hi=['Pacific/Honolulu'];
const parts=q=>{const p=q.split(',').map(x=>x.trim());if(p.length>1)return p.filter((x,i)=>x||!i);const i=q.trim().lastIndexOf(' ');return i<0?p:[q.trim().slice(0,i),q.trim().slice(i+1)]};
window.cityHit=(zone,q,name)=>{q=String(q||'');const m=cityMatch(zone,q,name),p=parts(q);return m[0]>8&&(p[1]||q.includes(','))?cityMatch(zone,p[0],name)[1]:m[1]};
// Search shared by both pickers. rows: [zone, name, country, abbreviation, UTC offset in minutes], most-used first → [[score, zone]…], best first.
// 'Berlin, DE': DE is Delaware or Germany, whichever has a Berlin (W122). The browser knows the country codes.
const region=window.cityRegion=f=>{try{return/^[a-z]{2}$/.test(f)&&new Intl.DisplayNames('en',{type:'region',fallback:'none'}).of(f.toUpperCase()).split(' (')[0]}catch{}};
window.cityFind=(rows,q)=>{const r=find(rows,q);if(r.length)return r;const[c,...w]=parts(q),comma=q.includes(',');if(!c||!w.length&&!comma)return r;
  const known=w.map(x=>{const f=cityFold(x),n=region(f),z=n?find(rows,n).filter(y=>y[0]<3).map(y=>y[1]):[];if(Object.hasOwn(ST,f))return ST[f].concat(z);if(z.length)return z;const l=find(rows,x),e=l.filter(y=>y[0]<3);return(e.length||!comma?e:l.filter(y=>y[0]<6)).map(y=>y[1])}).filter(l=>l.length);
  return w.length&&!known.length?r:find(rows,c).filter(x=>known.every(l=>l.includes(x[1])))};
const find=(rows,q)=>{q=q.trim().replace(/−/g,'-').replace(/[+-]$/,'');const f=cityFold(q),m=/^(?:utc|gmt)? ?([+-]) ?(\d\d?)(?::?(\d\d))?:?$/i.exec(q),o=m&&(m[1]+1)*(m[2]*60+ +(m[3]||0));if(!f)return[];
  const out=rows.map((r,i)=>{if(m)return[r[4]===o?0:9,r[0],i];let s=cityMatch(r[0],q,r[1])[0];const c=fc(r[2]);
    if(s>2&&(c===f||r[3].toLowerCase()===f))s=2;else if(s>4&&c.split(/[^\p{L}\d]+/u).some(w=>w.startsWith(f)))s=4;else if(s>6&&f.length>3&&(fc(r[1])+' '+c+' '+fc(r[0].replace(/_/g,' '))).includes(f))s=6;return[s,r[0],i]}).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]||a[2]-b[2]);
  return out.length&&out[0][0]<8?out.filter(x=>x[0]<8):out};window.cityFold=cityFold;window.citySyn=SYN;window.citySt=ST})();// citySyn: read by meet-api/mcp.js (W96)
// W26: a browser without the 2026 clock rules (tz 2026b–f) is an hour off for these zones → use a zone that has the new offset between the two dates.
// Each line: zones, stand-in, from, until (UTC). Browsers with the new rules are left alone. Guard: oldrules.playwright.js
(()=>{const N=Intl.DateTimeFormat,R={},T=Date.UTC;for(const[zs,fix,a,b]of[
['America/Vancouver Canada/Pacific','America/Phoenix',T(2026,10,1,9)],
['America/Edmonton America/Yellowknife America/Inuvik Canada/Mountain','America/Regina',T(2026,10,1,8)],
['America/Winnipeg America/Rainy_River Canada/Central','America/Panama',T(2026,10,1,7)],
['America/Havana Cuba','America/Puerto_Rico',T(2026,10,1,5),T(2027,10,7,5)],
['Africa/Casablanca Africa/El_Aaiun','Africa/Abidjan',T(2026,8,20,1)]]){
const at=z=>new N('en',{timeZone:z,hour:'numeric'}).format(T(2027,0,15,12));for(const z of zs.split(' '))try{if(at(z)!==at(fix))R[z]=[fix,a,b||1/0]}catch{}}
if(!Object.keys(R).length)return;
const F=function(l,o){const n=new N(l,o),r=o&&R[o.timeZone];if(!r)return n;const x=new N(l,{...o,timeZone:r[0]}),y=new N(l,o),pick=d=>{const t=d===undefined?Date.now():+d;return t>=r[1]&&t<r[2]?x:y};
Object.defineProperty(n,'format',{value:d=>pick(d).format(d)});n.formatToParts=d=>pick(d).formatToParts(d);return n};F.prototype=N.prototype;F.supportedLocalesOf=N.supportedLocalesOf;Intl.DateTimeFormat=F;
const me=new N().resolvedOptions().timeZone,m=globalThis.document&&document.querySelector('main');if(!R[me]||!m)return;const p=document.createElement('p');p.className='zold';p.setAttribute('role','note');p.style.cssText='margin:0 0 14px;padding:10px 14px;border:1px solid var(--line);border-radius:12px;font-size:.92rem';
p.textContent='This browser has old clock rules for '+(window.ZNAME[me]||me.split('/').pop().replace(/_/g,' '))+'. Times on this page use the current ones, so your device’s clock or calendar may be an hour off until you update it.';m.prepend(p)})();
