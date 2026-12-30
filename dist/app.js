/* 22.12: варианты золотых VIP-талонов. На тестовом сайте смотреть ?gv=1..4; на основном пока прежний золотой. */
(function(){if(/gosrasstrel-test/.test(location.hostname)){const m=/[?&]gv=(\d)/.exec(location.search);if(m)window.GR_GOLDV=+m[1];}})();
/* Госрасстрел — интерфейс. Всё работает в браузере: фото и талон хранятся только на устройстве. */
(function(){
'use strict';
const GR=window.GR,$=id=>document.getElementById(id);
const SITE='https://gosrasstrel-queue.web.app/';
const KEY='gr-pass-v2';
const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const MONTH=Array.from({length:31},(_,i)=>(i+1)+' января 2027');

const S={hero:4,city:'',name:'',reason:0,day:0,time:'00:01',family:0,img:null,photo:{zoom:1,x:0,y:-.15,style:'doc'},processed:null,pass:null};
let fontsReady=false;

/* ---------- хранение ---------- */
function load(){try{const p=JSON.parse(localStorage.getItem(KEY)||'null');if(p&&typeof p.number==='string'&&/^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(p.code||''))return p;}catch(e){}return null;}
function save(){try{S.pass?localStorage.setItem(KEY,JSON.stringify(S.pass)):localStorage.removeItem(KEY);}catch(e){toast('Не удалось сохранить талон в браузере. Скачайте его.');}}

/* ---------- утилиты ---------- */
let toastT;function toast(t){const el=$('toast');el.textContent=t;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>el.hidden=true,3200);}
function debounce(f,ms){let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>f(...a),ms);};}
function rand(){const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296;}
function randBytes(n){return crypto.getRandomValues(new Uint8Array(n));}

/* ---------- логотип ---------- */
function drawLogo(id){const c=$(id);if(!c)return;const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);GR.drawEmblem(g,c.width/2,c.height/2,c.width/2-2,{ring:c.width>=90});}

/* ---------- табло ---------- */
const OFF=[['ОКНО 2','ОБЕД'],['ОКНО 3','ТОЛЬКО СПРОСИТЬ'],['ОКНО 4','НЕТ СЕТИ'],['ОКНО 5','ПЕРИОД ОХЛАЖДЕНИЯ'],['ОКНО 6','ТЕХ. ПЕРЕРЫВ'],['ОКНО 7','ЗАКРЫТО ДО 2016'],['ОКНО 8','УШЛО В БЭКРУМС'],['ОКНО 9','ВОТ ТАКИЕ ДЕЛА'],['ОКНО 10','ПРЯМАЯ ЛИНИЯ'],['ОКНО 11','ПИНГВИН УШЁЛ']];
const TICKER=['Уважаемые заявители! Окно № 2 работает с 9:00 до 9:05','Просьба не занимать очередь за котом из МФЦ, он только спросить','Талоны за 2026 год действительны до 31 декабря','Портал временно находится в белом списке','Сикс-севен в зале ожидания запрещён','Перед выдачей талона снимите бахилы с души','Ключевая ставка на табло не отображается в целях вашего спокойствия','Лизать лёд в зале ожидания запрещено, даже если очень хочется','Пингвины-нигилисты обслуживаются в общей очереди','Вопросы для прямой линии принимает окно № 2. Оно на обеде','Заходить в жёлтые коридоры без сопровождения не рекомендуется','Покупка квартир в зале ожидания под вашу ответственность','Возьмите телефон, детка: возможно, это ваша очередь'];
let called=412;
function fmt(n){return GR.spaced(n);}
function boardInit(){
  const list=$('boardList');list.innerHTML='';
  OFF.slice(0,4).forEach(([a,b])=>{const li=document.createElement('li');li.className='off';li.innerHTML='<span></span><span></span>';li.children[0].textContent=a;li.children[0].dataset.k=a;li.children[1].textContent=b;list.append(li);});
  tickerInit();
  boardTick();setInterval(boardTick,1000);setInterval(call,4200);
}
function boardTick(){const d=new Date();$('clock').textContent=d.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Moscow'})+' МСК';$('queueCount').textContent=fmt(GR.aheadCount(Date.now()));}
function call(){if(document.hidden)return;called+=1+Math.floor(rand()*2);const s='РАСТЕЛ'[called%6];$('callNum').textContent=s+'-'+String(called%10000).padStart(4,'0');const box=$('callNum').parentElement;box.classList.remove('blink');void box.offsetWidth;box.classList.add('blink');
  const list=$('boardList');const shown=[...list.children].map(x=>x.children[0].dataset.k||x.children[0].textContent);const free=OFF.filter(o=>!shown.includes(o[0]));
  const li=list.children[Math.floor(rand()*list.children.length)];if(li&&free.length){const o=free[Math.floor(rand()*free.length)];li.children[0].textContent=o[0];li.children[0].dataset.k=o[0];li.children[1].textContent=o[1];}}
/* бегущая строка: две копии текста подряд, скорость ~70 px/с, без пустого хвоста; при «меньше анимации» — сообщения по очереди */
function tickerInit(){const el=$('ticker');if(!el)return;const txt=TICKER.join('   ·   ')+'   ·   ';
  el.innerHTML='<span></span><span aria-hidden="true"></span>';el.children[0].textContent=txt;el.children[1].textContent=txt;
  const run=()=>{const w=el.children[0].offsetWidth;if(!w){setTimeout(run,500);return;}el.style.setProperty('--tick-d',Math.max(20,w/70)+'s');el.classList.add('go');};
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(run);else run();
  addEventListener('resize',()=>{const w=el.children[0].offsetWidth;if(w)el.style.setProperty('--tick-d',Math.max(20,w/70)+'s');});}

/* ---------- герои ---------- */
function heroCanvas(i,size){const c=make(size,size);GR.drawHero(c.getContext('2d'),size/2,size/2,size,i,{round:size*.14});return c;}
const HTAB={pick:null,cats:null},HPAINT={};
function heroGroup(i){const G=GR.HERO_GROUPS||[];const k=G.findIndex(g=>g[1].includes(i));return k<0?0:k;}
function heroTabs(key,host,draw){
  const G=GR.HERO_GROUPS||[['Все',GR.HEROES.map((_,i)=>i)]];
  const tabs=document.createElement('div');tabs.className='ptabs htabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Группы заявителей');host.before(tabs);
  if(HTAB[key]==null)HTAB[key]=heroGroup(S.hero);
  const paintTabs=()=>{tabs.innerHTML='';const sel=heroGroup(S.hero);G.forEach(([t,ids],gi)=>{const b=document.createElement('button');b.type='button';b.className='ptab'+(gi===HTAB[key]?' on':'')+(gi===sel?' has':'');b.setAttribute('role','tab');b.setAttribute('aria-selected',String(gi===HTAB[key]));b.innerHTML='<span></span><em></em>';b.children[0].textContent=t;b.children[1].textContent=gi===sel?'✓':ids.length;b.onclick=()=>{if(HTAB[key]===gi)return;HTAB[key]=gi;paint();};tabs.append(b);});};
  const paint=()=>{paintTabs();host.innerHTML='';G[HTAB[key]][1].forEach(i=>{if(GR.HEROES[i])draw(i);});if(key==='pick')markHero();};
  HPAINT[key]={paint,paintTabs};paint();
}
function memePill(h){const q=document.createElement('button');q.type='button';q.className='pq';q.textContent='мем ?';q.setAttribute('aria-label','Что за мем: '+h.name);
  q.addEventListener('click',e=>{e.stopPropagation();if(window.GR_memeShow)window.GR_memeShow(['',h.name,'',h.meme],'meme',q);});return q;}
function buildHeroes(){
  const pick=$('heroPick');pick.innerHTML='';
  heroTabs('pick',pick,i=>{const h=GR.HEROES[i];const b=document.createElement('button');b.type='button';b.setAttribute('role','radio');b.dataset.i=i;b.append(heroCanvas(i,180));const n=document.createElement('span');n.textContent=h.name;b.append(n);b.onclick=()=>setHero(i);pick.append(b);});
  const cats=$('cats');cats.innerHTML='';
  heroTabs('cats',cats,i=>{const h=GR.HEROES[i];const w=document.createElement('div');w.className='cat-w';const b=document.createElement('button');b.type='button';b.className='cat';b.append(heroCanvas(i,144));const d=document.createElement('div');d.innerHTML='<b></b><span></span>';d.children[0].textContent=h.name;d.children[1].textContent=h.badge;b.append(d);const p=document.createElement('p');p.textContent=h.joke;b.append(p);b.onclick=()=>{setHero(i);$('zapis').scrollIntoView();toast('Категория выбрана: '+h.name);};w.append(b);if(h.meme)w.append(memePill(h));cats.append(w);});
  markHero();
}
function markHero(){document.querySelectorAll('#heroPick button').forEach(b=>b.setAttribute('aria-checked',String(Number(b.dataset.i)===S.hero)));}
function setHero(i){S.hero=i;if(HPAINT.pick){const gi=heroGroup(i);if(HTAB.pick!==gi){HTAB.pick=gi;HPAINT.pick.paint();}else HPAINT.pick.paintTabs();}if(HPAINT.cats)HPAINT.cats.paintTabs();markHero();if(S.pass){S.pass.hero=i;save();}render();}

/* ---------- причины ---------- */
const SHARE=[28,17,11,8,7,6,5,4,3,3,3,2,2,1];
function buildReasons(){
  const sel=$('reasonInput');GR.REASONS.forEach((r,i)=>{const o=document.createElement('option');o.value=i;o.textContent=r;sel.append(o);});
  const day=$('dayInput');MONTH.forEach((m,i)=>{const o=document.createElement('option');o.value=i;o.textContent=m;day.append(o);});
  barsSet({});
}

