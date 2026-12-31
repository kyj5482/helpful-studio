// W203: copy buttons of the clock, the daylight saving checker, the Korean calculator and Host Kit (the poll pages have their own in app.js).
// Browsers inside chat apps can refuse the clipboard and have no address bar. Try it, then the old copy command; if both fail the text is shown, selected.
// copyOr(button, text) → true only when something was really copied.
let manGone=null;
async function copyOr(btn,text){
  manGone?.();
  try{await navigator.clipboard.writeText(text);return true}catch{}
  const box=document.createElement('div'),t=document.createElement('textarea'),ko=document.documentElement.lang==='ko';let hit=false;
  box.style.cssText='margin-top:10px;width:100%;scroll-margin:12px';t.readOnly=true;t.value=text;t.className='mancopy';t.rows=Math.min(6,Math.max(2,text.split('\n').length));
  t.style.cssText='display:block;width:100%;box-sizing:border-box;font:inherit;padding:8px 12px;border-radius:12px;border:1px solid var(--muted);background:var(--card);color:var(--ink);overflow-wrap:anywhere';
  t.setAttribute('aria-label',ko?'복사할 내용':'Text to copy');box.append(t);(btn.closest('.ctl,.row')||btn).after(box);
  const on=e=>{e.preventDefault();e.clipboardData.setData('text/plain',text);hit=true},all=()=>t.setSelectionRange(0,text.length);
  t.focus({preventScroll:true});all();document.addEventListener('copy',on);
  try{hit=document.execCommand('copy')&&hit}catch{hit=false}
  document.removeEventListener('copy',on);
  if(hit){box.remove();btn.focus({preventScroll:true});return true}
  const p=document.createElement('p');p.setAttribute('role','status');p.style.cssText='margin:0 0 6px;font-size:.92rem';p.textContent=ko?'이 브라우저에서는 자동으로 복사할 수 없어요. 아래 글을 길게 눌러 복사해 주세요.':'This browser blocked copying. Copy the selected text below (on a phone, press and hold it).';
  box.prepend(p);t.onfocus=all;box.scrollIntoView({block:'nearest'});
  // It holds what was true when the button was pressed: any other press or change takes it away.
  const off=e=>{if(!box.contains(e.target))manGone?.()};manGone=()=>{box.remove();manGone=null;for(const k of['click','input'])document.removeEventListener(k,off,true)};
  for(const k of['click','input'])document.addEventListener(k,off,true);
  return false}
