// Cookieless view beacon for static pages (home, guides + their list, city pairs/hubs, clock, 404). Sends ONLY the page kind (data-p on this
// script tag) + one coarse source word: an explicit ?ref= from the whitelist, else the referrer's category (search/ai/social/...).
// Never the URL, referrer, IP or any identifier. Same word list as meet/app.js LAND_REF and the worker's REFS. See /meet/privacy/
(()=>{try{const s=document.currentScript,p=s&&s.dataset.p;if(!p)return;
const R=['reddit','alt','gn','hn','ph','shorts','friend','email','invite','pair','guide','clock','dst','ko','mcp','search','ai','social','web'];
let r=(new URLSearchParams(location.search).get('ref')||'').toLowerCase();if(!R.includes(r))r='';
if(!r&&document.referrer){const u=new URL(document.referrer),h=u.hostname;
r=h===location.hostname?(/\/meet\/time\//.test(u.pathname)?'pair':/\/meet\/clock\//.test(u.pathname)?'clock':/\/meet\/dst\//.test(u.pathname)?'dst':/\/meet\/korea-time\//.test(u.pathname)?'ko':/\/blog\//.test(u.pathname)?'guide':'')
:/(^|\.)reddit\.com$/.test(h)?'reddit':/(^|\.)alternativeto\.net$/.test(h)?'alt':/(^|\.)hada\.io$/.test(h)?'gn':/(^|\.)ycombinator\.com$/.test(h)?'hn':/(^|\.)producthunt\.com$/.test(h)?'ph'
:/(^|\.)(youtube\.com|youtu\.be)$/.test(h)?'shorts':/(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/.test(h)?'ai'
:/^(mail\.google\.com|outlook\.(live|office|office365)\.com|mail\.yahoo\.com|mail\.naver\.com|mail\.daum\.net|mail\.proton\.me|calendar\.google\.com)$/.test(h)?'email'
:/^(www\.)?(google|bing|duckduckgo|ecosia|baidu|yandex|ya)\.[a-z]{2,3}(\.[a-z]{2})?$/.test(h)||/^(m\.)?search\.(naver\.com|daum\.net|brave\.com)$/.test(h)||/^([a-z]{2}\.)?search\.yahoo\.[a-z.]+$/.test(h)||h==='com.google.android.googlequicksearchbox'?'search'
:/(^|\.)(t\.co|twitter\.com|x\.com|facebook\.com|linkedin\.com|threads\.net|instagram\.com|kakao\.com|slack\.com|discord\.com)$/.test(h)||/^(m\.)?(cafe|blog)\.naver\.com$|^(m\.)?cafe\.daum\.net$/.test(h)?'social':'web';}
const i=new Image(1,1);i.alt='';i.src='https://overlap-api.helpfulstudio.workers.dev/api/v?p='+p+(r?'&r='+r:'');}catch{}})();