/* ---------- фото ---------- */
async function openImage(file){
  if(!file)return;if(file.size>25*1024*1024){toast('Фото больше 25 МБ. Выберите поменьше.');return;}
  let img=null;
  try{img=await createImageBitmap(file,{imageOrientation:'from-image'});}catch(e){
    try{img=await new Promise((res,rej)=>{const u=URL.createObjectURL(file);const im=new Image();im.onload=()=>{res(im);setTimeout(()=>URL.revokeObjectURL(u),1000);};im.onerror=()=>{URL.revokeObjectURL(u);rej();};im.src=u;});}catch(e2){img=null;}
  }
  if(!img||!img.width){toast('Не получилось открыть фото. Попробуйте JPG или PNG.');return;}
  if(S.img&&S.img.close)S.img.close();
  S.img=img;S.photo={zoom:1,x:0,y:-.15,style:S.photo.style};$('zoom').value=1;
  $('drop').hidden=true;$('photoEdit').hidden=false;$('photoTools').hidden=false;
  processAndRender();
}
function processAndRender(){
  if(!S.img){S.processed=null;render();return;}
  S.processed=GR.processPhoto(make,S.img,{...S.photo,w:600,h:800});
  const e=$('photoEdit');e.getContext('2d').drawImage(S.processed,0,0,e.width,e.height);
  if(S.pass){S.pass.photo=S.processed.toDataURL('image/jpeg',.86);save();}
  render();
}
const processLater=debounce(processAndRender,60);
function removePhoto(){if(S.img&&S.img.close)S.img.close();S.img=null;S.processed=null;$('photoInput').value='';$('drop').hidden=false;$('photoEdit').hidden=true;$('photoTools').hidden=true;if(S.pass){delete S.pass.photo;save();}render();}
function photoDrag(){
  const c=$('photoEdit');let start=null;
  c.addEventListener('pointerdown',e=>{if(!S.img)return;c.setPointerCapture(e.pointerId);start={x:e.clientX,y:e.clientY,ox:S.photo.x,oy:S.photo.y};});
  c.addEventListener('pointermove',e=>{if(!start)return;const r=c.getBoundingClientRect();const k=2.2/Math.max(1,S.photo.zoom*1.4);S.photo.x=Math.max(-1,Math.min(1,start.ox-(e.clientX-start.x)/r.width*k*2));S.photo.y=Math.max(-1,Math.min(1,start.oy-(e.clientY-start.y)/r.height*k*2));processLater();});
  const end=()=>{start=null;};c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);
  $('zoom').addEventListener('input',e=>{S.photo.zoom=Number(e.target.value);processLater();});
  document.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{S.photo.style=b.dataset.style;document.querySelectorAll('.seg button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));processAndRender();});
  $('photoInput').addEventListener('change',e=>openImage(e.target.files[0]));
  $('photoRemove').onclick=removePhoto;
  const drop=$('drop');['dragenter','dragover'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.add('over');}));['dragleave','drop'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.remove('over');}));drop.addEventListener('drop',e=>openImage(e.dataTransfer.files[0]));
}
function photoFromPass(){return new Promise(res=>{if(!S.pass||!/^data:image\/(jpeg|png);base64,/.test(S.pass.photo||''))return res(null);const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=S.pass.photo;});}

/* ---------- талон ---------- */
function goldDay(){try{return window.GR_goldDay?window.GR_goldDay():null;}catch(_){return null;}}
/* 23.12 по слову автора: пятым вариантом классический талон (не всем нравятся VIP-дизайны) */
const VPHY={'Классический':'Класси\u00adческий','Голограмма':'Голо\u00adграмма','Очередиффиндор':'Очереди\u00adффиндор','Квитанцевран':'Квитанце\u00adвран','Ждуффендуй':'Ждуффен\u00adдуй','Ставкерин':'Ставке\u00adрин','Queuendor':'Queuen\u00addor','Billenclaw':'Billen\u00adclaw','Waitlepuff':'Waitle\u00adpuff','Ratherin':'Rathe\u00adrin'};
function vpName(n){const t=window.GRT?window.GRT(n):n;return VPHY[t]||t;}
const VIPS=window.GR_MAGIC?[[9,'Школа магии'],[5,'Очередиффиндор'],[6,'Квитанцевран'],[7,'Ждуффендуй'],[8,'Ставкерин']]:[[9,'Классический'],[5,'Голограмма'],[6,'Неон'],[7,'Золото'],[8,'Ар-деко']] /* 23.12 по слову автора: классический первым и по умолчанию */,VIPV=VIPS.map(x=>x[0]),VIPN=VIPS.length-1;
const RESK=()=>(GR.RES_C||[]).map(c=>c.k);
const isResDay=d=>!!(d&&window.GR_RES&&window.GR_RES[d]);
const noRes=d=>isResDay(d)&&!!(S.pass?S.pass.nores:S.nores);
function vipOn(t,day){t.gold=day;t.res=!!(window.GR_RES&&window.GR_RES[day]);if(t.res){const k=(S.pass&&S.pass.resc!==undefined)?S.pass.resc:S.resc;if(k&&GR.resCountry({resc:k})){t.resc=k;if(GR.flagLoad)GR.flagLoad(k,()=>render());}else delete t.resc;}else delete t.resc;t.goldDay=/^\d{4}-(\d\d)-(\d\d)$/.test(day)?day.slice(8,10)+'.'+day.slice(5,7):'';return t;}
function draft(plain){const d={draft:true,number:'Р-0000',lucky:false,window:1,code:'XXXX-XXXX',hero:S.hero,name:S.name.trim(),city:S.city||'',reason:GR.REASONS[S.reason],date:MONTH[S.day],time:S.time,family:S.family||0,ahead:GR.aheadCount(Date.now()),wait:'∞ дней'};
  const gd=plain?null:goldDay();if(gd){vipOn(d,gd);if(noRes(gd)){d.res=false;d.nores=true;delete d.resc;}d.goldv=VIPV.includes(S.goldv)?S.goldv:9;d.qa=d.ahead;d.qw=d.wait;if(d.goldv!==9){d.ahead=1;d.wait='вне очереди';}}return d;} /* 23.12 по слову автора: классический = обычная очередь, вне очереди только VIP-дизайны */
/* особый талон: перед вами 1 человек; каждый друг по вашей ссылке сокращает очередь перед вами вдвое */
function current(){if(!S.pass)return draft();const t={...S.pass,hero:S.hero,name:S.name.trim(),city:S.city||'',reason:GR.REASONS[S.reason],date:MONTH[S.day],time:S.time,family:S.family||0};
  const refs=Math.max(0,Math.min(60,Number(t.refs)||0));t.refs=refs;
  const gd=goldDay();
  if(t.gold&&t.gold===gd){vipOn(t,gd);if(noRes(gd)){t.res=false;t.nores=true;delete t.resc;}else delete t.nores; /* 23.12 по слову автора: отказ от воскрешения = VIP-талон на расстрел */t.goldv=VIPV.includes(S.pass.goldv)?S.pass.goldv:(VIPV.includes(S.goldv)?S.goldv:9);t.qa=refs?Math.max(1,Math.floor((Number(t.ahead)||1)/Math.pow(2,refs))):t.ahead;t.qw=t.wait;if(t.goldv!==9){t.ahead=1;t.wait='вне очереди';}else t.ahead=t.qa;}
  else{delete t.gold;delete t.res;delete t.resc;delete t.nores; // после 21:00 МСК — снова обычный талон
    if(refs)t.ahead=Math.max(1,Math.floor((Number(t.ahead)||1)/Math.pow(2,refs)));}
  return t;}
/* VIP-пропуск: слайдер из 4 дизайнов + кнопки под ним (22.12, по слову автора). Виден только в час раздачи. */
let vpTok=0;
function vipSet(v,user){if(!VIPV.includes(v))return;const was=S.pass&&S.pass.gold?S.pass.goldv:S.goldv;S.goldv=v;if(S.pass&&S.pass.gold){S.pass.goldv=v;save();}
  if(user&&v!==was){try{if(window.ym)ym(115237480,'reachGoal','vip_design')}catch(_){}}vipMark(v);}
/* «Нет, всё равно хочу на расстрел» (23.12, по слову автора): обычный талон вместо пропуска на воскрешение */
function resOpt(want,msg){const gd=goldDay();if(!!current().res===want)return;S.nores=!want;if(S.pass){S.pass.nores=!want;if(want&&gd)S.pass.gold=gd;save();}
  try{if(window.ym)ym(115237480,'reachGoal',want?'res_back':'res_no')}catch(_){}
  toast(msg||(want?'Пропуск на воскрешение снова ваш. Встаём 7 января.':'Понимаем. Талон на расстрел 1 января. Воскрешение подождёт.'));render();}
/* 25.12 по слову автора: в волшебной версии третий вариант «Хогвартс», стоит первым. Это тот же талон на 1 января, что и Азкабан, меняются только надписи на талоне и в «Поделиться» */
const hgOn=()=>!!(window.GR_MAGIC&&(S.pass?S.pass.hg:S.hg));
window.GR_HG=()=>hgOn()&&noRes(goldDay());
function hgSet(on){S.hg=on;if(S.pass){if(on)S.pass.hg=true;else delete S.pass.hg;save();}}
function resPick(v){const res=!!current().res;
  if(v==='h'){const was=hgOn()&&!res;hgSet(true);if(was)return;try{if(window.ym)ym(115237480,'reachGoal','res_hg')}catch(_){}
    const m='Записали в Хогвартс. Сова прилетит 1 января.';if(res)resOpt(false,m);else{toast(m);render();}return;}
  const want=v==='1',wasHg=hgOn()&&!res;hgSet(false);if(res===want){if(wasHg)render();return;}resOpt(want);}
function resOptPaint(t){const sec=$('zapis'),head=sec&&sec.querySelector('.section-head');if(!head)return;let o=$('resOpt');const gd=goldDay();
  if(!isResDay(gd)){if(o)o.hidden=true;return;}
  /* 23.12 по слову автора: переключатель из двух вариантов над выбором дизайна, чтобы переходить между воскрешением и расстрелом в одно касание */
  /* 23.12 по слову автора: выбор «на что талон» стоит первым, сразу под «Оформление талона», расстрел слева */
  if(!o){o=document.createElement('div');o.id='resOpt';o.className='resopt resopt-top';head.insertAdjacentElement('afterend',o);
    const mg=!!window.GR_MAGIC;
    o.innerHTML='<div class="resopt-h">Что выбираете?</div><div class="resopt-sw'+(mg?' three':'')+'" role="radiogroup" aria-label="'+(mg?'Хогвартс, Азкабан или крестраж':'Расстрел или воскрешение')+'">'+
      (mg?'<button type="button" class="resopt-o hg" role="radio" data-want="h"><i aria-hidden="true">🏰</i><b>Хогвартс</b><small><span>1 января</span><em> · </em><span>Хогвартс-экспресс</span></small></button>':'')+
      '<button type="button" class="resopt-o ex" role="radio" data-want="0"><i aria-hidden="true">💀</i><b>Расстрел</b><small><span>1 января</span><em> · </em><span>Красная площадь</span></small></button>'+
      '<button type="button" class="resopt-o res" role="radio" data-want="1"><i aria-hidden="true">😇</i><b>Воскрешение</b><small><span>7 января</span><em> · </em><span>страна на выбор</span></small></button></div>'+
      '<p class="resopt-n">Классический талон стоит в общей очереди, VIP-дизайны проходят без очереди. Переключать можно сколько угодно до 1 января.</p>';
    o.addEventListener('click',e=>{const b=e.target.closest('button[data-want]');if(b)resPick(b.dataset.want);});}
  const cur=t.res?'1':(hgOn()?'h':'0');
  o.hidden=false;o.querySelectorAll('button[data-want]').forEach(b=>{const on=b.dataset.want===cur;b.setAttribute('aria-checked',String(on));b.classList.toggle('on',on);});}
function resSet(k,user){if(k&&!GR.resCountry({resc:k}))k='';S.resc=k;if(S.pass){S.pass.resc=k;save();}
  if(user){try{if(window.ym)ym(115237480,'reachGoal','res_country',{country:k||'none'})}catch(_){}const c=GR.resCountry({resc:k});toast(c?(c.any?'Флаг на пропуске: '+c.n+'.':'Флаг на пропуске. Воскреснете '+c.v+'.'):'Где лежите, там и встанете.');}
  resMark();render();}
