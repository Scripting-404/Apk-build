const $=id=>document.getElementById(id),API='https://gitlab.com/api/v4/projects/neverlose-group2%2FNeverlose-project/repository',
RAW='https://gitlab.com/neverlose-group2/Neverlose-project/-/raw/main/',CODE='NeverloseU.lua',LOG='Changelog.js',
LOADER='loadstring(game:HttpGet("https://pasteblox.com/raw/neverloseui/code/x"))()';
const I={refresh:'M21 12a9 9 0 1 1-3-6.700M21 4v5h-5',key:'M14 10a5 5 0 1 1-2-4a5 5 0 0 1 2 4M12.500 13.500L21 22M17 18l3-3',copy:'M9 9h11v11H9zM5 15V4h11',play:'M7 4l13 8l-13 8z',code:'M8 6l-6 6l6 6M16 6l6 6l-6 6',disk:'M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6',edit:'M4 20h4L20 8l-4-4L4 16z',back:'M19 12H5M11 5l-7 7l7 7',file:'M12 16V4M7 9l5-5l5 5M4 20h16',link:'M10 14l4-4M9 7l3-3a5 5 0 0 1 7 7l-3 3M15 17l-3 3a5 5 0 0 1-7-7l3-3',up:'M12 20V6M6 12l6-6l6 6M5 3h14'};
const ic=n=>`<svg viewBox="0 0 24 24"><path d="${I[n]}"/></svg>`;
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=ic(e.dataset.i));
for(const[id,i,t]of[['bRef','refresh'],['bKey','key'],['bCopy','copy'],['bEdit','edit','Edit script'],['bBack','back'],['bFile','file','Upload file'],['bLink','link','Raw link'],['bUp','up','Update']])$(id).innerHTML=ic(i)+(t||'');
$('loader').textContent=LOADER;
let code='',blocks=[],shown=0,syntax=false,dirty=false,timer;
function say(t){$('msg').textContent=t;$('msg').classList.add('on');clearTimeout(timer);timer=setTimeout(()=>$('msg').classList.remove('on'),3500)}
async function http(method,url,body){const[s,t]=await window.__TAURI__.core.invoke('http',{method,url,body:body||null,token:(url.startsWith('https://pasteblox.com/')?localStorage.pbx:localStorage.token)||null});return{s,t}}
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const hl=t=>t.replace(/(--\[\[[\s\S]*?\]\]|--.*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(local|function|end|if|then|else|elseif|for|while|do|return|in|and|or|not|nil|true|false|repeat|until|break|continue)\b|\b(\d+(?:\.\d+)?)\b|([&<])/g,
(m,c,s,k,n,x)=>c?`<u>${esc(c)}</u>`:s?`<s>${esc(s)}</s>`:k?`<i>${k}</i>`:n?`<b class="n">${n}</b>`:esc(x));
const size=t=>(new TextEncoder().encode(t).length/1024).toFixed(1)+' KB';
function show(){$('preview').innerHTML=hl(code.split('\n').slice(0,60).join('\n'));$('lines').textContent=code.split('\n').length.toLocaleString();$('size').textContent=size(code)}
async function load(){try{const r=await http('GET',RAW+CODE+'?t='+Date.now());if(r.s!=200)throw'HTTP '+r.s;code=r.t;show()}catch(e){$('preview').textContent='Could not load the script: '+e+'. Tap refresh.'}}
function ask(title,value=''){return new Promise(done=>{$('dt').textContent=title;$('dv').value=value;const end=v=>{$('dlg').close();done(v)};$('dNo').onclick=()=>end(null);$('dOk').onclick=()=>end($('dv').value.trim());$('dlg').oncancel=e=>{e.preventDefault();end(null)};$('dlg').showModal()})}
function area(i){const a=document.createElement('textarea');a.value=blocks[i];a.spellcheck=false;a.rows=blocks[i].split('\n').length;a.oninput=()=>{blocks[i]=a.value;a.rows=a.value.split('\n').length;dirty=true};return a}
function view(i){if(!syntax)return area(i);const p=document.createElement('pre');p.innerHTML=hl(blocks[i])||' ';p.onclick=()=>{const a=area(i);a.onblur=()=>a.replaceWith(view(i));p.replaceWith(a);a.focus({preventScroll:true})};return p}
function more(){const b=$('blocks');while(shown<blocks.length&&b.scrollHeight-b.scrollTop<b.clientHeight+1500){b.append(view(shown++))}}
function render(){$('blocks').innerHTML='';shown=0;requestAnimationFrame(more)}
function setCode(t){const l=t.replace(/\r\n/g,'\n').split('\n');blocks=[];for(let i=0;i<l.length;i+=150)blocks.push(l.slice(i,i+150).join('\n'));render()}
$('blocks').onscroll=more;
$('bEdit').onclick=()=>{if(!code)return say('Script is not loaded yet');$('editor').classList.remove('off');dirty=false;setCode(code)};
$('bBack').onclick=async()=>{if(dirty&&await ask('Discard changes? Press Enter to discard.')===null)return;$('editor').classList.add('off')};
$('bSyn').onclick=()=>{syntax=!syntax;$('bSyn').textContent='Syntax '+(syntax?'on':'off');const y=$('blocks').scrollTop,n=shown;$('blocks').innerHTML='';for(let i=0;i<n;i++)$('blocks').append(view(i));$('blocks').scrollTop=y};
$('bFile').onclick=()=>$('file').click();
$('file').onchange=async e=>{const f=e.target.files[0];if(f){setCode(await f.text());dirty=true;say('Imported '+f.name)}e.target.value=''};
$('bLink').onclick=async()=>{const u=await ask('Raw link');if(!u)return;try{const r=await http('GET',u);if(r.s!=200||/^\s*<(!doctype|html)/i.test(r.t))throw'Not a raw code link';setCode(r.t);dirty=true;say('Code imported')}catch(e){say(e)}};
$('bCopy').onclick=()=>navigator.clipboard.writeText(LOADER).then(()=>say('Loader copied'));
$('bRef').onclick=()=>{load();runs()};
$('bKey').onclick=async()=>{const v=await ask('GitLab token (api scope)');if(v!==null){localStorage.token=v;say('Token saved on this phone')}};
const STATS='https://pasteblox.com/api/v1/scripts/n4jbhgrec7?versions=0';
let busy=false;
async function runs(){if(!localStorage.pbx){$('status').textContent='Tap to add your pasteblox API key';return}if(busy)return;busy=true;
 try{const r=await http('GET',STATS);if(r.s!=200)throw'HTTP '+r.s;const d=JSON.parse(r.t).script;
  if(!d.viewer?.canEdit){$('status').textContent='This key does not own the script. Hold to change it';return}
  const n=d.fetchCount.toLocaleString();if($('runs').textContent!==n){$('runs').textContent=n;$('runs').classList.remove('tick');void $('runs').offsetWidth;$('runs').classList.add('tick')}
  $('month').textContent=d.viewCount.toLocaleString();$('status').textContent='Live, updated '+new Date().toLocaleTimeString()}
 catch(e){$('status').textContent='Not updated: '+e+'. Hold to change the key'}finally{busy=false}}
async function setKey(){const v=await ask('pasteblox API key');if(v!==null){localStorage.pbx=v;runs()}}
$('bRuns').onclick=()=>localStorage.pbx?runs():setKey();
$('bRuns').oncontextmenu=e=>{e.preventDefault();setKey()};
setInterval(()=>{if(!document.hidden&&$('editor').classList.contains('off'))runs()},20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)runs()});
runs();
async function file(path){const r=await http('GET',`${API}/files/${path}?ref=main&t=${Date.now()}`);if(r.s==404)return null;if(r.s!=200)throw'GitLab '+r.s+' while reading '+path;const j=JSON.parse(r.t);j.text=new TextDecoder().decode(Uint8Array.from(atob(j.content),c=>c.charCodeAt(0)));return j}
const SEED=[[31,'26','11','Update'],[30,'26','11','Update'],[29,'20','11','Update icons'],[28,'09','11','Update ui'],[27,'30','10','Deobfuscator']].map(([v,d,m,c])=>({label:'v'+v,uploadedAt:`2026-${m}-${d}T00:00:00Z`,changelog:c}));
$('bUp').onclick=async()=>{
 const next=blocks.join('\n');
 if(!localStorage.token)return say('Save your GitLab token first (key icon)');
 if(!next.trim())return say('The script is empty');
 if(next.length<code.length*.7&&await ask('The new script is over 30% smaller. Press Enter to continue.')===null)return;
 const note=await ask('Changes in this version');if(!note)return note===''&&say('Changelog is required');
 $('bUp').disabled=true;
 try{
  const[c,l]=await Promise.all([file(CODE),file(LOG)]);
  if(c&&c.text.replace(/\r\n/g,'\n')!==code.replace(/\r\n/g,'\n'))throw'The script changed on GitLab. Go back and refresh first';
  let data={result:{versions:SEED}};
  if(l&&l.text.trim()){try{data=JSON.parse(l.text)}catch{data=null}if(!Array.isArray(data?.result?.versions))throw'Changelog.js has another format. Nothing was changed'}
  const list=data.result.versions,n=Math.max(0,...list.map(v=>parseInt(String(v.label).slice(1))||0))+1;
  list.unshift({label:'v'+n,uploadedAt:new Date().toISOString(),changelog:note,sizeBytes:new TextEncoder().encode(next).length});
  const act=(f,old,content)=>({action:old?'update':'create',file_path:f,content,...(old&&{last_commit_id:old.last_commit_id})});
  const r=await http('POST',API+'/commits',JSON.stringify({branch:'main',commit_message:`v${n}: ${note}`,actions:[act(CODE,c,next),act(LOG,l,JSON.stringify(data,null,2))]}));
  if(r.s!=201)throw'GitLab '+r.s+': '+r.t.slice(0,150);
  code=next;dirty=false;show();$('editor').classList.add('off');say('Published v'+n)
 }catch(e){say(String(e))}finally{$('bUp').disabled=false}
};
load();
