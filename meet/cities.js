// Big cities that are not IANA zone names → the zone whose clock they use. Shared by the /meet/ picker and /meet/clock/ (W15, 12-22).
// zone: [country, 'City,City,…'] — '' = the zone's own city only (the clock adds it). Rule: a city goes under a zone ONLY if both have the same clock all year
// (Calgary = Edmonton, never Denver). meet/cities.test.py checks zone ids, duplicates and clocks.
window.CITY2={
'America/New_York':['USA','Boston,Miami,Atlanta,Washington,Philadelphia,Pittsburgh,Orlando,Tampa,Charlotte,Raleigh,Baltimore,Cleveland,Columbus,Cincinnati,Jacksonville,Buffalo'],
'America/Detroit':['USA',''],
'America/Chicago':['USA','Dallas,Houston,Austin,San Antonio,Fort Worth,Minneapolis,St. Louis,Kansas City,New Orleans,Nashville,Memphis,Milwaukee,Oklahoma City,Omaha'],
'America/Denver':['USA','Salt Lake City,Albuquerque,Colorado Springs,El Paso'],
'America/Phoenix':['USA','Tucson,Scottsdale'],
'America/Los_Angeles':['USA','San Francisco,Seattle,San Diego,Las Vegas,San Jose,Portland,Sacramento,Oakland,Palo Alto,Reno'],
'America/Edmonton':['Canada','Calgary'],'America/Winnipeg':['Canada',''],'America/Regina':['Canada','Saskatoon'],
'America/Toronto':['Canada','Montreal,Ottawa,Quebec City,Mississauga,Waterloo'],
'America/Vancouver':['Canada','Victoria,Surrey'],
'America/Mexico_City':['Mexico','Guadalajara,Puebla,Queretaro'],'America/Monterrey':['Mexico',''],'America/Tijuana':['Mexico',''],
'America/Bogota':['Colombia','Medellin,Cali'],'America/Guayaquil':['Ecuador','Quito'],
'America/Sao_Paulo':['Brazil','Rio de Janeiro,Brasilia,Belo Horizonte,Curitiba,Porto Alegre'],
'America/Montevideo':['Uruguay',''],'America/Costa_Rica':['Costa Rica',''],'America/Panama':['Panama',''],
'Europe/London':['United Kingdom','Manchester,Edinburgh,Birmingham,Glasgow,Liverpool,Leeds,Bristol,Cardiff,Belfast,Cambridge,Oxford'],
'Europe/Dublin':['Ireland','Cork,Galway'],
'Europe/Paris':['France','Lyon,Marseille,Toulouse,Nice,Bordeaux,Lille'],
'Europe/Berlin':['Germany','Munich,Frankfurt,Hamburg,Cologne,Stuttgart,Dusseldorf,Leipzig,Dresden'],
'Europe/Madrid':['Spain','Barcelona,Valencia,Seville,Malaga,Bilbao'],
'Europe/Rome':['Italy','Milan,Naples,Turin,Florence,Venice,Bologna'],
'Europe/Zurich':['Switzerland','Geneva,Basel,Bern,Lausanne'],
'Europe/Amsterdam':['Netherlands','Rotterdam,The Hague,Utrecht,Eindhoven'],
'Europe/Brussels':['Belgium','Antwerp,Ghent'],'Europe/Vienna':['Austria','Salzburg,Graz'],
'Europe/Lisbon':['Portugal','Porto'],'Europe/Warsaw':['Poland','Krakow,Wroclaw,Gdansk,Poznan,Lodz'],
'Europe/Prague':['Czech Republic','Brno'],'Europe/Budapest':['Hungary',''],'Europe/Bucharest':['Romania','Cluj'],
'Europe/Stockholm':['Sweden','Gothenburg,Malmo'],'Europe/Copenhagen':['Denmark','Aarhus'],'Europe/Oslo':['Norway','Bergen'],'Europe/Helsinki':['Finland','Tampere'],
'Europe/Athens':['Greece','Thessaloniki'],'Europe/Kyiv':['Ukraine','Lviv,Kharkiv,Odesa'],'Europe/Moscow':['Russia','St Petersburg'],'Europe/Istanbul':['Turkey','Ankara,Izmir'],
'Asia/Jerusalem':['Israel','Tel Aviv,Haifa'],'Asia/Dubai':['UAE','Abu Dhabi,Sharjah'],'Asia/Qatar':['Qatar','Doha'],'Asia/Kuwait':['Kuwait','Kuwait City'],'Asia/Riyadh':['Saudi Arabia','Jeddah,Mecca,Dammam'],
'Africa/Cairo':['Egypt','Alexandria,Giza'],'Africa/Lagos':['Nigeria','Abuja'],'Africa/Nairobi':['Kenya','Mombasa'],'Africa/Johannesburg':['South Africa','Cape Town,Durban,Pretoria'],'Africa/Casablanca':['Morocco','Rabat,Marrakesh'],'Africa/Addis_Ababa':['Ethiopia',''],
'Asia/Kolkata':['India','Mumbai,Delhi,New Delhi,Bangalore,Bengaluru,Hyderabad,Chennai,Pune,Ahmedabad,Jaipur,Kochi,Gurgaon,Noida'],
'Asia/Karachi':['Pakistan','Lahore,Islamabad,Rawalpindi'],'Asia/Dhaka':['Bangladesh','Chittagong'],
'Asia/Shanghai':['China','Beijing,Shenzhen,Guangzhou,Hangzhou,Chengdu,Nanjing,Wuhan,Suzhou'],
'Asia/Taipei':['Taiwan','Kaohsiung,Taichung,Hsinchu'],
'Asia/Tokyo':['Japan','Osaka,Kyoto,Yokohama,Nagoya,Fukuoka,Sapporo,Kobe'],
'Asia/Seoul':['South Korea','Busan,Incheon,Daegu,Daejeon,Gwangju,Pangyo,Jeju'],
'Asia/Ho_Chi_Minh':['Vietnam','Hanoi,Da Nang,Saigon'],'Asia/Bangkok':['Thailand','Chiang Mai,Phuket'],
'Asia/Kuala_Lumpur':['Malaysia','Penang,Johor Bahru'],'Asia/Jakarta':['Indonesia','Bandung,Surabaya'],'Asia/Makassar':['Indonesia','Bali,Denpasar'],
'Asia/Manila':['Philippines','Cebu,Davao,Makati,Quezon City'],
'Australia/Melbourne':['Australia',''],'Australia/Sydney':['Australia','Canberra,Newcastle'],'Australia/Brisbane':['Australia','Gold Coast,Cairns'],'Australia/Darwin':['Australia',''],'Australia/Hobart':['Australia',''],
'Pacific/Auckland':['New Zealand','Wellington,Christchurch']};
// 'São', 'Zürich', 'Kraków', 'Łódź' = 'sao', 'zurich', 'krakow', 'lodz'
window.cityFold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ł/g,'l').replace(/[.'’]/g,'').replace(/\s+/g,' ').trim();
// The city in this zone that the typed text means: exact name, else a name starting with it (2+ letters), else ''.
window.cityHit=(zone,q)=>{q=cityFold(q);const c=CITY2[zone];if(!c||!c[1]||q.length<2)return '';const l=c[1].split(',');return l.find(x=>cityFold(x)===q)||l.find(x=>cityFold(x).startsWith(q))||''};