const normQ=x=>String(x||'').toLowerCase().replace(/ё/g,'е').trim();
function resBtn(k,name,fc){const ms=window.GR_MAGIC_PLACESRC&&window.GR_MAGIC_PLACESRC(k);return '<button type="button" class="vpc-b'+(ms?' mgp':'')+'" data-c="'+k+'" title="'+name+'" aria-pressed="false"><img src="'+(ms||'flags/'+fc+'.svg')+'" alt="" width="42" height="32" loading="lazy" decoding="async"><span>'+name+'</span></button>';}
function resList(){const row=$('vpcRow');if(!row)return;const q=normQ(($('vpcQ')||{}).value);const C=GR.RES_C||[],ALL=GR.RES_ALL||[];const en=document.documentElement.lang==='en';const tr=x=>window.GRT?window.GRT(x):x;let h='';
  if(!q){const k=current().resc;const sel=k&&!C.some(c=>c.k===k)?ALL.find(a=>a[0]===k):null;if(sel)h+=resBtn(sel[0],sel[1],sel[0]);
    h+=C.map(c=>resBtn(c.k,c.n,c.fc||c.k)).join('')+'<button type="button" class="vpc-b vpc-none" data-c="" aria-pressed="false"><i aria-hidden="true">🤷</i><span>Без разницы</span></button>';}
  else{const hit=n=>{const a=normQ(n),b=normQ(tr(n));return a.indexOf(q)>=0||b.indexOf(q)>=0;};const cur=C.filter(c=>hit(c.n));const used=new Set(cur.map(c=>c.fc||c.k));
    const rest=ALL.filter(a=>!used.has(a[0])&&hit(a[1])).sort((a,b)=>(normQ(a[1]).indexOf(q)===0?0:1)-(normQ(b[1]).indexOf(q)===0?0:1));
    h=cur.map(c=>resBtn(c.k,c.n,c.fc||c.k)).join('')+rest.slice(0,60).map(a=>resBtn(a[0],a[1],a[0])).join('');
    if(!h)h='<p class="vpc-empty">'+(window.GR_MAGIC?'Такого места не нашли. Загляните в Выручай-комнату.':'Такой страны не нашли. Может, сразу в бэкрумс?')+'</p>';}
  row.innerHTML=h;row.classList.toggle('one',!!q&&row.querySelectorAll('button').length<=4);resMark();}
function resMark(){const row=$('vpcRow');if(!row)return;const k=current().resc||'';row.querySelectorAll('button[data-c]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c===k)));
  const c=GR.resCountry({resc:k});$('vpcName').textContent=c?c.n:'Без разницы';}
function vipMark(v){const box=$('vipPick');if(!box||!box.dataset.ok)return;const i=VIPV.indexOf(v);
  box.querySelectorAll('button[data-v]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.v===v)));
  box.querySelectorAll('.vps-dots i').forEach((d,k)=>d.classList.toggle('on',k===i));
  $('vpName').textContent=VIPS[i][1]+' · '+(i+1)+' из '+VIPS.length;
  $('vpPrev').disabled=i===0;$('vpNext').disabled=i===VIPN;}
function vipGo(i,smooth){const tr=$('vpTrack');if(!tr)return;i=Math.max(0,Math.min(VIPN,i));tr.scrollTo({left:i*tr.clientWidth,behavior:smooth?'smooth':'auto'});}
function vipIdx(){const tr=$('vpTrack');return tr&&tr.clientWidth?Math.max(0,Math.min(VIPN,Math.round(tr.scrollLeft/tr.clientWidth))):0;}
function vipBuild(box){box.dataset.ok='1';
  box.innerHTML='<div class="vippick-h"><span>Выберите дизайн</span><b id="vpName"></b></div>'+
    '<div class="vps"><button type="button" class="vps-arr prev" id="vpPrev" aria-label="Предыдущий дизайн">‹</button>'+
    '<div class="vps-track" id="vpTrack" tabindex="0" role="region" aria-roledescription="карусель" aria-label="Дизайны VIP-пропуска">'+
    VIPS.map(([v,n])=>'<div class="vps-slide" data-v="'+v+'" role="group" aria-label="'+n+'"><canvas width="1080" height="1350"></canvas></div>').join('')+'</div>'+
    '<button type="button" class="vps-arr next" id="vpNext" aria-label="Следующий дизайн">›</button></div>'+
    '<div class="vps-dots" aria-hidden="true">'+VIPS.map(()=>'<i></i>').join('')+'</div>'+
    '<div class="vippick-row">'+VIPS.map(([v,n])=>'<button type="button" class="vp vp'+v+'" data-v="'+v+'"><i aria-hidden="true"></i><span class="vpn">'+vpName(n)+'</span></button>').join('')+'</div>'+
    '<p class="vippick-hint">Листайте пропуска пальцем или стрелками. Какой открыт, тот и будет на талоне.</p>'+
    '<div class="vpc" id="vpCountry" hidden><div class="vpc-h"><span>Где воскреснете?</span><b id="vpcName"></b></div>'+
    '<input type="search" class="vpc-q" id="vpcQ" placeholder="'+(window.GR_MAGIC?'Найти место: Нора, Азкабан…':'Найти страну: Чили, Перу, Монголия…')+'" autocomplete="off" enterkeyhint="search" aria-label="Поиск страны воскрешения">'+
    '<div class="vpc-row" id="vpcRow" role="group" aria-label="Страна воскрешения"></div>'+
    '<p class="vippick-hint" id="vpcHint">Листайте страны вбок или найдите свою. Флаг появится на пропуске. Воскреснуть в России? Сомнительно, но окей.</p></div>';
  {const row=box.querySelector('#vpcRow'),q=box.querySelector('#vpcQ');
   row.addEventListener('click',e=>{const b=e.target.closest('button[data-c]');if(!b)return;e.stopPropagation();resSet(b.dataset.c,true);});
   q.addEventListener('input',debounce(()=>{resList();row.scrollLeft=0;},80));q.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const b=row.querySelector('button[data-c]');if(b&&q.value.trim())b.click();}});
   row.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&row.scrollWidth>row.clientWidth){const m=row.scrollWidth-row.clientWidth;const nx=Math.max(0,Math.min(m,row.scrollLeft+e.deltaY));if(nx!==row.scrollLeft){e.preventDefault();row.scrollLeft=nx;}}},{passive:false});
   resList();}
  const tr=$('vpTrack');
  box.addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(!b)return;const v=+b.dataset.v;vipSet(v,true);vipGo(VIPV.indexOf(v),true);});
  $('vpPrev').onclick=()=>{const i=vipIdx()-1;if(i<0)return;vipSet(VIPV[i],true);vipGo(i,true);};
  $('vpNext').onclick=()=>{const i=vipIdx()+1;if(i>VIPN)return;vipSet(VIPV[i],true);vipGo(i,true);};
  tr.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();$('vpPrev').click();}else if(e.key==='ArrowRight'){e.preventDefault();$('vpNext').click();}});
  let st=null,touched=false;['pointerdown','touchstart','wheel','keydown'].forEach(ev=>tr.addEventListener(ev,()=>{touched=true;},{passive:true}));
  /* 23.12: прокрутка при загрузке (ещё до раскладки) не должна сбрасывать выбранный дизайн, меняем только по действию человека */
  const settle=debounce(()=>{if(st)return;const cur=current().goldv;if(!touched){const k=VIPV.indexOf(cur);if(k>=0&&vipIdx()!==k)vipGo(k,false);return;}const v=VIPV[vipIdx()];if(v!==cur)vipSet(v,true);},90);
  tr.addEventListener('scroll',settle,{passive:true});
  /* на ПК: перетаскивание мышью */
  tr.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;st={x:e.clientX,l:tr.scrollLeft,moved:false};tr.classList.add('drag');tr.setPointerCapture(e.pointerId);});
  tr.addEventListener('pointermove',e=>{if(!st)return;const dx=e.clientX-st.x;if(Math.abs(dx)>3)st.moved=true;tr.scrollLeft=st.l-dx;});
  const up=e=>{if(!st)return;const dx=e.clientX-st.x,w=tr.clientWidth||1;let i=Math.round(st.l/w);if(dx<-w*.12)i++;else if(dx>w*.12)i--;i=Math.max(0,Math.min(VIPN,i));st=null;tr.classList.remove('drag');vipSet(VIPV[i],true);vipGo(i,true);};
  tr.addEventListener('pointerup',up);tr.addEventListener('pointercancel',up);
  addEventListener('resize',debounce(()=>{const v=current().goldv;if(v)vipGo(VIPV.indexOf(v),false);},120));}
async function vipPick(t,photo){const box=$('vipPick'),pv=$('preview');if(window.GR_paintRefs)window.GR_paintRefs();if(!box)return;resOptPaint(t);const on=!!t.gold;box.hidden=!on;pv.hidden=on;if(!on)return;
  const fresh=!box.dataset.ok;if(fresh)vipBuild(box);S.goldv=t.goldv;vipMark(t.goldv);{const vc=$('vpCountry');if(vc){vc.hidden=!t.res;if(t.res)resMark();}}
  const i=VIPV.indexOf(t.goldv);if(fresh||vipIdx()!==i){requestAnimationFrame(()=>vipGo(i,false));if(fresh)setTimeout(()=>{const k=VIPV.indexOf(current().goldv);if(k>=0&&vipIdx()!==k)vipGo(k,false);},400);}
  const tok=++vpTok,slides=[...box.querySelectorAll('.vps-slide')];
  const order=[i,...VIPV.map((_,k)=>k).filter(k=>k!==i)];
  for(const k of order){if(tok!==vpTok)return;const c=slides[k].querySelector('canvas');const big=GR.renderTicket(make,{...t,goldv:VIPV[k],...(VIPV[k]===9?(t.qa!==undefined?{ahead:t.qa,wait:t.qw}:{}):{ahead:1,wait:'вне очереди'})},photo,'post');c.getContext('2d').drawImage(big,0,0);await new Promise(r=>setTimeout(r,0));}}
let passPhoto=null;
async function photoForTicket(){if(S.processed)return S.processed;return passPhoto;}
const render=debounce(async()=>{
  if(!fontsReady)await fonts();
  const t=current();const photo=await photoForTicket();
  if(!t.gold){const big=GR.renderTicket(make,t,photo,'post');const p=$('preview');p.getContext('2d').drawImage(big,0,0);}
  {const vip=t.gold&&t.goldv!==9; /* 23.12 по слову автора: на классическом дизайне слова VIP нет */
  const famSfx=t.family>1?' ('+t.family+' чел.)':'';const famPre=t.family>1?'семейный ':'';$('previewTitle').textContent=S.pass?(vip?'Ваш '+famPre+'VIP-пропуск ':t.gold&&t.res?'Ваш '+famPre+'пропуск ':'Ваш '+famPre+'талон ')+S.pass.number+famSfx:(vip?'Предпросмотр '+famPre+'VIP-пропуска':'Предпросмотр '+famPre+'талона'+famSfx);}
  vipPick(t,photo);
  const b=$('previewBadge');b.textContent=S.pass?'Оформлен':'Черновик';b.classList.toggle('ok',!!S.pass);
  if(S.pass){const changed=['name','reason','date','time','hero','family'].some(k=>S.pass[k]!==t[k]);if(changed){Object.assign(S.pass,{name:t.name,reason:t.reason,date:t.date,time:t.time,hero:t.hero,family:t.family});save();}}
  shareLinks();
},40);
function fonts(){if(!document.fonts||!document.fonts.load){fontsReady=true;return Promise.resolve();}return Promise.all(['400 20px GRInter','600 20px GRInter','700 20px GRInter','900 20px GRDisplay','700 20px GRMono'].map(f=>document.fonts.load(f,'АБВ 0123'))).catch(()=>{}).then(()=>{fontsReady=true;});}

async function book(e){
  e&&e.preventDefault();
  if(S.pass){try{if(window.GR_onBook)window.GR_onBook(S.pass,false);}catch(e){}$('previewCard').scrollIntoView({block:'start'});toast('Талон уже оформлен. Данные обновлены.');return;}
  const btn=$('bookBtn');btn.disabled=true;btn.textContent='Ожидайте…';
  await new Promise(r=>setTimeout(r,700));
  const n=GR.newNumber(rand);
  const code=GR.newCode(randBytes);
  S.pass={...draft(true),draft:false,number:n.number,lucky:n.lucky,code,...GR.personal(code),created:Date.now(),v:3};
  try{if(window.GR_onBook)window.GR_onBook(S.pass,true);}catch(e){}
  if(S.pass.gold)S.pass.goldv=VIPV.includes(S.goldv)?S.goldv:9;
  if(S.pass.res&&S.resc)S.pass.resc=S.resc;
  if(isResDay(goldDay())&&S.nores)S.pass.nores=true;
  if(isResDay(goldDay())&&S.nores&&S.hg)S.pass.hg=true;
  liveBump(code);
  if(S.processed)S.pass.photo=S.processed.toDataURL('image/jpeg',.86);
  save();btn.disabled=false;btn.textContent='Талон получен ✓';showResult();render();
  $('previewCard').scrollIntoView({block:'start'});
  toast(n.lucky?'Счастливый номер 67! Талон оформлен.':'Талон '+n.number+' оформлен. Поделитесь им.');
}
function showResult(){$('result').hidden=!S.pass;$('bookBtn').textContent=S.pass?'Сохранить изменения':'Получить талон';$('myTicketBtn').textContent=S.pass&&innerWidth>640?'Мой талон '+S.pass.number:'Мой талон';}
function shareText(){let s=shareText0();s=window.GRT?window.GRT(s):s;return window.GR_MAGIC&&window.GR_MTR?window.GR_MTR(s):s;} /* 25.12: в волшебном режиме текст «Поделиться» тоже волшебный и без VIP */
function shareText0(){const t=current();if(!S.pass)return 'Тут запись на 1 января 2027. Перед тобой 146 миллионов человек. Занимай очередь:';
  if(t.gold&&t.res){const c=GR.resCountry&&GR.resCountry(t);if(c)return 'У меня '+(t.goldv===9?'':'VIP-')+'пропуск на воскрешение 7 января на Госрасстрел: '+t.number+'. '+(c.any?'Следующая жизнь: '+c.n:'Воскресну '+c.v)+(t.goldv===9?'.':', без очереди.')+' Пропуска раздают всем до 1 января. Выбирай страну и занимай очередь по моей ссылке:';}
  if(t.gold&&t.res)return 'У меня '+(t.goldv===9?'':'VIP-')+'пропуск на воскрешение 7 января на Госрасстрел: '+t.number+'. Мёртвые встанут в один ряд с живыми'+(t.goldv===9?'':', а я первым')+'. Пропуска раздают всем до 1 января. Занимай очередь по моей ссылке:';
  if(t.gold&&isResDay(t.gold))return 'У меня '+(t.goldv===9?'':'VIP-')+'талон на расстрел 1 января на Госрасстрел: '+t.number+(t.goldv===9?'':', я вне очереди')+'. От воскрешения отказался. Пропуска на воскрешение раздают всем до 1 января. Занимай очередь по моей ссылке:';
  if(t.gold)return 'У меня особый талон на Госрасстрел: '+t.number+', я вне очереди. Особые талоны раздают каждый вечер в 20:00 МСК. Занимай очередь по моей ссылке:';
  if(t.family>1)return 'Мы записались на Госрасстрел всей семьёй по доверенности ('+t.family+' чел.). Талон '+t.number+', ждать '+t.wait+'. Занимай очередь по моей ссылке:';return 'Я записался на Госрасстрел. Талон '+t.number+', передо мной '+fmt(t.ahead)+' чел., ждать '+t.wait+'. Займи очередь по моей ссылке, и я продвинусь вперёд:';}
/* ссылка «приведи друга»: у каждого талона своя (возвращено 22.12 по слову автора) */
function myUrl(){const u=myUrl0();return window.GRU?window.GRU(u):u;}
function myUrl0(){return S.pass&&/^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(S.pass.code||'')?SITE+'?ref='+S.pass.code.replace('-',''):SITE;}
function shareLinks(){const SITE=myUrl(),u=encodeURIComponent(SITE),tx=encodeURIComponent(shareText());$('tgLink').href='https://t.me/share/url?url='+u+'&text='+tx;$('vkLink').href='https://vk.com/share.php?url='+u+'&title='+tx;$('waLink').href='https://wa.me/?text='+tx+'%20'+u;}
async function ticketBlob(format){await fonts();const photo=await photoForTicket();const c=GR.renderTicket(make,current(),photo,format);return new Promise(res=>c.toBlob(b=>res(b),'image/png'));}
function fileName(format){return 'gosrasstrel-'+(S.pass?S.pass.number:'talon').replace(/[^0-9A-Za-zА-Яа-я-]/g,'')+'-'+format+'.png';}
/* Сохранение картинок. ПК: файл скачивается сразу. Телефон: лист с картинкой — «Сохранить или отправить», «Скачать файл»
   и подсказка «зажмите картинку». Во встроенных браузерах Instagram, Threads, Telegram, VK скачивание файлов часто молча блокируется. */
const UA=navigator.userAgent||'';
const FORCE_IAB=/gosrasstrel-test/.test(location.hostname)&&/[?&]inapp=android/.test(location.search);
const FORCE_IOS=/gosrasstrel-test/.test(location.hostname)&&/[?&]inapp=ios/.test(location.search);
const INAPP=FORCE_IAB||FORCE_IOS||/Instagram|FBAN|FBAV|FB_IAB|Barcelona|Threads|Telegram|VKClient|vkontakte|MicroMessenger|TikTok|musical_ly|Bytedance|Line\/|; wv\)/i.test(UA);
/* 23.12: во встроенных браузерах Android (Threads, Instagram, VK, Telegram) нельзя ни скачать файл, ни сохранить картинку зажатием.
   Поэтому даём кнопку «Открыть в Chrome»: талон, фото и протокол переезжают в Chrome через адрес (после # — на сервер не уходит), и там сразу открывается сохранение. */
const DROID_IAB=INAPP&&(FORCE_IAB||/Android/i.test(UA));
const XKEYS=/^gr-(pass-v2|prep-v1|lang|counted|tslot|cl1|first-seen)$/;
const IOS_IAB=INAPP&&!DROID_IAB&&(FORCE_IOS||/iPhone|iPad|iPod/i.test(UA));
/* 23.12 (2): данные для переноса. Фото ужимаем до 300×400, чтобы ссылка была короткой: длинные intent-ссылки Android может молча не открыть. */
function b64u(t){return btoa(unescape(encodeURIComponent(t))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function xferData(){return new Promise(res=>{const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(XKEYS.test(k))o[k]=localStorage.getItem(k);}}catch(e){}
  let ps=null;try{ps=JSON.parse(o['gr-pass-v2']||'null');}catch(e){}
  const fin=()=>{let p='';try{p=b64u(JSON.stringify(o));if(p.length>160000&&ps){delete ps.photo;o['gr-pass-v2']=JSON.stringify(ps);p=b64u(JSON.stringify(o));}if(p.length>160000)p='';}catch(e){p='';}res(p);};
  if(ps&&typeof ps.photo==='string'&&ps.photo.length>30000){const im=new Image();
    im.onload=()=>{try{const c=document.createElement('canvas');c.width=300;c.height=400;c.getContext('2d').drawImage(im,0,0,300,400);ps.photo=c.toDataURL('image/jpeg',.82);}catch(e){delete ps.photo;}o['gr-pass-v2']=JSON.stringify(ps);fin();};
    im.onerror=()=>{delete ps.photo;o['gr-pass-v2']=JSON.stringify(ps);fin();};im.src=ps.photo;}else fin();});}
function webUrl(act,p){const lang=(window.GRI&&GRI.lang==='en')?'&lang=en':'';return 'https://'+location.host+'/?grdl='+act+lang+(p?'#grx='+p:'');}
function chromeUrl(act,p){const lang=(window.GRI&&GRI.lang==='en')?'&lang=en':'';
  return 'intent://'+location.host+'/?grdl='+act+lang+(p?'#grx='+p:'')+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent('https://'+location.host+'/?grdl='+act+lang)+';end';}
function copyText(t){return (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t):Promise.reject()).catch(()=>{const ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:0;left:0;opacity:0;';document.body.append(ta);ta.select();try{ta.setSelectionRange(0,t.length);}catch(e){}let ok=false;try{ok=document.execCommand('copy');}catch(e){}ta.remove();if(!ok)throw new Error('copy');});}
/* картинка на весь экран: чтобы сохранить скриншотом там, где ничего не скачивается */
function fullView(url,title){const v=document.createElement('div');v.className='sfull';v.setAttribute('role','dialog');v.setAttribute('aria-label',title);
  v.innerHTML='<img alt=""><span>Сделайте скриншот. Нажмите, чтобы закрыть</span>';const im=v.querySelector('img');im.src=url;im.alt=title;
  const close=()=>{v.remove();document.removeEventListener('keydown',esc);};const esc=e=>{if(e.key==='Escape')close();};
  v.addEventListener('click',close);document.addEventListener('keydown',esc);document.body.append(v);setTimeout(()=>v.classList.add('quiet'),2200);
  try{ym&&ym(115237480,'reachGoal','save_full');}catch(e){}}
const TOUCH=INAPP||/[?&]savesheet=1/.test(location.search)||(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
function fileDl(url,name){const a=document.createElement('a');a.href=url;a.download=name;a.rel='noopener';document.body.append(a);a.click();a.remove();}
function saveImage(c,name,title,done){
  if(!TOUCH){c.toBlob(b=>{if(!b){toast('Не удалось собрать картинку.');return;}const u=URL.createObjectURL(b);fileDl(u,name);setTimeout(()=>URL.revokeObjectURL(u),4000);toast(done||'Картинка сохранена');},'image/png');return;}
  saveSheet(c,name,title);
}
function saveSheet(c,name,title){
  const old=$('saveSheet');if(old)old.remove();
  let url;try{url=c.toDataURL('image/png');}catch(e){toast('Не удалось собрать картинку.');return;}
  const w=document.createElement('div');w.id='saveSheet';w.className='psheet ssave';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label',title);
  w.innerHTML='<div class="psheet-bg"></div><div class="psheet-card"><button class="x" type="button" aria-label="Закрыть">×</button><b></b><img alt=""><p class="ssave-hint"></p><div class="ssave-row"><a class="btn primary" data-a="chrome" hidden>Открыть в Chrome и скачать</a><a class="btn primary" data-a="safari" hidden>Открыть в Safari и скачать</a><button type="button" class="btn primary" data-a="share" hidden>Сохранить или отправить</button><button type="button" class="btn secondary" data-a="full">На весь экран для скриншота</button><button type="button" class="btn secondary" data-a="copy" hidden>Скопировать ссылку для браузера</button><a class="btn secondary" data-a="dl">Скачать файл</a></div></div>';
  w.querySelector('b').textContent=title;const img=w.querySelector('img');img.src=url;img.alt=title;
  const act=/-story\.png$/.test(name)?'story':/-post\.png$/.test(name)?'post':'prep';
  if(DROID_IAB){const ch=w.querySelector('[data-a=chrome]');ch.hidden=false;ch.href=chromeUrl(act,'');ch.addEventListener('click',()=>{try{ym&&ym(115237480,'reachGoal','iab_chrome');}catch(e){}});w.querySelector('[data-a=dl]').textContent='Всё равно скачать';w.classList.add('iab');}
  if(IOS_IAB){const sf=w.querySelector('[data-a=safari]');sf.hidden=false;sf.href='x-safari-'+webUrl(act,'');sf.addEventListener('click',()=>{try{ym&&ym(115237480,'reachGoal','iab_safari');}catch(e){}});w.querySelector('[data-a=dl]').textContent='Всё равно скачать';w.classList.add('iab');}
  let xp='';if(INAPP){xferData().then(p=>{xp=p;const ch=w.querySelector('[data-a=chrome]'),sf=w.querySelector('[data-a=safari]');if(DROID_IAB)ch.href=chromeUrl(act,p);if(IOS_IAB)sf.href='x-safari-'+webUrl(act,p);});
    const cp=w.querySelector('[data-a=copy]');cp.hidden=false;cp.onclick=()=>{copyText(webUrl(act,xp)).then(()=>{hint.textContent='Ссылка скопирована. Откройте Chrome или Safari и вставьте её в адресную строку: талон откроется со всеми данными и сразу сохранится.';hint.classList.add('on');}).catch(()=>{hint.textContent='Не получилось скопировать. Нажмите «На весь экран» и сделайте скриншот.';hint.classList.add('on');});try{ym&&ym(115237480,'reachGoal','iab_copy');}catch(e){}};}
  w.querySelector('[data-a=full]').onclick=()=>fullView(url,title);
  const hint=w.querySelector('.ssave-hint');hint.textContent=DROID_IAB?'Это приложение не даёт скачивать картинки. Нажмите «Открыть в Chrome»: талон откроется там со всеми данными и сразу сохранится. Не открывается? Нажмите «На весь экран» и сделайте скриншот.':IOS_IAB?'Зажмите картинку пальцем и выберите «Сохранить в Фото». Не получается? Нажмите «На весь экран» и сделайте скриншот или откройте талон в Safari.':INAPP?'Если файл не скачался, зажмите картинку пальцем и выберите «Сохранить». Или откройте сайт в обычном браузере: меню ⋯ → «Открыть в браузере».':'Если файл не скачался, зажмите картинку пальцем и выберите «Сохранить изображение».';
  const dl=w.querySelector('[data-a=dl]');dl.href=url;dl.download=name;
  const sh=w.querySelector('[data-a=share]');let file=null;
  const prevOv=document.documentElement.style.overflow;
  const close=()=>{w.remove();document.documentElement.style.overflow=prevOv;document.removeEventListener('keydown',esc);};
  const esc=e=>{if(e.key==='Escape')close();};
  w.querySelector('.x').onclick=close;w.querySelector('.psheet-bg').onclick=close;document.addEventListener('keydown',esc);
  sh.onclick=()=>{if(!file)return;navigator.share({files:[file],title:'Госрасстрел'}).then(close).catch(e=>{if(!e||e.name!=='AbortError'){sh.hidden=true;hint.classList.add('on');}});};
  dl.addEventListener('click',()=>{hint.classList.add('on');});
  c.toBlob(b=>{if(!b)return;try{const f=new File([b],name,{type:'image/png'});if(navigator.canShare&&navigator.share&&navigator.canShare({files:[f]})){file=f;sh.hidden=false;}}catch(e){}},'image/png');
  document.documentElement.style.overflow='hidden';document.body.append(w);w.querySelector('.x').focus({preventScroll:true});
}
async function ticketCanvas(format){await fonts();const photo=await photoForTicket();return GR.renderTicket(make,current(),photo,format);}
async function download(format){const c=await ticketCanvas(format);saveImage(c,fileName(format),format==='story'?'Талон для сторис':'Талон для поста',format==='story'?'Талон для сторис сохранён':'Талон для поста сохранён');}
async function share(){
  try{const blob=await ticketBlob('story');const file=new File([blob],fileName('story'),{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],text:shareText()+' '+myUrl()});return;}
    if(navigator.share){await navigator.share({title:'Госрасстрел',text:shareText(),url:myUrl()});return;}
  }catch(e){if(e&&e.name==='AbortError')return;}
  await download('story');copy();
}
async function copy(){const t=shareText()+' '+myUrl();try{await navigator.clipboard.writeText(t);toast('Ссылка и текст скопированы');}catch(e){toast(myUrl());}}
function cancel(){if(!confirm('Отменить запись? Номер талона пропадёт.'))return;S.pass=null;passPhoto=null;save();showResult();render();toast('Запись отменена. Очередь вздохнула с облегчением.');}


/* ---------- живой счётчик талонов ---------- */
let liveShown=null;
function liveSet(n){if(typeof n!=='number'||!isFinite(n))return;const box=$('liveBox');box.hidden=false;const el=$('liveCount');
  if(liveShown==null||n<=liveShown){liveShown=n;el.textContent=GR.spaced(n);return;}
  const from=liveShown,to=n,t0=performance.now();liveShown=n;
  const step=now=>{const k=Math.min(1,(now-t0)/900);el.textContent=GR.spaced(Math.round(from+(to-from)*k));if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);}
async function liveLoad(){try{const r=await fetch('/api/count',{cache:'no-store'});if(r.ok){const j=await r.json();liveSet(j.count);barsSet(j.reasons);visitsSet(j.total);}}catch(e){}}
/* ---------- заходы за всё время (настоящие, с сервера) ---------- */
const mskDay=()=>new Date(Date.now()+3*3600e3).toISOString().slice(0,10);
let visShown=null;
function visitsSet(n){if(typeof n!=='number'||!isFinite(n)||n<=0)return;const el=$('todayCount');if(!el)return;
  if(visShown!=null&&n<=visShown)return; // итог за всё время только растёт
  try{localStorage.setItem('gr-visits-all',String(n));}catch(e){}
  if(visShown==null){visShown=n;el.textContent=GR.spaced(n);return;}
  const from=visShown,to=n,t0=performance.now();visShown=n;
  const step=now=>{const k=Math.min(1,(now-t0)/900);el.textContent=GR.spaced(Math.round(from+(to-from)*k));if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);}
function visitsInit(){
  try{const c=Number(localStorage.getItem('gr-visits-all'));if(c>0){visShown=c;$('todayCount').textContent=GR.spaced(c);}}catch(e){}
  if(window.GRVisit)GRVisit(j=>visitsSet(j.total));} // правило захода в visit.js, оно общее для всех страниц
/* Причины обращения: стартовые доли (как вес 20 талонов на процент) + реальные причины из выданных талонов */
var BAR_LI={};
function barsSet(real){const bars=$('bars');if(!bars||!real||typeof real!=='object')return;
  const v=GR.REASONS.map((r,i)=>({r,i,n:(SHARE[i]||0)*20+Math.max(0,Number(real['r'+i])||0)})).filter(x=>x.n>0);
  const tot=v.reduce((a,x)=>a+x.n,0)||1;v.sort((a,b)=>b.n-a.n);const top=v[0].n;
  v.forEach(x=>{let li=BAR_LI[x.i];if(!li){li=document.createElement('li');li.innerHTML='<span></span><b></b><i></i>';li.children[0].textContent=x.r;BAR_LI[x.i]=li;}
    const p=x.n/tot*100;li.children[1].textContent=(p<1?'<1':Math.round(p))+'%';li.children[2].style.setProperty('--w',(x.n/top*100)+'%');bars.append(li);});}
async function liveBump(code){try{if(/gosrasstrel-test/.test(location.hostname))return;if(localStorage.getItem('gr-counted')===code)return;const r=await fetch('/api/count',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({reason:S.reason})});if(r.ok){localStorage.setItem('gr-counted',code);const j=await r.json();liveSet(j.count);barsSet(j.reasons);}}catch(e){}}
function liveInit(){visitsInit();liveLoad();setInterval(()=>{if(!document.hidden)liveLoad();},15000);}
/* ---------- форма ---------- */
function bindForm(){
  $('form').addEventListener('submit',book);
  $('nameInput').addEventListener('input',e=>{S.name=e.target.value.slice(0,28);render();});
  $('reasonInput').addEventListener('change',e=>{S.reason=Number(e.target.value)||0;render();});
  $('dayInput').addEventListener('change',e=>{S.day=Number(e.target.value)||0;render();});
  $('timeInput').addEventListener('change',e=>{S.time=e.target.value;render();});if($('familyCheck')){$('familyCheck').addEventListener('change',e=>{$('familyRow').hidden=!e.target.checked;S.family=e.target.checked?Number($('familyCount').value)||3:0;render();});$('familyCount').addEventListener('change',e=>{if($('familyCheck').checked){S.family=Number(e.target.value)||3;render();}});}
  $('dlStory').onclick=()=>download('story');$('dlPost').onclick=()=>download('post');$('shareBtn').onclick=share;$('copyLink').onclick=copy;
  $('editBtn').onclick=()=>{$('form').scrollIntoView({block:'start'});};
  $('cancelBtn').onclick=cancel;
  const goTicket=()=>{(S.pass?$('previewCard'):$('zapis')).scrollIntoView({block:'start'});if(!S.pass)toast('Вы пока не записаны. Займите очередь.');};
  $('myTicketBtn').onclick=goTicket;$('statusBtn').onclick=goTicket;
  document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{const v=$(b.dataset.copy).textContent.trim();try{await navigator.clipboard.writeText(v);toast('Адрес скопирован: '+b.dataset.net);}catch(e){const r=document.createRange();r.selectNodeContents($(b.dataset.copy));const sel=getSelection();sel.removeAllRanges();sel.addRange(r);toast('Выделил адрес, скопируйте его');}});
}
function restore(){
  S.pass=load();if(!S.pass)return;S.pass.draft=false;/* 23.12: классический стал первым, у кого стоял прежний первый (Голограмма) по умолчанию, переводим один раз */try{if(!localStorage.getItem('gr-cl1')){localStorage.setItem('gr-cl1','1');if(S.pass.goldv===5){S.pass.goldv=9;save();}}}catch(e){}if(S.pass.v!==3){Object.assign(S.pass,GR.personal(S.pass.code),{v:3});save();}
  S.hero=GR.HEROES[S.pass.hero]?S.pass.hero:0;S.name=S.pass.name||'';S.reason=Math.max(0,GR.REASONS.indexOf(S.pass.reason));S.day=Math.max(0,MONTH.indexOf(S.pass.date));S.time=S.pass.time||'00:01';
  $('nameInput').value=S.name;$('reasonInput').value=S.reason;$('dayInput').value=S.day;$('timeInput').value=S.time;S.family=S.pass.family>1?S.pass.family:0;if($('familyCheck')){$('familyCheck').checked=S.family>1;$('familyRow').hidden=!(S.family>1);if(S.family>1)$('familyCount').value=String(S.family);}
  photoFromPass().then(im=>{passPhoto=im;render();});
}
function stickyCta(){const btn=$('stickyCta');const seen=new Map();const io=new IntersectionObserver(es=>{es.forEach(e=>seen.set(e.target,e.isIntersecting));const vis=[...seen.values()].some(Boolean);btn.classList.toggle('show',!vis&&innerWidth<=640&&!S.pass);},{threshold:0});io.observe(document.querySelector('.hero .cta'));io.observe($('zapis'));io.observe($('fine'));}

function init(){
  drawLogo('logo');drawLogo('logo2');buildReasons();restore();buildHeroes();photoDrag();bindForm();boardInit();showResult();liveInit();
  if(window.IntersectionObserver)stickyCta();
  fonts().then(()=>{drawLogo('logo');drawLogo('logo2');render();});
  render();
}
window.GRApp={S,book,download,saveImage,share,setHero,render,current,removePhoto,openImage,save,toast,myUrl,shareText,showResult};
init();
/* пришли из встроенного браузера по кнопке «Открыть в Chrome»: сразу открываем сохранение */
(function(){const m=/[?&]grdl=(story|post|prep)/.exec(location.search);if(!m)return;try{const u=new URL(location.href);u.searchParams.delete('grdl');history.replaceState(null,'',u.pathname+u.search+u.hash);}catch(e){}
  setTimeout(()=>{if(m[1]!=='prep'&&S.pass){const z=$('zapis')||$('result');if(z)z.scrollIntoView({block:'start'});download(m[1]);}else{const pr=$('podgotovka');if(pr)pr.scrollIntoView({block:'start'});toast('Нажмите «Скачать» ещё раз: здесь картинка сохранится.');}},700);})();
/* 23.12 по слову автора: LinguaLex не продлевается, блок убран */
/* 23.12 по слову автора: LinguaLex убран; узкий баннер relocant.es перед «Подготовкой к 1 января» (на основном с 23.12 по слову автора) */
(function(){const sec=document.getElementById('podgotovka');if(!sec)return;
  const a=document.createElement('aside');a.className='wrap reloc';a.setAttribute('aria-label','Реклама');
  a.innerHTML='<a class="reloc-in" href="https://relocant.es/dmitriy?utm_source=threads&amp;utm_medium=cpc&amp;utm_campaign=rasstrel" target="_blank" rel="sponsored noopener" id="relocLink">'+
    '<span class="reloc-tag">Реклама</span>'+
    '<span class="reloc-flag"><img src="flags/es.svg" alt="" width="60" height="40"></span>'+
    '<span class="reloc-txt"><small>Запасной выход из очереди</small><b>После расстрела можно поехать жить в Испанию</b>'+
    '<span class="reloc-sub"><em>relocant.es</em>: ВНЖ Испании для удалёнщиков под ключ, с юристами. Первая консультация бесплатно.</span></span>'+
    '<span class="reloc-btn"><span>Консультация</span> <i aria-hidden="true">→</i></span></a>';
  sec.before(a);
  document.getElementById('relocLink').addEventListener('click',()=>{try{if(window.ym)ym(115237480,'reachGoal','promo_relocant')}catch(e){}});})();
(function(){const AMZ_ON=false; /* 26.12 ~20:05 МСК по слову автора «Амнезию тоже с рекламы убираем»: баннер Amnezia снят */
  if(!AMZ_ON)return;const step=document.getElementById('prepStep');if(!step)return;
  /* 23.12 баннер от Amnezia (вариант 11 «Мера пресечения»), ссылки ровно как прислал рекламодатель */
  const G='https://storage.googleapis.com/amnezia/pay?m-path=%2Fredeem%2Fgift&amp;coupon=NEWYEARGIFT7&amp;utm_source=rasstrel&amp;utm_campaign=amnezia_rasstrel_new-year_gift';
  const D='https://storage.googleapis.com/amnezia/amnezia.org?m-path=%2Fnew-year&amp;utm_source=rasstrel&amp;utm_campaign=amnezia_rasstrel_new-year';
  const a=document.createElement('aside');a.className='amz27';a.setAttribute('aria-label','Реклама Amnezia VPN');a.dataset.variant='11';
  a.innerHTML='<div class="amz27-box">'+
   '<a class="amz27-artlink" href="'+D+'" rel="sponsored noopener" target="_blank" data-g="promo_amnezia_logo"><img class="amz27-art" width="60" height="60" src="partners/amnezia-art.svg" alt="Amnezia VPN"></a>'+
   '<div class="amz27-top"><span class="amz27-over">Мера пресечения</span><span class="amz27-ad">Реклама</span></div>'+
   '<div class="amz27-title"><span class="amz27-line">Вам дали семь суток.</span><span class="amz27-line">Можете провести их в интернете.</span></div>'+
   '<div class="amz27-desc">Новый год с <span class="amz27-brand">Amnezia VPN</span>: скидки и подарочные подписки на 60+ локаций, 7 устройств и специальные серверы с Premium</div>'+
   '<div class="amz27-ctas">'+
    '<a class="amz27-btn" href="'+G+'" rel="sponsored noopener" target="_blank" data-g="promo_amnezia_gift">7 дней бесплатно<span aria-hidden="true" class="amz27-arrow">→</span></a>'+
    '<a class="amz27-btn amz27-more" href="'+D+'" rel="sponsored noopener" target="_blank" data-g="promo_amnezia_sale">Все скидки</a>'+
   '</div></div>';
  /* 23.12 ~19:30 МСК по слову автора: Amnezia поставлен под заголовок (место Самовара), Самовар опущен после задания дня; оба до 1 января */
  const lead=document.querySelector('.hero .lead');if(lead)lead.after(a);else step.after(a);
  a.querySelectorAll('a[data-g]').forEach(l=>{const go=()=>{try{if(window.ym)ym(115237480,'reachGoal',l.dataset.g)}catch(e){}};l.addEventListener('click',go);l.addEventListener('auxclick',e=>{if(e.button===1)go();});});
  /* показ баннера: один раз за визит, когда видно хотя бы половину (цель amz_view для расчёта CTR) */
  try{const io=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){io.disconnect();try{if(window.ym)ym(115237480,'reachGoal','amz_view')}catch(e){}}},{threshold:.5});io.observe(a);}catch(e){}})();
/* ---------- 26.12 «Госдонос»: на месте снятого баннера Amnezia, по слову автора. Только показывает сатирический текст, ничего не отправляет и не сохраняет ---------- */
(function(){const lead=document.querySelector('.hero .lead');if(!lead)return;
  const en=()=>document.documentElement.lang==='en'||(window.GRI&&GRI.lang==='en');
  const goal=g=>{try{if(window.ym)ym(115237480,'reachGoal',g)}catch(e){}};
  const T={ru:{btn:'Хочу отправить донос',sub:'Госдонос. Сообщите куда следует',kick:'ГОСДОНОС',lead:'Донос на этот сайт уже составлен. Осталось отправить.',sheet:'Донос составлен',hz:'Горизонтальная',vt:'Вертикальная',dl:'Скачать картинку',ctext:'Скопировать текст',stamp:'БДИТЕЛЬНО',stampSub:'ВХ. № 37-Д',foot:'Сатирический проект. Не госуслуга. Донос никуда не отправлен.',form:'Форма № 37-Д · Заявление о бдительности',to:'Кому: в компетентные органы (в любые, какие первыми прочитают)',from:'От: бдительного гражданина, фамилия по запросу',title:'ДОНОС',
    intro:'Довожу до вашего сведения, что в информационно-телекоммуникационной сети «Интернет» действует ресурс «Госрасстрел» (gosrasstrel-queue.web.app), который записывает граждан на расстрел в порядке живой очереди.',
    items:['Мне кажется, что граждане Российской Федерации не имеют права записываться на расстрел сами, без соответствующего распоряжения сверху. Однако запись здесь ведётся свободно, бесплатно и даже без паспорта, что уже само по себе подозрительно.',
     'Есть основания полагать, что ресурс ведут украинские спецслужбы. Основания: сайт работает быстро, без очередей и без визита в МФЦ. Наши так не умеют.',
     'Граждане добровольно оставляют на ресурсе частную информацию, в том числе сведения о том, что они являются фанатами Шамана. Украинские спецслужбы могут воспользоваться этой информацией в своих целях. В каких именно, пока не установлено, но звучит опасно.',
     'Также сообщаю, что сотрудник в окне № 2 постоянно на обеде.'],
    ask:'Прошу провести проверку, принять меры, а меня как сознательного гражданина записать на расстрел первым, вне очереди.',
    sign:'Дата: сегодня. Подпись: ____________ (бдительный)',note:'Это сатира. Донос остаётся у вас на экране: мы его не отправляем и не сохраняем.',copy:'Скопировать текст',share:'Поделиться',close:'Закрыть',copied:'Донос скопирован. Куда его нести, решайте сами.',fail:'Не получилось скопировать. Выделите текст вручную.'},
   en:{btn:'I want to file a denunciation',sub:'GosDonos. Report to the proper authorities',kick:'GOSDONOS',lead:'The denunciation of this site is already written. Just send it.',sheet:'Denunciation ready',hz:'Horizontal',vt:'Vertical',dl:'Download picture',ctext:'Copy text',stamp:'VIGILANT',stampSub:'REF. No. 37-D',foot:'Satirical project. Not a government service. Nothing was sent anywhere.',form:'Form No. 37-D · Statement of Vigilance',to:'To: the competent authorities (whichever read it first)',from:'From: a vigilant citizen, surname on request',title:'DENUNCIATION',
    intro:'I hereby bring to your attention that the information and telecommunications network “Internet” hosts a resource called “Gosrasstrel” (gosrasstrel-queue.web.app), which signs citizens up for execution in a live queue.',
    items:['It seems to me that citizens of the Russian Federation have no right to sign up for execution on their own, without the proper order from above. Yet sign-up here is open, free and does not even require a passport, which is suspicious in itself.',
     'There are grounds to believe the resource is run by Ukrainian special services. Grounds: the site works fast, with no queues and no visit to the service centre. Ours cannot do that.',
     'Citizens voluntarily leave private information on the resource, including the fact that they are fans of Shaman. Ukrainian special services may use this information for their own purposes. Which purposes has not yet been established, but it sounds dangerous.',
     'I also report that the clerk at window No. 2 is permanently on lunch.'],
    ask:'I request that you carry out a check, take measures, and sign me, a conscientious citizen, up for execution first, out of turn.',
    sign:'Date: today. Signature: ____________ (vigilant)',note:'This is satire. The denunciation stays on your screen: we don’t send it or save it.',copy:'Copy text',share:'Share',close:'Close',copied:'Denunciation copied. Where to take it is up to you.',fail:'Could not copy. Select the text by hand.'}};
  const L=()=>en()?T.en:T.ru;
  const plain=t=>[t.title,t.form,t.to,t.from,'',t.intro,...t.items.map((x,i)=>(i+1)+'. '+x),t.ask,'',t.sign,'',t.note,'gosrasstrel-queue.web.app'].join('\n');
  const wrap=(g,txt,w)=>{const out=[];txt.split('\n').forEach(par=>{let ln='';par.split(' ').forEach(wd=>{const tr=ln?ln+' '+wd:wd;if(ln&&g.measureText(tr).width>w){out.push(ln);ln=wd;}else ln=tr;});out.push(ln);});return out;};
  function doc(g,x,y,w,h,t,fsMax,draw){const F=GR.F,pad=Math.round(fsMax*1.3);
    const run=(fs,dr)=>{const lh=fs*1.42,iw=w-pad*2;let cy=y+pad;const L=(font,txt,ww,col,al,lhh,xx)=>{g.font=font;const ls=wrap(g,txt,ww);if(dr){g.fillStyle=col;g.textAlign=al;ls.forEach((l,i)=>g.fillText(l,al==='right'?x+w-pad:al==='center'?x+w/2:(xx||x+pad),cy+lhh*(i+.78)));g.textAlign='left';}cy+=ls.length*lhh;return ls.length;};
      L(F.mono(Math.round(fs*.7)),t.form.toUpperCase(),iw,'#8a6d2b','left',fs*.95);cy+=fs*.5;
      L(F.text(500,Math.round(fs*.82)),t.to,iw*.84,'#3c3c3c','right',fs*1.12);L(F.text(500,Math.round(fs*.82)),t.from,iw*.84,'#3c3c3c','right',fs*1.12);cy+=fs*.6;
      try{g.letterSpacing=Math.round(fs*.25)+'px';}catch(e){}L(F.display(Math.round(fs*1.5)),t.title,iw,GR.C.navy,'center',fs*1.7);try{g.letterSpacing='0px';}catch(e){}cy+=fs*.45;
      L(F.text(400,fs),t.intro,iw,'#1b1b1b','left',lh);cy+=fs*.35;
      t.items.forEach((it,i)=>{const ind=fs*1.5;if(dr){g.font=F.text(700,fs);g.fillStyle=GR.C.red;g.fillText((i+1)+'.',x+pad,cy+lh*.78);}L(F.text(400,fs),it,iw-ind,'#1b1b1b','left',lh,x+pad+ind);cy+=fs*.3;});
      cy+=fs*.1;L(F.text(600,fs),t.ask,iw,'#1b1b1b','left',lh);cy+=fs*.55;
      L(F.mono(Math.round(fs*.8)),t.sign,iw*.62,'#3c3c3c','left',fs*1.15);return cy+pad-y;};
    let fs=fsMax;while(fs>14&&run(fs,false)>h)fs--;
    if(draw){const hh=Math.min(h,run(fs,false));g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=30;g.shadowOffsetY=12;g.fillStyle='#fbf8f1';g.beginPath();g.roundRect(x,y,w,hh,22);g.fill();g.restore();
      g.fillStyle=GR.C.red;g.fillRect(x+pad,y+pad*.55,64,6);run(fs,true);return hh;}
    return run(fs,false);}
  function card(fmt,t){const hz=fmt==='h',W=hz?1920:1080,H=hz?1080:1920,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),F=GR.F;
    GR.drawBackdrop(g,W,H);g.textBaseline='alphabetic';
    const hx=hz?96:84,ht=hz?64:110;GR.drawEmblem(g,hx+40,ht+42,40,{color:'#ffffff',bg:'#0f2342',accent:'#e0444b'});
    g.fillStyle='#fff';g.font=F.display(34);g.fillText('ГОСРАССТРЕЛ',hx+96,ht+40);g.fillStyle='#9fb6da';g.font=F.text(600,18);g.fillText(en()?'Unified queue portal':'Единый портал очередей',hx+97,ht+68);
    let y=ht+130;g.font=F.text(800,26);const kw=g.measureText(t.kick).width+48;g.fillStyle=GR.C.red;g.beginPath();g.roundRect(hx,y,kw,52,26);g.fill();g.fillStyle='#fff';g.fillText(t.kick,hx+24,y+36);
    y+=hz?150:146;const tw=hz?660:900;let ts=hz?96:92;g.font=F.display(ts);let tl=wrap(g,t.btn,tw);while(tl.length>(hz?3:2)&&ts>56){ts-=4;g.font=F.display(ts);tl=wrap(g,t.btn,tw);}
    g.fillStyle='#fff';tl.forEach((l,i)=>g.fillText(l,hx-4,y+i*ts*1.04));y+=(tl.length-1)*ts*1.04+(hz?64:58);
    g.fillStyle='#ffd166';g.font=F.text(700,hz?34:34);const ll=wrap(g,t.lead,tw);ll.forEach((l,i)=>g.fillText(l,hx,y+i*44));y+=ll.length*44;
    if(hz){GR.drawStamp(g,hx+250,y+150,330,120,-.1,t.stamp,t.stampSub);
      doc(g,800,64,1040,H-128,t,27,true);
      g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.roundRect(hx,H-150,520,60,30);g.fill();g.fillStyle='#fff';g.font=F.text(700,30);g.fillText('gosrasstrel-queue.web.app',hx+32,H-110);
      g.fillStyle='#9fb6da';g.font=F.text(600,18);wrap(g,t.foot,620).forEach((l,i)=>g.fillText(l,hx,H-56+i*24));}
    else{const dy=y+40,dh=doc(g,56,dy,968,H-dy-200,t,31,true);GR.drawStamp(g,850,dy+dh-14,300,108,-.12,t.stamp,t.stampSub);
      g.textAlign='center';g.fillStyle='#fff';g.font=F.text(700,34);g.fillText('gosrasstrel-queue.web.app',540,H-104);g.fillStyle='#9fb6da';g.font=F.text(600,20);g.fillText(t.foot,540,H-60);g.textAlign='left';}
    return c;}
  window.GR_donosCard=(fmt,lng)=>card(fmt,lng==='en'?T.en:lng==='ru'?T.ru:L());
  const b=document.createElement('button');b.type='button';b.className='gdn-btn';b.id='gdnBtn';b.setAttribute('data-noi18n','');b.setAttribute('aria-haspopup','dialog');
  const paint=()=>{const t=L();b.innerHTML='<span class="gdn-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 9v6h3l5 4V5L7 9H4z" fill="currentColor"/><path d="M16 8.5c1.2 1 1.8 2.2 1.8 3.5s-.6 2.5-1.8 3.5M18.6 6c2 1.6 3 3.6 3 6s-1 4.4-3 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span><span class="gdn-tx"><b></b><small></small></span><span class="gdn-go" aria-hidden="true">→</span>';b.querySelector('b').textContent=t.btn;b.querySelector('small').textContent=t.sub;};
  paint();lead.after(b);
  try{new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});}catch(e){}
  b.onclick=async()=>{goal('gosdonos_open');const t=L();const old=document.getElementById('gdnSheet');if(old&&old._close)old._close();
    try{await fonts();}catch(e){}
    const cv={h:null,v:null},get=f=>cv[f]||(cv[f]=card(f,t));let fmt='h';
    const w=document.createElement('div');w.id='gdnSheet';w.className='psheet gdn';w.setAttribute('data-noi18n','');
    w.innerHTML='<div class="psheet-bg"></div><div class="gdn-card" role="dialog" aria-modal="true"><button class="x" type="button"></button><small class="gdn-k"></small><b class="gdn-t"></b><div class="gdn-seg" role="group"><button type="button" data-f="h" aria-pressed="true"></button><button type="button" data-f="v" aria-pressed="false"></button></div><div class="gdn-prev"><img alt=""></div><div class="gdn-row"><button type="button" class="btn primary" data-a="share" hidden></button><button type="button" class="btn secondary" data-a="dl"></button></div><button type="button" class="gdn-copy" data-a="copy"></button><p class="gdn-hint" aria-live="polite"></p><p class="gdn-note"></p></div>';
    const q=s=>w.querySelector(s),cardEl=q('.gdn-card');cardEl.setAttribute('aria-label',t.btn);q('.x').setAttribute('aria-label',t.close);q('.x').textContent='×';
    q('.gdn-k').textContent=t.kick;q('.gdn-t').textContent=t.sheet;q('[data-f=h]').textContent=t.hz;q('[data-f=v]').textContent=t.vt;q('.gdn-note').textContent=t.note;
    const img=q('.gdn-prev img'),sh=q('[data-a=share]'),dl=q('[data-a=dl]'),cp=q('[data-a=copy]'),hint=q('.gdn-hint');sh.textContent=t.share;dl.textContent=t.dl;cp.textContent=t.ctext;
    const files={};const name=f=>'gosrasstrel-donos-'+(f==='h'?'1920x1080':'1080x1920')+'.png';
    const prep=f=>{if(files[f]!==undefined)return;files[f]=null;get(f).toBlob(bl=>{if(!bl)return;try{const fl=new File([bl],name(f),{type:'image/png'});if(navigator.canShare&&navigator.share&&navigator.canShare({files:[fl]})){files[f]=fl;sh.hidden=false;}}catch(e){}},'image/png');};
    const show=f=>{fmt=f;w.querySelectorAll('.gdn-seg button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.f===f?'true':'false'));q('.gdn-prev').className='gdn-prev '+(f==='v'?'is-v':'is-h');try{img.src=get(f).toDataURL('image/png');}catch(e){}img.alt=t.title+' · '+(f==='h'?t.hz:t.vt);prep(f);};
    w.querySelectorAll('.gdn-seg button').forEach(x=>x.onclick=()=>{show(x.dataset.f);goal('gosdonos_fmt_'+x.dataset.f);});
    if(navigator.share)sh.hidden=false;else dl.className='btn primary';
    sh.onclick=async()=>{goal('gosdonos_share');const txt=(en()?'Filed a denunciation on Gosrasstrel. Your turn.':'Отправил донос в Госрасстрел. Ваша очередь.')+' https://gosrasstrel-queue.web.app/';
      try{if(files[fmt]){await navigator.share({files:[files[fmt]],text:txt});return;}if(navigator.share){await navigator.share({title:t.btn,text:txt});return;}}catch(e){if(e&&e.name==='AbortError')return;}
      hint.textContent=en()?'Sharing is not available here. Use “Download picture”.':'Здесь нельзя поделиться напрямую. Нажмите «Скачать картинку».';};
    dl.onclick=()=>{goal('gosdonos_dl_'+fmt);const c=get(fmt);if(window.GRApp&&GRApp.saveImage)GRApp.saveImage(c,name(fmt),t.btn,en()?'Picture saved':'Картинка сохранена');};
    cp.onclick=()=>{goal('gosdonos_copy');copyText(plain(t)).then(()=>{hint.textContent=t.copied;}).catch(()=>{hint.textContent=t.fail;});};
    const prevOv=document.documentElement.style.overflow;const close=()=>{w.remove();document.documentElement.style.overflow=prevOv;document.removeEventListener('keydown',esc);try{b.focus({preventScroll:true});}catch(e){}};w._close=close;
    const esc=e=>{if(e.key==='Escape')close();};q('.x').onclick=close;q('.psheet-bg').onclick=close;document.addEventListener('keydown',esc);
    show(window.innerWidth<700?'v':'h');
    document.documentElement.style.overflow='hidden';document.body.append(w);try{q('.x').focus({preventScroll:true});}catch(e){}};
})();
/* ---------- партнёр Wayment: расписание от автора (по МСК) ----------
   22.12 до 10:00 МСК — Wayment нет; 10:00–20:00 — баннер на своём месте, в талонах через одного с LinguaLex;
   с 20:00 — баннер и все талоны Wayment. На тесте можно смотреть фазы: ?wt=0930 / 1200 / 2100 (время 22.12 по МСК). */
(function(){
  const isTest=/gosrasstrel-test/.test(location.hostname);
  const T0=Date.UTC(2026,11,22,7,0), T1=Date.UTC(2026,11,22,17,0); // 10:00 и 20:00 МСК
  let fake=null;if(isTest){const m=/[?&]wt=(\d\d)(\d\d)/.exec(location.search);if(m)fake=Date.UTC(2026,11,22,+m[1]-3,+m[2]);}
  const phase=()=>{const t=fake!=null?fake:Date.now();if(t>=T1)return 2;if(t>=T0)return 1;return (isTest&&fake==null)?1:0;};
  const U='https://wayment.net?pid=YWR2_JIervI_LR'; // партнёрская ссылка от автора, как дал
  // 22.12 ~14:47 МСК по слову автора: LinguaLex с талонов убран, на всех талонах Wayment; блок LinguaLex на странице остаётся
  const WL=new Image();WL.onload=()=>{WL.ok=true;try{render();}catch(e){}};WL.src='partners/wayment-192.png'; // логотип от клиента (PNG, чтобы скачивание талона работало и в Safari)
  const W={name:'Wayment',site:'wayment.net',accent:'#ffffff',stripBg:'#0b0b0c',stripInk:'#ffffff',
    strip:'Окно № 2 на обеде, а подписки оплачиваются без очереди · Wayment',
    mark:(g,x,y,s)=>{if(WL.ok){g.drawImage(WL,x,y,s,s);return;}const r=s*.22;g.save();g.beginPath();g.moveTo(x+r,y);g.arcTo(x+s,y,x+s,y+s,r);g.arcTo(x+s,y+s,x,y+s,r);g.arcTo(x,y+s,x,y,r);g.arcTo(x,y,x+s,y,r);g.closePath();
      g.fillStyle='#ffffff';g.fill();g.fillStyle='#0b0b0c';g.textAlign='center';g.textBaseline='middle';g.font='900 '+Math.round(s*.62)+'px GRInter, Inter, Arial, sans-serif';g.fillText('W',x+s/2,y+s/2+2);g.restore();g.textAlign='right';g.textBaseline='alphabetic';}};
  // «через одного»: каждому посетителю один раз выпадает своя сторона, у одного и того же человека талон не мигает
  let side=0;try{side=+localStorage.getItem('gr-tslot');if(side!==0&&side!==1){side=Math.random()<.5?0:1;localStorage.setItem('gr-tslot',String(side));}}catch(e){side=Math.random()<.5?0:1;}
  if(isTest){const m=/[?&]wside=([01])/.exec(location.search);if(m)side=+m[1];}
  /* 23.12 по слову автора: на пропусках на воскрешение партнёр Amnezia VPN (знак из их баннера), на расстрел остаётся Wayment */
  const AL=new Image();AL.onload=()=>{AL.ok=true;try{render();}catch(e){}};AL.src='partners/amnezia-art-256.png'; // PNG, чтобы скачивание работало в Safari
  const AMZ={name:'Amnezia VPN',site:'amnezia.org',accent:'#5eead4',stripBg:'#0c1a1f',stripInk:'#e6fffa',
    strip:'Воскреснуть инкогнито · Amnezia VPN',
    mark:(g,x,y,s)=>{if(AL.ok){const k=s*.18;g.drawImage(AL,x-k,y-k,s+2*k,s+2*k);}}};
  /* 24.12 ~23:40 МСК по слову автора: Amnezia с пропусков на воскрешение убран, баннер под шапкой остаётся */
  window.GR_PARTNER_FOR=function(t){if(t&&t.gold&&t.res)return null;const f=phase();return f>=1?W:null;};void AMZ;
  try{Object.defineProperty(window,'GR_PARTNER',{configurable:true,get(){const f=phase();return f>=1?W:null;},set(v){}});}catch(e){}
  function banner(){
    if(document.getElementById('wpromoLink'))return;const st=document.querySelector('.stats');if(!st)return;
    const a=document.createElement('aside');a.className='wpromo wrap';a.setAttribute('aria-label','Реклама');
    a.innerHTML='<a class="wpromo-in" href="'+U.replace(/&/g,'&amp;')+'" target="_blank" rel="sponsored noopener" id="wpromoLink">'+
      '<span class="wpromo-tag">Реклама</span>'+
      '<span class="wpromo-mark" aria-hidden="true"><img src="partners/wayment-192.svg" alt="" width="56" height="56"></span>'+
      '<span class="wpromo-txt"><small>Окно № 0 · обслуживание без очереди</small>'+
      '<b>Окно № 2 на обеде до марта. Netflix и ChatGPT столько ждать не будут</b>'+
      '<span class="wpromo-sub"><em>Wayment</em>: виртуальная зарубежная карта за 2 минуты для подписок, нейросетей и путешествий. Пополнение по СБП, бонус $10 при оформлении.</span>'+
      '<span class="wpromo-code">Промокод <b>RASSTREL</b> · скидка 500 ₽ на открытие карты</span></span>'+
      '<span class="wpromo-btn">Выпустить карту <i aria-hidden="true">→</i></span></a>';
    st.before(a);
    const goal=()=>{try{if(window.ym)ym(115237480,'reachGoal','promo_wayment')}catch(e){}};
    const ln=document.getElementById('wpromoLink');ln.addEventListener('click',goal);ln.addEventListener('auxclick',e=>{if(e.button===1)goal();});
  }
  let last=-1;function tick(){const f=phase();if(f===last)return;last=f;if(f>=1)banner();try{render();}catch(e){}}
  tick();setInterval(tick,30000);
})();
})();

/* 25.12: если шапка не помещается (крупный шрифт телефона), ужимаем её по шагам */
(function(){const nav=document.querySelector('.top .nav');if(!nav)return;const S=['fs1','fs2','fs3','fs4','fs5'];
  function over(){if(nav.scrollWidth>nav.clientWidth+1)return true;const r=nav.getBoundingClientRect().right;for(const c of nav.children){if(c.offsetParent===null)continue;if(c.getBoundingClientRect().right>r+1||c.scrollWidth>c.clientWidth+1)return true;}return false;}
  function fit(){nav.classList.remove(...S);for(let i=0;i<S.length&&over();i++)nav.classList.add(S[i]);}
  let t=0;const later=()=>{clearTimeout(t);t=setTimeout(fit,120);};
  fit();addEventListener('resize',later);addEventListener('load',fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
  setTimeout(fit,1500);setTimeout(fit,4000);try{const ro=new ResizeObserver(later);for(const c of nav.children)ro.observe(c);}catch(e){}try{new MutationObserver(later).observe(nav,{subtree:true,childList:true,characterData:true});}catch(e){}
})();

/* 26.12 по слову автора: реклама психолога Татьяны Фокиной (из 23.12) после «Битвы городов», перед «Причинами обращения».
   Пока только на тестовом сайте: автор смотрит и отправляет психологу. На основной — только по его слову (PSY_MAIN=true). */
(function(){const PSY_MAIN=true;
  if(!PSY_MAIN&&!/gosrasstrel-test/.test(location.hostname)&&!/[?&]psy=[0-3]/.test(location.search))return;
  window.GR_PSY_ON=true; // prep.js рисует строку партнёра на «Протоколе подготовки»
  const a=document.createElement('aside');a.className='psy wrap';a.setAttribute('aria-label','Реклама');const pv=new URLSearchParams(location.search).get('psy');if(/^[123]$/.test(pv||''))a.classList.add('v'+pv);else a.classList.add('v1','hot');
  a.innerHTML='<a class="psy-in" href="https://www.threads.com/@fraufo.psy" target="_blank" rel="sponsored noopener" id="psyLink">'+
    '<span class="psy-tag">Реклама</span>'+
    '<span class="psy-ico" aria-hidden="true"><svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 23v-5a6 6 0 0 1 6-6h14a6 6 0 0 1 6 6v5"/><path d="M7 25a4 4 0 0 1 8 0v3h18v-3a4 4 0 0 1 8 0v8a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3z"/><path d="M12 36v3M36 36v3"/></svg></span>'+
    '<span class="psy-txt"><small>Приём психолога</small><b>Воскресли. А семейный чат всё тот же.</b>'+
    '<span class="psy-list"><span>Выбрали страну для воскрешения, а мама уже выбрала за вас.</span><span>Муж воскрес, а разговор опять на потом.</span><span>Бабушка требует, чтобы после воскрешения все были у неё к обеду.</span></span>'+
    '<span class="psy-warn"><i aria-hidden="true">!</i><span>Если после госрасстрела и воскрешения вы снова спорите, к чьей маме ехать на праздники, можно записаться ко мне вдвоём.</span></span>'+
    '<span class="psy-sub"><em>Татьяна Фокина</em><span>, семейный и перинатальный психолог. Работаю со взрослыми, парами и семьями.</span></span></span>'+
    '<span class="psy-btn"><span>Записаться на приём</span> <i aria-hidden="true">→</i></span></a>';
  const place=()=>{const g=document.getElementById('goroda'),two=document.querySelector('section.two');
    if(g){if(g.nextElementSibling!==a)g.after(a);}else if(two){if(two.previousElementSibling!==a)two.before(a);}};
  place();document.addEventListener('DOMContentLoaded',place);window.addEventListener('load',place);setTimeout(place,1500);
  a.querySelector('#psyLink').addEventListener('click',()=>{try{if(window.ym)ym(115237480,'reachGoal','promo_psy')}catch(e){}});})();
