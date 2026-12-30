/* Госрасстрел — рисование талона, героев и герба. Работает в браузере и в Node (scripts/render.cjs). */
(function (root) {
'use strict';
// Старые Safari (iOS 15 и ниже) не знают roundRect: рисуем его сами.
if(root.CanvasRenderingContext2D&&!root.CanvasRenderingContext2D.prototype.roundRect){
  root.CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.max(0,Math.min(typeof r==='number'?r:(r&&r[0])||0,Math.abs(w)/2,Math.abs(h)/2));this.moveTo(x+r,y);this.lineTo(x+w-r,y);this.quadraticCurveTo(x+w,y,x+w,y+r);this.lineTo(x+w,y+h-r);this.quadraticCurveTo(x+w,y+h,x+w-r,y+h);this.lineTo(x+r,y+h);this.quadraticCurveTo(x,y+h,x,y+h-r);this.lineTo(x,y+r);this.quadraticCurveTo(x,y,x+r,y);this.closePath();return this;};
}
const QR='11111110011100100011001111111|10000010110101000111101000001|10111010010010010000001011101|10111010011011001011101011101|10111010110001001001001011101|10000010011100111111101000001|11111110101010101010101111111|00000000110110011100100000000|11101111010000110111001101010|10110100100111000110001001111|11111011000110010010101111001|01000101110000001110101001010|00011010101101110100110011011|10111000000101111001110110011|10101110010000101010100101111|10101100111111101111000011101|01111011001101000011111000101|10010001001110101101111110110|10100111011010111111011000101|01100100001110011010001001101|10101010101111100010111111100|00000000111111000101100010011|11111110010000111011101010100|10000010101110001111100011000|10111010101110101000111111101|10111010000101011001100001000|10111010011011001101011111100|10000010011010100110000010101|11111110101101110001100101101';
/* 25.12: в волшебном режиме QR ведёт сразу на волшебную версию */
const QRMG='11111110010000001011101111111|10000010010100011000101000001|10111010101110111000101011101|10111010101111100100101011101|10111010110110001001101011101|10000010101101111000101000001|11111110101010101010101111111|00000000101010101000000000000|10111110011111101100101111100|00000101110011000011111110001|00010011010010011000110000000|01101100101100101000100011010|11001010110111100111000101100|01111101110000000111001110001|00011010010011010100010101100|01111100011100110010101010010|11001111001101011101000101100|10011101011101101001101110101|10001010001010110100110100100|10010000110000110000101100010|10110010011001011100111110111|00000000111010101010100011111|11111110000010011001101011100|10000010100000110001100010011|10111010110000010100111110111|10111010111100001010100001111|10111010110011110110001111110|10000010010111101011100101010|11111110101101100111010110100';

const C={navy:'#12284a',ink:'#1d2b3f',gray:'#6b7686',line:'#d9dde3',paper:'#fbfaf6',red:'#c9252c',gold:'#c79a3a',soft:'#eef1f5'};
const F={
  text:(w,s)=>w+' '+s+'px GRInter, Inter, "Segoe UI", Roboto, Arial, sans-serif',
  display:(s)=>'900 '+s+'px GRDisplay, "Inter Display", Inter, "Segoe UI", Arial, sans-serif',
  mono:(s)=>'700 '+s+'px GRMono, "DejaVu Sans Mono", Menlo, Consolas, monospace'
};

const HEROES=[
 {id:'babushka',name:'Бабушка с авоськой',badge:'Я ЗА ВАМИ',joke:'Заняла очередь себе, внукам и соседке по площадке.',bg:'#f6d5dc',skin:'#f1c3a4',body:'#9c2f55',hat:'scarf',hatC:'#c23b6a',acc:'bag',mouth:'smile',glasses:true},
 {id:'otpusk',name:'Вернулся из отпуска',badge:'ПЕРИОД ОХЛАЖДЕНИЯ',joke:'Сим-карта отдыхает 24 часа. Он уже в очереди.',bg:'#cdeef0',skin:'#d99a72',body:'#f08a3c',hat:'panama',hatC:'#f4e4b8',acc:'suitcase',mouth:'smile',shades:true},
 {id:'whitelist',name:'Житель белого списка',badge:'НЕТ СЕТИ',joke:'Открываются три сайта. Этот, к счастью, четвёртый.',bg:'#dfe6f5',skin:'#f0c09c',body:'#3e5f9e',hat:'cap',hatC:'#24365c',acc:'phone',mouth:'flat'},
 {id:'ipoteka',name:'Ипотечник со стажем',badge:'ЕЩЁ 29 ЛЕТ',joke:'Ипотека не двигается. Очередь хотя бы двигается.',bg:'#e8e1f6',skin:'#e7b38f',body:'#4b4f63',hat:'none',hair:'#3a2a22',acc:'house',mouth:'flat',glasses:true,tie:true},
 {id:'mfc-cat',name:'Кот из МФЦ',badge:'ОКНО № 2',joke:'Я только спросить. Четвёртый час.',bg:'#f3e3c8',skin:'#8f8f9c',body:'#5d5f86',hat:'cat',hatC:'#8f8f9c',acc:'folder',mouth:'cat'},
 {id:'teacher67',name:'Учительница после «67»',badge:'СИКС-СЕВЕН',joke:'Услышала «сикс-севен» 67 раз за урок. Записалась сама.',bg:'#d9efd9',skin:'#f2c6a6',body:'#2f7b5a',hat:'bun',hair:'#7a4a2d',acc:'sign67',mouth:'o',glasses:true,meme:'«Сикс-севен», то есть 67, одна из главных фраз 2026 года. В опросе Rambler&Co о мемах года она разделила второе место. Учителя слышат её чаще всех.'},
 {id:'drill',name:'Сосед с перфоратором',badge:'СБ, 07:01',joke:'Пока стоял в очереди, закончил ремонт. Начал новый.',bg:'#fde7b8',skin:'#e2a57d',body:'#3b6ea8',hat:'helmet',hatC:'#f4b41a',acc:'drill',mouth:'smile',mustache:true},
 {id:'chat',name:'Тётя из домового чата',badge:'ДОБРОЕ УТРО',joke:'Переслала талон во все чаты дома. Дважды.',bg:'#f9dcc7',skin:'#f2c2a0',body:'#b4477d',hat:'curls',hair:'#c9632c',acc:'phoneChat',mouth:'smile'},
 {id:'gta',name:'Дождался GTA 6',badge:'ЖДАЛ 13 ЛЕТ',joke:'Ждать умеет. Это его сильная сторона.',bg:'#e3dcf8',skin:'#c98b63',body:'#25283a',hat:'headphones',hatC:'#7b5cff',hair:'#1f1a17',acc:'gamepad',mouth:'smile'},
 {id:'moroz',name:'Дедлайн Мороз',badge:'31 ДЕКАБРЯ',joke:'Отчёт сдал, подарки не успел. Решил не мучиться.',bg:'#dbe9fb',skin:'#f3c7ad',body:'#c8323b',hat:'santa',hatC:'#c8323b',acc:'laptop',mouth:'beard'},
 {id:'pvz',name:'Сотрудник ПВЗ',badge:'ВЫДАЧА ДО 21:00',joke:'Выдал 600 заказов. Себе выдал талон.',bg:'#f2e2f7',skin:'#e9b48f',body:'#7c3aa8',hat:'cap',hatC:'#7c3aa8',acc:'box',mouth:'flat'},
 {id:'vpn',name:'Искал, где очередь',badge:'ШТРАФ ЗА ПОИСК',joke:'Погуглил, где записаться. Нашёл штраф.',bg:'#dfeee9',skin:'#efbf9b',body:'#1f6f78',hat:'hood',hatC:'#24434b',acc:'laptopLock',mouth:'o'},
 {id:'shamanfan',name:'Фанат Шамана',badge:'БАЙКАЛ НА ВКУС',joke:'Лизнул лёд на Байкале, как кумир. Теперь в очереди к лору.',bg:'#dcecfa',skin:'#efc19d',body:'#1d2433',hat:'none',hair:'#6b4a2f',acc:'phone',mouth:'o',shades:true},
 {id:'liga',name:'Подписчик Мизулиной',badge:'ЖАЛОБА ОТПРАВЛЕНА',joke:'Пожаловался на очередь. Очередь внесли в реестр, его тоже.',bg:'#f3e0e6',skin:'#f1c4a5',body:'#6b2c4a',hat:'none',hair:'#2b1d18',acc:'laptopLock',mouth:'flat',glasses:true},
 {id:'kvartira',name:'Покупатель квартиры',badge:'ЭФФЕКТ ДОЛИНОЙ',joke:'Боится «эффекта Долиной», поэтому купил только талон. Его точно не отсудят.',bg:'#efe6d6',skin:'#e8b892',body:'#2d4a6b',hat:'none',hair:'#4a3326',acc:'house',mouth:'o',tie:true},
 {id:'liniya',name:'Звонил на прямую линию',badge:'ВОПРОС № 2 000 001',joke:'Четыре часа ждал, когда зачитают его вопрос. К этой очереди уже разогрет.',bg:'#e2e8f4',skin:'#eebe9a',body:'#3a3f55',hat:'none',hair:'#5a5a5a',acc:'phone',mouth:'smile',glasses:true,tie:true},
 {id:'penguin',name:'Пингвин-нигилист',badge:'УШЁЛ В ГОРЫ',joke:'Ушёл от стаи в горы. Вернулся: очередь та же.',bg:'#e6eef5',skin:'#f4d6b8',body:'#20232c',hat:'cap',hatC:'#20232c',acc:'suitcase',mouth:'flat',meme:'Один из главных мемов января 2026 года: кадр из документального фильма Вернера Херцога, где пингвин отходит от колонии и в одиночку идёт к горам. В сети его прозвали пингвином-нигилистом.'},
 {id:'backrooms',name:'Застрял в бэкрумс',badge:'УРОВЕНЬ 0',joke:'Искал окно № 2. Нашёл бесконечный жёлтый коридор и гул ламп.',bg:'#f5ecb8',skin:'#e7b694',body:'#8a7a2e',hat:'hood',hatC:'#5c5320',acc:'folder',mouth:'o',meme:'Бэкрумс: мем про бесконечные пустые жёлтые коридоры. В 2026 году у нас к нему добавилась мрачная эстетика пустых постсоветских помещений. Окно № 2, по слухам, где-то там.'},
 {id:'sobachka',name:'Хозяин собачки',badge:'ВОТ ТАКИЕ ДЕЛА',joke:'Рассказал собачке, сколько стоять. Собачка тоже записалась.',bg:'#f7e3cf',skin:'#efc09e',body:'#a8562b',hat:'scarf',hatC:'#d27a3e',acc:'bag',mouth:'smile'},
 {id:'aerogril',name:'Танцует у аэрогриля',badge:'КРЫЛЫШКИ ГОТОВЫ',joke:'Пока ждал крылышки, выучил танец. Пока ждёт талон, выучил второй.',bg:'#fbe0d4',skin:'#e5ab86',body:'#e0573a',hat:'headphones',hatC:'#2b2b2b',hair:'#2a1c14',acc:'gamepad',mouth:'smile',mustache:true,meme:'Танцы с аэрогрилем попали в опрос Rambler&Co о главных мемах 2026 года. Пока аэрогриль жарил, танцевала вся страна.'},
 {id:'koshki',name:'Женщина с кошками',badge:'+7 КОШЕК',joke:'Заняла очередь себе и семи кошкам. Кошки пришли раньше и заняли окно.',bg:'#efe3f8',skin:'#f0c4a6',body:'#6a4c93',hat:'curls',hair:'#b9a796',acc:'cats',mouth:'smile',glasses:true},
 {id:'kolobok',name:'Шёл на «Человека-паука»',badge:'ПОПАЛ НА КОЛОБКА',joke:'Купил билет на супергероя. В зале катился Колобок. Теперь стоит в очереди за возвратом.',bg:'#dfe8fb',skin:'#e9b896',body:'#2f5fb3',hat:'none',hair:'#3a2a1e',acc:'popcorn',mouth:'o',meme:'В июле 2026 года прокатчик попросил кинотеатры подвинуть сеансы «Человека-паука: Новый день» ради фильма «Последний богатырь. Колобок», который вышел 6 августа. Фанаты супергероя ответили волной низких оценок и скетчами, где люди идут на «Паука», а попадают на Колобка.'}
];

// группы для вкладок: индексы героев (старые номера не меняем, чтобы сохранённые талоны не сломались)
const HERO_GROUPS=[['Классика',[0,4,6,7,9,10,18,20]],['Жизнь 2026',[1,2,3,11,13,14,15]],['Мемы года',[5,8,12,16,17,19,21]]];
const REASONS=[
 'Отключили мобильный интернет',
 'Пришла квитанция за ЖКХ',
 'Посмотрел на ключевую ставку',
 'Сказали «сикс-севен» в маршрутке',
 'Мессенджер установился сам',
 'Верните 2016',
 'Можно. А зачем?',
 'Цены на икру к Новому году',
 'Я только спросить',
 'Какая-то бурмалда',
 'Лизнул лёд на Байкале',
 'Застрял в бэкрумс',
 'Вот такие дела, собачка',
 'Возьми телефон, детка'
];

function hash(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);}
function fill(g,col){g.fillStyle=col;g.fill();}
function circle(g,x,y,r,col){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=col;g.fill();}
function ell(g,x,y,rx,ry,col,rot=0){g.beginPath();g.ellipse(x,y,rx,ry,rot,0,Math.PI*2);g.fillStyle=col;g.fill();}
function poly(g,pts,col){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=col;g.fill();}
function shade(hex,k){const n=parseInt(hex.slice(1),16);const f=(v)=>Math.max(0,Math.min(255,Math.round(v*k)));return 'rgb('+f(n>>16)+','+f((n>>8)&255)+','+f(n&255)+')';}

function fitFont(g,text,maxW,size,make,min=10){let s=size;g.font=make(s);while(s>min&&g.measureText(text).width>maxW){s-=1;g.font=make(s);}return s;}
function wrap(g,text,maxW){const words=String((t=>root.GR_MTR?root.GR_MTR(t):t)(root.GRT?root.GRT(text):text)).split(/\s+/);const lines=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(g.measureText(t).width>maxW&&cur){lines.push(cur);cur=w;}else cur=t;}if(cur)lines.push(cur);return lines;}
/* 25.12: на волшебной странице место проведения волшебное: выбранное 24.12 из «Волшебного мира» или Большой зал */
function venueName(){if(!root.GR_MAGIC)return 'Красная площадь';const v=root.GR_MAGIC_VENUE&&root.GR_MAGIC_VENUE();return v||'Большой зал Хогвартса';}
function spaced(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u2009');}

/* ---------- Герб портала (оригинальный, не государственный) ---------- */
function drawEmblem(g,cx,cy,r,opt={}){
  const col=opt.color||C.navy,bg=opt.bg||'#ffffff',accent=opt.accent||C.red;
  g.save();
  circle(g,cx,cy,r,col);circle(g,cx,cy,r*.9,bg);circle(g,cx,cy,r*.84,col);circle(g,cx,cy,r*.62,bg);
  if(opt.ring!==false&&r>=34){
    const txt=root.GRT?root.GRT(' ЕДИНЫЙ ПОРТАЛ ОЧЕРЕДЕЙ ★ 2027 ★'):' ЕДИНЫЙ ПОРТАЛ ОЧЕРЕДЕЙ ★ 2027 ★';g.fillStyle=bg;g.font=F.text(700,Math.max(7,r*.135));g.textAlign='center';g.textBaseline='middle';
    const n=txt.length;for(let i=0;i<n;i++){const a=-Math.PI/2+i/n*Math.PI*2;g.save();g.translate(cx+Math.cos(a)*r*.73,cy+Math.sin(a)*r*.73);g.rotate(a+Math.PI/2);g.fillText(txt[i],0,0);g.restore();}
  }else{for(let i=0;i<12;i++){const a=i/12*Math.PI*2;circle(g,cx+Math.cos(a)*r*.73,cy+Math.sin(a)*r*.73,r*.045,bg);}}
  // арка окна выдачи
  const s=r*.62;g.fillStyle=col;g.beginPath();g.moveTo(cx-s*.62,cy+s*.06);g.lineTo(cx-s*.62,cy-s*.26);g.arc(cx,cy-s*.26,s*.62,Math.PI,0);g.lineTo(cx+s*.62,cy+s*.06);g.closePath();g.fill();
  g.fillStyle=bg;g.beginPath();g.moveTo(cx-s*.42,cy+s*.06);g.lineTo(cx-s*.42,cy-s*.26);g.arc(cx,cy-s*.26,s*.42,Math.PI,0);g.lineTo(cx+s*.42,cy+s*.06);g.closePath();g.fill();
  circle(g,cx,cy-s*.3,s*.13,accent);
  // очередь из пяти человечков
  for(let i=0;i<5;i++){const x=cx-s*.64+i*s*.32,h=s*(.86-Math.abs(i-2)*.05);circle(g,x,cy+s*.2,s*.085,col);rr(g,x-s*.1,cy+s*.3,s*.2,h*.36,s*.06);fill(g,col);}
  rr(g,cx-s*.8,cy+s*.66,s*1.6,s*.1,s*.05);fill(g,accent);
  g.restore();
}

/* ---------- Защитная сетка (гильош) ---------- */
function drawGuilloche(g,x,y,w,h,col,alpha=.12,seed=7){
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.strokeStyle=col;g.globalAlpha=alpha;g.lineWidth=1.2;
  const rows=Math.ceil(h/46)+2;
  for(let k=0;k<rows;k++){for(let j=0;j<2;j++){g.beginPath();for(let i=0;i<=w;i+=6){const yy=y+k*46+Math.sin(i/38+k*.7+j*Math.PI)*14+Math.sin(i/11+seed)*3;i?g.lineTo(x+i,yy):g.moveTo(x+i,yy);}g.stroke();}}
  g.restore();
}

/* ---------- Герои ---------- */
function drawHero(g,cx,cy,size,index,opt={}){
  const h=HEROES[index]||HEROES[0];const u=size/100;
  g.save();g.translate(cx-size/2,cy-size/2);g.scale(u,u);
  if(opt.bg!==false){rr(g,0,0,100,100,opt.round??18);fill(g,h.bg);g.save();rr(g,0,0,100,100,opt.round??18);g.clip();circle(g,82,16,22,'#ffffff55');circle(g,8,96,18,'#ffffff40');g.restore();}
  g.save();rr(g,0,0,100,100,opt.round??18);g.clip();
  if(h.mg&&root.GR_MAGIC_HERO){root.GR_MAGIC_HERO(g,h);g.restore();g.restore();return;}
  // тело
  g.beginPath();g.moveTo(14,102);g.bezierCurveTo(14,78,28,70,50,70);g.bezierCurveTo(72,70,86,78,86,102);g.closePath();fill(g,h.body);
  if(h.hat==='hood'){g.beginPath();g.moveTo(24,102);g.bezierCurveTo(22,64,30,26,50,24);g.bezierCurveTo(70,26,78,64,76,102);g.closePath();fill(g,h.hatC);}
  rr(g,43,62,14,12,5);fill(g,shade(h.skin,.9));
  if(h.tie){poly(g,[[46,72],[54,72],[52,77],[55,92],[50,97],[45,92],[48,77]],C.red);poly(g,[[40,70],[50,80],[60,70],[58,68],[50,74],[42,68]],'#f4f4f4');}
  if(h.mouth==='beard'){ell(g,50,62,22,20,'#ffffff');}
  // волосы сзади
  if(h.hat==='curls'){for(const [x,y,r] of [[30,40,11],[70,40,11],[34,28,11],[66,28,11],[50,22,13],[28,52,8],[72,52,8]])circle(g,x,y,r,h.hair);}
  if(h.hat==='bun'){circle(g,50,17,9,h.hair);ell(g,50,36,22,18,h.hair);}
  if(h.hat==='scarf'){g.beginPath();g.moveTo(26,52);g.bezierCurveTo(22,24,40,16,50,16);g.bezierCurveTo(60,16,78,24,74,52);g.lineTo(66,66);g.lineTo(34,66);g.closePath();fill(g,h.hatC);poly(g,[[42,64],[58,64],[60,80],[50,76],[40,80]],shade(h.hatC,.82));}
  // уши
  if(h.hat==='cat'){poly(g,[[29,30],[33,8],[45,24]],h.skin);poly(g,[[71,30],[67,8],[55,24]],h.skin);poly(g,[[33,24],[35,14],[41,22]],'#f2b7c5');poly(g,[[67,24],[65,14],[59,22]],'#f2b7c5');}
  else if(h.hat!=='hood'&&h.hat!=='scarf'){ell(g,29,45,5,7,shade(h.skin,.92));ell(g,71,45,5,7,shade(h.skin,.92));}
  // голова
  ell(g,50,44,21,23,h.skin);
  if(h.hat==='cat'){ell(g,50,52,10,7,'#d6d6de');}
  // волосы/головные уборы спереди
  if(h.hat==='none'){g.beginPath();g.moveTo(29,40);g.bezierCurveTo(28,20,72,18,71,40);g.bezierCurveTo(64,30,48,30,29,40);fill(g,h.hair);}
  if(h.hat==='bun'||h.hat==='curls'){g.beginPath();g.moveTo(29,42);g.bezierCurveTo(28,18,72,18,71,42);g.bezierCurveTo(66,28,40,26,29,42);fill(g,h.hair);}
  if(h.hat==='cap'){g.beginPath();g.moveTo(28,36);g.bezierCurveTo(28,16,72,16,72,36);g.closePath();fill(g,h.hatC);rr(g,40,33,42,6,3);fill(g,shade(h.hatC,.75));circle(g,50,19,2.4,shade(h.hatC,.7));}
  if(h.hat==='helmet'){g.beginPath();g.moveTo(26,38);g.bezierCurveTo(26,12,74,12,74,38);g.closePath();fill(g,h.hatC);rr(g,22,35,56,6,3);fill(g,shade(h.hatC,.85));rr(g,47,14,6,22,3);fill(g,shade(h.hatC,1.12));}
  if(h.hat==='panama'){ell(g,50,30,32,7,h.hatC);g.beginPath();g.moveTo(34,30);g.bezierCurveTo(34,12,66,12,66,30);g.closePath();fill(g,h.hatC);rr(g,34,25,32,4,2);fill(g,'#e26d5c');}
  if(h.hat==='santa'){g.beginPath();g.moveTo(28,34);g.bezierCurveTo(34,8,70,6,80,26);g.lineTo(86,46);g.bezierCurveTo(78,30,70,26,72,34);g.closePath();fill(g,h.hatC);circle(g,86,48,6,'#ffffff');rr(g,26,30,48,9,5);fill(g,'#ffffff');}
  if(h.hat==='headphones'){g.beginPath();g.moveTo(30,42);g.bezierCurveTo(28,18,72,18,70,42);g.bezierCurveTo(64,30,40,28,30,42);fill(g,h.hair);g.lineWidth=5;g.strokeStyle=h.hatC;g.beginPath();g.arc(50,42,24,Math.PI*1.05,Math.PI*1.95);g.stroke();rr(g,22,38,9,16,4);fill(g,h.hatC);rr(g,69,38,9,16,4);fill(g,h.hatC);}
  if(h.hat==='hood'){g.beginPath();g.moveTo(28,40);g.bezierCurveTo(28,20,72,20,72,40);g.bezierCurveTo(66,28,34,28,28,40);fill(g,h.hatC);}
  if(h.hat==='scarf'){g.beginPath();g.moveTo(29,38);g.bezierCurveTo(30,22,70,22,71,38);g.bezierCurveTo(62,30,38,30,29,38);fill(g,h.hatC);for(const [x,y] of [[38,24],[50,20],[62,24],[44,30],[56,30]])circle(g,x,y,1.6,'#ffffff99');}
  // лицо
  const ink='#2a2230';
  if(h.shades){rr(g,33,39,15,8,3);fill(g,'#1d2433');rr(g,52,39,15,8,3);fill(g,'#1d2433');rr(g,47,41,6,2,1);fill(g,'#1d2433');}
  else if(h.hat==='cat'){ell(g,42,43,3,4,'#f7e27a');ell(g,58,43,3,4,'#f7e27a');rr(g,41.4,40,1.2,6,.6);fill(g,ink);rr(g,57.4,40,1.2,6,.6);fill(g,ink);}
  else{circle(g,42,44,2.6,ink);circle(g,58,44,2.6,ink);g.strokeStyle=shade(h.skin,.7);g.lineWidth=1.6;g.beginPath();g.moveTo(37,38);g.lineTo(45,37);g.moveTo(55,37);g.lineTo(63,38);g.stroke();}
  if(h.glasses){g.strokeStyle='#2b2f3a';g.lineWidth=1.6;g.beginPath();g.arc(42,44,6,0,Math.PI*2);g.moveTo(64,44);g.arc(58,44,6,0,Math.PI*2);g.moveTo(48,44);g.lineTo(52,44);g.stroke();}
  if(h.hat!=='cat'){ell(g,50,50,2.4,1.8,shade(h.skin,.82));ell(g,35,52,4,2.4,'#f29a9a55');ell(g,65,52,4,2.4,'#f29a9a55');}
  if(h.mustache){g.beginPath();g.moveTo(40,56);g.bezierCurveTo(44,52,49,53,50,55);g.bezierCurveTo(51,53,56,52,60,56);g.bezierCurveTo(55,58,52,57,50,57);g.bezierCurveTo(48,57,45,58,40,56);fill(g,'#5b3a26');}
  g.strokeStyle=ink;g.lineWidth=1.8;g.lineCap='round';g.beginPath();
  if(h.mouth==='smile'){g.arc(50,55,6,Math.PI*.2,Math.PI*.8);g.stroke();}
  else if(h.mouth==='flat'){g.moveTo(45,58);g.lineTo(55,58);g.stroke();}
  else if(h.mouth==='o'){ell(g,50,58,2.6,3.2,ink);}
  else if(h.mouth==='cat'){g.moveTo(46,55);g.quadraticCurveTo(48,58,50,55);g.quadraticCurveTo(52,58,54,55);g.stroke();poly(g,[[47.5,51],[52.5,51],[50,53.5]],'#e48aa0');g.strokeStyle='#ffffffcc';g.lineWidth=.9;g.beginPath();g.moveTo(38,53);g.lineTo(28,51);g.moveTo(38,55);g.lineTo(28,57);g.moveTo(62,53);g.lineTo(72,51);g.moveTo(62,55);g.lineTo(72,57);g.stroke();}
  else if(h.mouth==='beard'){ell(g,50,63,19,15,'#ffffff');g.beginPath();g.moveTo(40,55);g.bezierCurveTo(45,51,55,51,60,55);g.bezierCurveTo(55,57,45,57,40,55);fill(g,'#f0f0f0');}
  // аксессуары
  drawAcc(g,h.acc);
  g.restore();g.restore();
}
function drawAcc(g,a){
  if(a==='bag'){g.strokeStyle='#6d5a3a';g.lineWidth=2;g.beginPath();g.arc(80,72,7,Math.PI,0);g.stroke();rr(g,70,72,20,20,5);fill(g,'#d9b56b');g.strokeStyle='#a1824a';g.lineWidth=1;for(let i=73;i<90;i+=4){g.beginPath();g.moveTo(i,72);g.lineTo(i,92);g.stroke();}circle(g,76,70,3.4,'#7fbf4b');circle(g,82,69,3.4,'#e55a3c');}
  if(a==='suitcase'){rr(g,68,70,24,22,4);fill(g,'#2f8fbf');rr(g,75,65,10,6,2);fill(g,'#1f5f80');rr(g,72,76,16,3,1.5);fill(g,'#f6d34a');rr(g,72,82,8,3,1.5);fill(g,'#ffffff');}
  if(a==='phone'||a==='phoneChat'||a==='sign67'){}
  if(a==='phone'){rr(g,70,64,17,28,3);fill(g,'#1c2230');rr(g,72,67,13,21,2);fill(g,'#e9eef8');g.strokeStyle=C.red;g.lineWidth=2;g.beginPath();g.moveTo(74,72);g.lineTo(83,82);g.moveTo(83,72);g.lineTo(74,82);g.stroke();g.fillStyle='#9aa6bd';for(let i=0;i<4;i++){g.fillRect(74+i*2.6,86-i*1.4,1.6,1.4+i*1.4);}}
  if(a==='phoneChat'){rr(g,70,64,17,28,3);fill(g,'#1c2230');rr(g,72,67,13,21,2);fill(g,'#fff6e6');for(let i=0;i<4;i++){rr(g,i%2?76:73,69+i*4.6,8,3.2,1.6);fill(g,i%2?'#7cc87c':'#f2b04a');}circle(g,86,62,4.5,C.red);g.fillStyle='#fff';g.font='700 5px Arial';g.textAlign='center';g.fillText('99',86,63.8);}
  if(a==='house'){poly(g,[[68,78],[80,66],[92,78]],C.red);rr(g,70,77,20,15,1);fill(g,'#f4efe4');rr(g,77,82,6,10,1);fill(g,'#7a5a3c');g.fillStyle='#2b2f3a';g.font='700 7px Arial';g.textAlign='center';g.fillText('%',80,76);}
  if(a==='folder'){rr(g,66,70,26,22,3);fill(g,'#e9b949');rr(g,66,67,11,5,2);fill(g,'#d7a33a');rr(g,70,75,18,2,1);fill(g,'#ffffff99');rr(g,70,79,14,2,1);fill(g,'#ffffff99');}
  if(a==='sign67'){rr(g,64,66,28,20,4);fill(g,'#ffffff');g.strokeStyle='#2f7b5a';g.lineWidth=1.6;rr(g,64,66,28,20,4);g.stroke();g.fillStyle=C.red;g.font='900 13px Arial';g.textAlign='center';g.fillText('67',78,81);rr(g,76,86,4,8,1);fill(g,'#7a5a3c');}
  if(a==='drill'){rr(g,64,74,20,10,4);fill(g,'#2b5fa8');rr(g,82,77,12,4,1.5);fill(g,'#a7b0bd');rr(g,68,82,8,12,3);fill(g,'#1d2433');circle(g,70,79,2,'#f4b41a');g.fillStyle='#f4b41a';for(let i=0;i<4;i++)g.fillRect(90+i*2,68+i*2,1.4,3);}
  if(a==='gamepad'){rr(g,64,74,28,16,8);fill(g,'#2e3242');rr(g,70,80,7,2.4,1);fill(g,'#ddd');rr(g,72.3,77.6,2.4,7,1);fill(g,'#ddd');circle(g,84,79,2,'#6ee7b7');circle(g,88,83,2,'#f472b6');}
  if(a==='laptop'){rr(g,64,70,28,18,2);fill(g,'#bfc8d6');rr(g,66,72,24,14,1);fill(g,'#1f3b67');rr(g,60,88,36,4,2);fill(g,'#9aa4b4');g.fillStyle='#ff8c8c';g.font='700 6px Arial';g.textAlign='center';g.fillText('31.12',78,81);}
  if(a==='laptopLock'){rr(g,64,70,28,18,2);fill(g,'#bfc8d6');rr(g,66,72,24,14,1);fill(g,'#0f1d2c');rr(g,60,88,36,4,2);fill(g,'#9aa4b4');g.strokeStyle='#f6c945';g.lineWidth=1.6;g.beginPath();g.arc(78,77,3,Math.PI,0);g.stroke();rr(g,74,77,8,6,1);fill(g,'#f6c945');}
  if(a==='cats'){const cat=(x,y,r,col,inner)=>{poly(g,[[x-r*.95,y-r*.2],[x-r*.75,y-r*1.35],[x-r*.15,y-r*.85]],col);poly(g,[[x+r*.95,y-r*.2],[x+r*.75,y-r*1.35],[x+r*.15,y-r*.85]],col);poly(g,[[x-r*.72,y-r*.55],[x-r*.62,y-r*1.05],[x-r*.35,y-r*.78]],inner);poly(g,[[x+r*.72,y-r*.55],[x+r*.62,y-r*1.05],[x+r*.35,y-r*.78]],inner);ell(g,x,y,r,r*.86,col);ell(g,x,y+r*.32,r*.42,r*.3,shade(col,1.25));circle(g,x-r*.38,y-r*.1,r*.13,'#2a2230');circle(g,x+r*.38,y-r*.1,r*.13,'#2a2230');poly(g,[[x-r*.12,y+r*.14],[x+r*.12,y+r*.14],[x,y+r*.3]],'#e48aa0');};
    cat(17,88,11,'#8f8f9a','#f2b7c5');cat(83,86,11,'#e08a3c','#f6c9a0');cat(72,70,6.5,'#2f2f38','#c98fa0');}
  if(a==='popcorn'){g.save();g.beginPath();g.moveTo(66,74);g.lineTo(92,74);g.lineTo(88,99);g.lineTo(70,99);g.closePath();g.clip();for(let i=0;i<6;i++){rr(g,64+i*5,72,2.6,30,0);fill(g,i%2?'#ffffff':'#d63c3c');}g.restore();
    for(const [x,y,r] of [[68,72,4],[74,69,4.5],[80,70,4.2],[86,69,4.4],[90,72,3.6],[71,66,3.4],[78,65,3.8],[84,65,3.4]])circle(g,x,y,r,'#fff4cf');for(const [x,y] of [[73,68],[81,66],[87,70]])circle(g,x,y,1,'#f2c14e');}
  if(a==='box'){rr(g,66,70,26,22,2);fill(g,'#c99560');rr(g,66,70,26,6,2);fill(g,'#b07d4c');rr(g,76,70,6,22,1);fill(g,'#e7c48f');rr(g,70,82,10,6,1);fill(g,'#ffffff');g.fillStyle='#333';for(let i=0;i<5;i++)g.fillRect(71+i*1.8,83,1,4);}
}

/* ---------- Фото заявителя ---------- */
function processPhoto(make,src,opt={}){
  // src: картинка (bitmap/img), opt: zoom 1..3, x,y смещения -1..1, style: doc|color|xerox
  const W=opt.w||600,H=opt.h||800;const cv=make(W,H);const g=cv.getContext('2d');
  const sw=src.width,sh=src.height;const base=Math.max(W/sw,H/sh);const z=base*(opt.zoom||1);
  const dw=sw*z,dh=sh*z;const maxX=(dw-W)/2,maxY=(dh-H)/2;
  const dx=(W-dw)/2+(opt.x||0)*maxX,dy=(H-dh)/2+(opt.y||0)*maxY;
  g.fillStyle='#e9edf2';g.fillRect(0,0,W,H);
  g.drawImage(src,dx,dy,dw,dh);
  const style=opt.style||'doc';
  if(style!=='color'&&g.getImageData){
    const im=g.getImageData(0,0,W,H),d=im.data,r=rng(hash(String(sw)+'x'+sh));
    for(let i=0;i<d.length;i+=4){
      let v=.3*d[i]+.59*d[i+1]+.11*d[i+2];
      if(style==='xerox'){v=(v-128)*1.9+128+(r()-.5)*70;v=v>140?245:v>90?120:28;d[i]=v;d[i+1]=v;d[i+2]=v*.96;}
      else{v=(v-128)*1.18+132;d[i]=Math.min(255,v*1.02+4);d[i+1]=Math.min(255,v);d[i+2]=Math.min(255,v*.95);}
    }
    g.putImageData(im,0,0);
  }else if(style==='color'&&g.getImageData){
    const im=g.getImageData(0,0,W,H),d=im.data;for(let i=0;i<d.length;i+=4){for(let k=0;k<3;k++){d[i+k]=Math.max(0,Math.min(255,(d[i+k]-128)*1.1+132));}}g.putImageData(im,0,0);
  }
  // виньетка
  const vg=g.createRadialGradient(W/2,H*.45,W*.3,W/2,H*.5,W*.85);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(10,20,40,.28)');g.fillStyle=vg;g.fillRect(0,0,W,H);
  return cv;
}

/* ---------- Штамп ---------- */
function drawStamp(g,cx,cy,w,h,rot,text,sub,col=C.red,bg){
  g.save();g.translate(cx,cy);g.rotate(rot);rr(g,-w/2,-h/2,w,h,10);fill(g,bg||'rgba(255,255,255,.62)');g.globalAlpha=.9;g.strokeStyle=col;g.lineWidth=5;rr(g,-w/2,-h/2,w,h,10);g.stroke();g.lineWidth=2;rr(g,-w/2+8,-h/2+8,w-16,h-16,6);g.stroke();
  g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';fitFont(g,text,w-36,h*.42,F.display);g.fillText(text,0,sub?-h*.1:0);
  if(sub){g.font=F.text(700,h*.16);g.fillText(sub,0,h*.25);}
  g.restore();
}

function barcode(g,x,y,w,h,seed,col=C.ink){const r=rng(hash(seed));const bars=[];let total=0;while(total<w){const bw=1+Math.floor(r()*4),gap=1+Math.floor(r()*3);bars.push([total,bw]);total+=bw+gap;}g.fillStyle=col;const k=w/total;for(const [bx,bw] of bars)g.fillRect(x+bx*k,y,bw*k,h);}
function qr(g,x,y,size,col=C.ink){const rows=(root.GR_MAGIC?QRMG:QR).split('|');const n=rows.length;const m=size/n;g.fillStyle=col;rows.forEach((row,j)=>{for(let i=0;i<n;i++)if(row[i]==='1')g.fillRect(x+i*m,y+j*m,m+.4,m+.4);});}

function label(g,x,y,text){g.fillStyle=C.gray;g.font=F.text(600,22);g.textAlign='left';g.textBaseline='alphabetic';g.fillText(text.toUpperCase(),x,y);}

/* ---------- Золотые VIP-талоны: варианты оформления (выбирает автор) ---------- */
function goldGrad(g,x0,y0,x1,y1,dark){const gr=g.createLinearGradient(x0,y0,x1,y1);
  if(dark){gr.addColorStop(0,'#6e4c0c');gr.addColorStop(.45,'#a8781c');gr.addColorStop(1,'#5a3d08');}
  else{gr.addColorStop(0,'#9a6d12');gr.addColorStop(.3,'#e8c564');gr.addColorStop(.5,'#fff0b0');gr.addColorStop(.7,'#d4a53a');gr.addColorStop(1,'#8f6410');}
  return gr;}
function sparkle(g,x,y,r,col){g.save();g.fillStyle=col;g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x,y,x+r,y);g.quadraticCurveTo(x,y,x,y+r);g.quadraticCurveTo(x,y,x-r,y);g.quadraticCurveTo(x,y,x,y-r);g.fill();g.restore();}
const GOLDV={
  1:{name:'Золотой лист',paper:'#f8edcf',paper2:'#efd9a0',guil:'#a97c1f',guilA:.2,head:'#3b2a08',head2:'#6f5013',headGuil:'#f1cf72',title:'gold',sub:'#e9d6a2',
     emb:{color:'#f1cf72',bg:'#3b2a08',accent:'#fff0b0'},lab:'#8a6a2a',ink:'#3a2a10',num:'gold',accent:'#9a6d12',sep:'#c9a352',hole:'#17335f',corner:'#9a6d12',
     stamp:'#9a6d12',bar:'#3a2a10',foot:'#6f5013',border:'gold',vip:'goldpill'},
  2:{name:'Чёрная карта',paper:'#121214',paper2:'#1d1b17',guil:'#c9a352',guilA:.12,head:'#000000',head2:'#151310',headGuil:'#c9a352',title:'gold',sub:'#bba46a',
     emb:{color:'#e3c165',bg:'#000000',accent:'#fff0b0'},lab:'#a8915a',ink:'#f3ead2',num:'gold',accent:'#e3c165',sep:'#6b5a32',hole:'#17335f',corner:'#e3c165',
     stamp:'#e3c165',stampBg:'rgba(0,0,0,.55)',bar:'#e3c165',foot:'#e3c165',quote:'#d8c9a0',border:'gold',vip:'outline'},
  3:{name:'Пропуск в окно № 1',paper:'#fbfaf6',guil:'#c9a352',guilA:.16,head:'#12284a',headGuil:'#f1cf72',title:'gold',sub:'#d9c58c',
     emb:{color:'#f1cf72',bg:'#12284a',accent:'#fff0b0'},lab:'#6b7686',ink:'#1d2b3f',num:'gold',accent:'#9a6d12',sep:'#c9a352',hole:'#17335f',corner:'#12284a',
     stamp:'#9a6d12',bar:'#12284a',foot:'#12284a',border:'double',vip:'seal',stars:true},
  4:{name:'Новогодний VIP',paper:'#fff8ea',paper2:'#fbe9c4',guil:'#c9252c',guilA:.08,head:'#8e141b',head2:'#c4232c',headGuil:'#f1cf72',title:'gold',sub:'#f6d9a0',
     emb:{color:'#f1cf72',bg:'#8e141b',accent:'#ffffff'},lab:'#9b6b2a',ink:'#3b1a12',num:'red',accent:'#b0821f',sep:'#d9a94a',hole:'#17335f',corner:'#8e141b',
     stamp:'#c4232c',bar:'#3b1a12',foot:'#8e141b',border:'gold',vip:'redgold',confetti:true}
};
function drawVip(g,V,x,y,w,h){g.save();
  if(V.vip==='goldpill'){g.shadowColor='rgba(80,50,0,.35)';g.shadowBlur=14;g.shadowOffsetY=4;rr(g,x,y,w,h,h/2);g.fillStyle=goldGrad(g,x,y,x+w,y+h);g.fill();g.shadowColor='transparent';
    g.strokeStyle='#7a560f';g.lineWidth=3;rr(g,x+5,y+5,w-10,h-10,(h-10)/2);g.stroke();g.fillStyle='#3b2a08';}
  else if(V.vip==='outline'){rr(g,x,y,w,h,14);g.fillStyle='#000000';g.fill();g.strokeStyle=goldGrad(g,x,y,x+w,y+h);g.lineWidth=4;rr(g,x+2,y+2,w-4,h-4,12);g.stroke();g.fillStyle=goldGrad(g,x,y,x+w,y+h);}
  else if(V.vip==='seal'){const cx=x+w/2,cy=y+h/2,r=h*.62;g.translate(cx,cy);g.rotate(-.12);
    g.beginPath();for(let i=0;i<32;i++){const a=i/32*Math.PI*2,rr2=i%2?r:r*.9;g.lineTo(Math.cos(a)*rr2,Math.sin(a)*rr2);}g.closePath();g.fillStyle=goldGrad(g,-r,-r,r,r);g.fill();
    circle(g,0,0,r*.76,'#12284a');g.strokeStyle='#f1cf72';g.lineWidth=2;g.beginPath();g.arc(0,0,r*.68,0,Math.PI*2);g.stroke();
    g.fillStyle=goldGrad(g,-r,-r,r,r);g.textAlign='center';g.textBaseline='middle';g.font=F.display(Math.round(r*.62));g.fillText('VIP',0,-r*.06);
    g.font=F.text(800,Math.round(r*.15));g.fillText('★ ★ ★',0,r*.4);g.restore();return;}
  else if(V.vip==='redgold'){g.shadowColor='rgba(120,10,10,.3)';g.shadowBlur=14;g.shadowOffsetY=4;rr(g,x,y,w,h,16);g.fillStyle=goldGrad(g,x,y,x+w,y+h);g.fill();g.shadowColor='transparent';
    rr(g,x+7,y+7,w-14,h-14,11);g.fillStyle='#b0181f';g.fill();g.fillStyle=goldGrad(g,x,y,x+w,y+h);}
  g.textAlign='center';g.textBaseline='middle';g.font=F.display(Math.round(h*.6));g.fillText('VIP',x+w/2,y+h/2+3);g.restore();}

/* ---------- Пропуск на воскрешение 7 января (23.12, по слову автора): подписи-мемы, у каждого талона свои ---------- */
const RES_Q=['«Мёртвые встанут в один ряд с живыми. Я встану первым.»','«Воскреснуть? Можно. А зачем?»','«Умер. Воскрес. Окно № 2 всё ещё на обеде.»',
  '«Полежу до Рождества, потом сразу на работу.»','«Воскрес раньше, чем пришла зарплата.»','«Вот такие дела, собачка: встаю 7-го.»',
  '«Вернусь 7 января. Верните 2016.»','«Даже воскреснуть — строго по талону.»','«Встал первым. Кот из МФЦ всё ещё спрашивает.»','«Оливье доем после воскрешения.»','«Воскреснуть 7-го? Сомнительно, но окей.»'];
const RES_S=['Воскрешение без очереди · Окно № 2 ещё на обеде','Без бахил не воскрешаем','Обмену на 2016 год не подлежит',
  'Действителен до Старого Нового года','Салаты доедаем после воскрешения','Поднимают строго по талону'];
const RES_P=['Где лежите, там и встанете','Без разницы. Хоть на диване','Под ёлкой, рядом с оливье','Там же, где и лежали','Где застанет 7 января'];
const RES_H=['Я воскресну первым','Вернусь 7 января','Воскресну без очереди'];
function resPick(t){const h=hash(String(t.code||'')+'res');return {q:RES_Q[h%RES_Q.length],s:RES_S[(h>>>4)%RES_S.length],p:RES_P[(h>>>8)%RES_P.length],h:RES_H[(h>>>12)%RES_H.length]};}

/* Страна воскрешения + флаг (23.12, по слову автора): человек сам выбирает, где воскреснет */
const RES_C=[
 {k:'ru',n:'Россия',v:'в России',q:'«Воскресну в России. Сомнительно, но окей.»',f:['h','#ffffff','#1c3fa8','#d52b1e']},
 {k:'it',n:'Италия',v:'в Италии',q:'«Воскресну в Италии. Паста уже кипит.»',f:['v','#009246','#ffffff','#ce2b37']},
 {k:'fr',n:'Франция',v:'во Франции',q:'«Воскресну во Франции. Круассан беру с собой.»',f:['v','#0055a4','#ffffff','#ef4135']},
 {k:'es',n:'Испания',v:'в Испании',q:'«Воскресну в Испании. Но сначала сиеста.»',f:['es']},
 {k:'de',n:'Германия',v:'в Германии',q:'«Воскресну в Германии. Строго по расписанию.»',f:['h','#000000','#dd0000','#ffce00']},
 {k:'ge',n:'Грузия',v:'в Грузии',q:'«Воскресну в Грузии. Хачапури, два.»',f:['ge']},
 {k:'am',n:'Армения',v:'в Армении',q:'«Воскресну в Армении. Сразу за стол.»',f:['h','#d90012','#0033a0','#f2a800']},
 {k:'kz',n:'Казахстан',v:'в Казахстане',q:'«Воскресну в Казахстане. Бешбармак стынет.»',f:['kz']},
 {k:'tr',n:'Турция',v:'в Турции',q:'«Воскресну в Турции. Всё включено.»',f:['tr']},
 {k:'ae',n:'ОАЭ',v:'в ОАЭ',q:'«Воскресну в Дубае. Квартиру уже присмотрел.»',f:['ae']},
 {k:'rs',n:'Сербия',v:'в Сербии',q:'«Воскресну в Сербии. Тут уже все наши.»',f:['h','#c6363c','#0c4076','#ffffff']},
 {k:'th',n:'Таиланд',v:'в Таиланде',q:'«Воскресну в Таиланде. Слоны предупреждены.»',f:['th']},
 {k:'bali',fc:'id',n:'Бали',v:'на Бали',q:'«Воскресну на Бали. Работаю удалённо.»',f:['h','#ce1126','#ffffff']},
 {k:'jp',n:'Япония',v:'в Японии',q:'«Воскресну в Японии. Без очереди, но с поклоном.»',f:['jp']},
 {k:'br',n:'Бразилия',v:'в Бразилии',q:'«Воскресну в Бразилии. Сразу на карнавал.»',f:['br']},
 {k:'us',n:'США',v:'в США',q:'«Воскресну в США. Если дадут визу.»',f:['us']}
];
const RES_ALL=[["au","Австралия"],["at","Австрия"],["az","Азербайджан"],["ax","Аландские острова"],["al","Албания"],["dz","Алжир"],["as","Американское Самоа"],["ai","Ангилья"],["ao","Ангола"],["ad","Андорра"],["aq","Антарктида"],["ag","Антигуа и Барбуда"],["ar","Аргентина"],["am","Армения"],["aw","Аруба"],["af","Афганистан"],["bs","Багамы"],["bd","Бангладеш"],["bb","Барбадос"],["bh","Бахрейн"],["by","Беларусь"],["bz","Белиз"],["be","Бельгия"],["bj","Бенин"],["bm","Бермудские острова"],["bg","Болгария"],["bo","Боливия"],["bq","Бонэйр, Синт-Эстатиус и Саба"],["ba","Босния и Герцеговина"],["bw","Ботсвана"],["br","Бразилия"],["io","Британская территория в Индийском океане"],["bn","Бруней"],["bf","Буркина-Фасо"],["bi","Бурунди"],["bt","Бутан"],["vu","Вануату"],["va","Ватикан"],["gb","Великобритания"],["hu","Венгрия"],["ve","Венесуэла"],["vg","Виргинские острова (Великобритания)"],["vi","Виргинские острова (США)"],["um","Внешние малые острова (США)"],["tl","Восточный Тимор"],["vn","Вьетнам"],["ga","Габон"],["ht","Гаити"],["gy","Гайана"],["gm","Гамбия"],["gh","Гана"],["gp","Гваделупа"],["gt","Гватемала"],["gn","Гвинея"],["gw","Гвинея-Бисау"],["de","Германия"],["gg","Гернси"],["gi","Гибралтар"],["hn","Гондурас"],["hk","Гонконг (САР)"],["gd","Гренада"],["gl","Гренландия"],["gr","Греция"],["ge","Грузия"],["gu","Гуам"],["dk","Дания"],["je","Джерси"],["dj","Джибути"],["dm","Доминика"],["do","Доминиканская Республика"],["eg","Египет"],["zm","Замбия"],["eh","Западная Сахара"],["zw","Зимбабве"],["il","Израиль"],["in","Индия"],["id","Индонезия"],["jo","Иордания"],["iq","Ирак"],["ir","Иран"],["ie","Ирландия"],["is","Исландия"],["es","Испания"],["it","Италия"],["ye","Йемен"],["cv","Кабо-Верде"],["kz","Казахстан"],["kh","Камбоджа"],["cm","Камерун"],["ca","Канада"],["qa","Катар"],["ke","Кения"],["cy","Кипр"],["kg","Киргизия"],["ki","Кирибати"],["cn","Китай"],["kp","КНДР"],["cc","Кокосовые острова"],["co","Колумбия"],["km","Коморы"],["cg","Конго - Браззавиль"],["cd","Конго - Киншаса"],["cr","Коста-Рика"],["ci","Кот-д’Ивуар"],["cu","Куба"],["kw","Кувейт"],["cw","Кюрасао"],["la","Лаос"],["lv","Латвия"],["ls","Лесото"],["lr","Либерия"],["lb","Ливан"],["ly","Ливия"],["lt","Литва"],["li","Лихтенштейн"],["lu","Люксембург"],["mu","Маврикий"],["mr","Мавритания"],["mg","Мадагаскар"],["yt","Майотта"],["mo","Макао (САР)"],["mw","Малави"],["my","Малайзия"],["ml","Мали"],["mv","Мальдивы"],["mt","Мальта"],["ma","Марокко"],["mq","Мартиника"],["mh","Маршалловы острова"],["mx","Мексика"],["mz","Мозамбик"],["md","Молдова"],["mc","Монако"],["mn","Монголия"],["ms","Монтсеррат"],["mm","Мьянма (Бирма)"],["na","Намибия"],["nr","Науру"],["np","Непал"],["ne","Нигер"],["ng","Нигерия"],["nl","Нидерланды"],["ni","Никарагуа"],["nu","Ниуэ"],["nz","Новая Зеландия"],["nc","Новая Каледония"],["no","Норвегия"],["bv","остров Буве"],["im","остров Мэн"],["nf","остров Норфолк"],["cx","остров Рождества"],["sh","остров Св. Елены"],["ky","острова Кайман"],["ck","острова Кука"],["pn","острова Питкэрн"],["hm","острова Херд и Макдональд"],["ae","ОАЭ"],["om","Оман"],["pk","Пакистан"],["pw","Палау"],["ps","Палестинские территории"],["pa","Панама"],["pg","Папуа — Новая Гвинея"],["py","Парагвай"],["pe","Перу"],["pl","Польша"],["pt","Португалия"],["pr","Пуэрто-Рико"],["kr","Республика Корея"],["re","Реюньон"],["ru","Россия"],["rw","Руанда"],["ro","Румыния"],["sv","Сальвадор"],["ws","Самоа"],["sm","Сан-Марино"],["st","Сан-Томе и Принсипи"],["sa","Саудовская Аравия"],["mk","Северная Македония"],["mp","Северные Марианские острова"],["sc","Сейшельские острова"],["bl","Сен-Бартелеми"],["mf","Сен-Мартен"],["pm","Сен-Пьер и Микелон"],["sn","Сенегал"],["vc","Сент-Винсент и Гренадины"],["kn","Сент-Китс и Невис"],["lc","Сент-Люсия"],["rs","Сербия"],["sg","Сингапур"],["sx","Синт-Мартен"],["sy","Сирия"],["sk","Словакия"],["si","Словения"],["us","Соединенные Штаты"],["sb","Соломоновы острова"],["so","Сомали"],["sd","Судан"],["sr","Суринам"],["sl","Сьерра-Леоне"],["tj","Таджикистан"],["th","Таиланд"],["tw","Тайвань"],["tz","Танзания"],["tc","Тёркс и Кайкос"],["tg","Того"],["tk","Токелау"],["to","Тонга"],["tt","Тринидад и Тобаго"],["tv","Тувалу"],["tn","Тунис"],["tm","Туркменистан"],["tr","Турция"],["ug","Уганда"],["uz","Узбекистан"],["ua","Украина"],["wf","Уоллис и Футуна"],["uy","Уругвай"],["fo","Фарерские острова"],["fm","Федеративные Штаты Микронезии"],["fj","Фиджи"],["ph","Филиппины"],["fi","Финляндия"],["fk","Фолклендские острова"],["fr","Франция"],["gf","Французская Гвиана"],["pf","Французская Полинезия"],["tf","Французские Южные территории"],["hr","Хорватия"],["cf","Центрально-Африканская Республика"],["td","Чад"],["me","Черногория"],["cz","Чехия"],["cl","Чили"],["ch","Швейцария"],["se","Швеция"],["sj","Шпицберген и Ян-Майен"],["lk","Шри-Ланка"],["ec","Эквадор"],["gq","Экваториальная Гвинея"],["er","Эритрея"],["sz","Эсватини"],["ee","Эстония"],["et","Эфиопия"],["gs","Южная Георгия и Южные Сандвичевы острова"],["za","Южно-Африканская Республика"],["ss","Южный Судан"],["jm","Ямайка"],["jp","Япония"]];
/* любая страна из поиска: подпись «…? Сомнительно, но окей.» */
function resCountry(t){if(!t||!t.resc)return null;const c=RES_C.find(z=>z.k===t.resc);if(c)return c;const a=RES_ALL.find(z=>z[0]===t.resc);if(!a)return null;
  return {k:a[0],fc:a[0],n:a[1],any:true,q:'«'+a[1]+'? Сомнительно, но окей.»',h:'Следующая жизнь: '+a[1]};}
const FLAGIMG={};
function flagCode(k){const c=RES_C.find(z=>z.k===k);return c?(c.fc||c.k):k;}
function flagLoad(k,cb){{const c0=RES_C.find(z=>z.k===k);if(c0&&c0.f&&c0.f[0]==='mg')return;}const fc=flagCode(k);if(!fc||typeof Image==='undefined')return;let im=FLAGIMG[fc];
  if(im){if(im.complete&&im.naturalWidth){return;}im._cb.push(cb);return;}
  im=new Image();im._cb=[cb];im.onload=()=>{im._cb.forEach(f=>{try{f&&f();}catch(_){}});im._cb=[];};im.onerror=()=>{im._bad=true;};im.src='flags/'+fc+'.svg';FLAGIMG[fc]=im;}
function drawFlag(g,k,x,y,w,h){const c=RES_C.find(z=>z.k===k);
  if(c&&c.f&&c.f[0]==='mg'&&root.GR_MAGIC_DRAW){root.GR_MAGIC_DRAW(g,c.f[1],x,y,w,h);g.save();g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=Math.max(1,h*.02);g.strokeRect(x+.5,y+.5,w-1,h-1);g.restore();return;}const im=FLAGIMG[flagCode(k)];
  if(im&&im.complete&&im.naturalWidth&&!im._bad){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();try{g.drawImage(im,x,y,w,h);}catch(_){}g.restore();g.save();g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=Math.max(1,h*.02);g.strokeRect(x+.5,y+.5,w-1,h-1);g.restore();return;}
  if(!c){g.save();g.fillStyle='#e8e2cf';g.fillRect(x,y,w,h);g.fillStyle='#7a6a3a';g.font='700 '+Math.round(h*.42)+'px GRInter,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(k).toUpperCase(),x+w/2,y+h/2+1);g.restore();return;}
  const f=c.f;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  const H=(cols,parts)=>{const tot=parts?parts.reduce((a,b)=>a+b,0):cols.length;let yy=y;cols.forEach((col,i)=>{const hh=h*(parts?parts[i]:1)/tot;g.fillStyle=col;g.fillRect(x,yy,w,hh+.6);yy+=hh;});};
  const V=(cols)=>{cols.forEach((col,i)=>{g.fillStyle=col;g.fillRect(x+w*i/cols.length,y,w/cols.length+.6,h);});};
  const circ=(cx,cy,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.fill();};
  const star=(cx,cy,r,col,rot)=>{g.fillStyle=col;g.beginPath();for(let i=0;i<10;i++){const a=(rot||-Math.PI/2)+i*Math.PI/5,rr=i%2?r*.42:r;g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}g.closePath();g.fill();};
  switch(f[0]){
   case 'h':H(f.slice(1));break;
   case 'v':V(f.slice(1));break;
   case 'es':H(['#aa151b','#f1bf00','#aa151b'],[1,2,1]);break;
   case 'ge':g.fillStyle='#fff';g.fillRect(x,y,w,h);g.fillStyle='#e8112d';g.fillRect(x+w*.43,y,w*.14,h);g.fillRect(x,y+h*.4,w,h*.2);
     [[.21,.2],[.79,.2],[.21,.8],[.79,.8]].forEach(([a,b])=>{const s=h*.13;g.fillRect(x+w*a-s*.22,y+h*b-s,s*.44,s*2);g.fillRect(x+w*a-s,y+h*b-s*.22,s*2,s*.44);});break;
   case 'kz':g.fillStyle='#00afca';g.fillRect(x,y,w,h);circ(x+w*.5,y+h*.44,h*.18,'#fec50c');g.strokeStyle='#fec50c';g.lineWidth=Math.max(1,h*.03);
     for(let i=0;i<16;i++){const a=i*Math.PI/8;g.beginPath();g.moveTo(x+w*.5+Math.cos(a)*h*.22,y+h*.44+Math.sin(a)*h*.22);g.lineTo(x+w*.5+Math.cos(a)*h*.3,y+h*.44+Math.sin(a)*h*.3);g.stroke();}
     g.fillRect(x+w*.33,y+h*.78,w*.34,h*.05);g.fillRect(x+w*.06,y+h*.12,w*.04,h*.76);break;
   case 'tr':g.fillStyle='#e30a17';g.fillRect(x,y,w,h);circ(x+w*.36,y+h*.5,h*.25,'#fff');circ(x+w*.4,y+h*.5,h*.2,'#e30a17');star(x+w*.55,y+h*.5,h*.12,'#fff',Math.PI);break;
   case 'ae':g.fillStyle='#00732f';g.fillRect(x,y,w,h/3+.6);g.fillStyle='#fff';g.fillRect(x,y+h/3,w,h/3+.6);g.fillStyle='#000';g.fillRect(x,y+h*2/3,w,h/3+.6);g.fillStyle='#ff0000';g.fillRect(x,y,w*.25,h);break;
   case 'th':H(['#a51931','#f4f5f8','#2d2a4a','#f4f5f8','#a51931'],[1,1,2,1,1]);break;
   case 'jp':g.fillStyle='#fff';g.fillRect(x,y,w,h);circ(x+w/2,y+h/2,h*.3,'#bc002d');break;
   case 'br':g.fillStyle='#009c3b';g.fillRect(x,y,w,h);g.fillStyle='#ffdf00';g.beginPath();g.moveTo(x+w*.5,y+h*.1);g.lineTo(x+w*.92,y+h*.5);g.lineTo(x+w*.5,y+h*.9);g.lineTo(x+w*.08,y+h*.5);g.closePath();g.fill();
     circ(x+w*.5,y+h*.5,h*.22,'#002776');g.strokeStyle='#fff';g.lineWidth=Math.max(1,h*.04);g.beginPath();g.arc(x+w*.5,y+h*.9,h*.48,-Math.PI*.66,-Math.PI*.34);g.stroke();break;
   case 'us':for(let i=0;i<13;i++){g.fillStyle=i%2?'#fff':'#b22234';g.fillRect(x,y+h*i/13,w,h/13+.6);}g.fillStyle='#3c3b6e';g.fillRect(x,y,w*.4,h*7/13);
     g.fillStyle='#fff';for(let r=0;r<4;r++)for(let c2=0;c2<5;c2++)circ(x+w*.04+c2*w*.08,y+h*.07+r*h*.12,Math.max(.6,h*.022),'#fff');break;}
  g.restore();g.save();g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=Math.max(1,h*.02);g.strokeRect(x+.5,y+.5,w-1,h-1);g.restore();}

/* ---------- VIP-талон 2.0: отдельная вёрстка (варианты 5–8) ---------- */
function spacedText(g,s,x,y,sp,align){if(root.GRT)s=root.GRT(s);if(root.GR_MTR)s=root.GR_MTR(s);const ws=[...s].map(ch=>g.measureText(ch).width);const tw=ws.reduce((a,b)=>a+b,0)+sp*(ws.length-1);
  let cx=align==='center'?x-tw/2:align==='right'?x-tw:x;const al=g.textAlign;g.textAlign='left';[...s].forEach((ch,i)=>{g.fillText(ch,cx,y);cx+=ws[i]+sp;});g.textAlign=al;return tw;}
function holo(g,x0,y0,x1,y1){const gr=g.createLinearGradient(x0,y0,x1,y1);[['#ffd6f5',0],['#b7f3ff',.18],['#d9ffc2',.34],['#fff1b0',.5],['#ffc6e8',.66],['#b9d4ff',.82],['#f6e7ff',1]].forEach(([c,s])=>gr.addColorStop(s,c));return gr;}
function glow(g,x,y,r,col,a){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.save();g.globalAlpha=a;g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);g.restore();}
function chip(g,x,y,w,h,fillS,line){rr(g,x,y,w,h,12);g.fillStyle=fillS;g.fill();g.strokeStyle=line;g.lineWidth=2;g.beginPath();
  g.moveTo(x,y+h*.35);g.lineTo(x+w*.32,y+h*.35);g.moveTo(x,y+h*.65);g.lineTo(x+w*.32,y+h*.65);g.moveTo(x+w,y+h*.35);g.lineTo(x+w*.68,y+h*.35);g.moveTo(x+w,y+h*.65);g.lineTo(x+w*.68,y+h*.65);
  g.moveTo(x+w*.32,y);g.lineTo(x+w*.32,y+h);g.moveTo(x+w*.68,y);g.lineTo(x+w*.68,y+h);g.stroke();rr(g,x+w*.32,y+h*.35,w*.36,h*.3,6);g.stroke();}
const VIP2={
 5:{name:'Голограмма',embBg:'#14121c',embC:'#ffe08a',bg(g,W,H,t){g.fillStyle='#0b0c10';g.fillRect(0,0,W,H);const r=rng(hash(t.code+'h'));
     glow(g,W*.85,260,520,'#ff7ad9',.55);glow(g,W*.1,520,460,'#43e6ff',.45);glow(g,W*.6,980,520,'#ffd36b',.35);glow(g,W*.2,1350,420,'#8b7bff',.4);
     g.save();g.globalAlpha=.07;g.fillStyle='#fff';for(let i=0;i<2600;i++)g.fillRect(r()*W,r()*H,1.4,1.4);g.restore();},
   ink:'#ffffff',sub:'rgba(255,255,255,.62)',line:'rgba(255,255,255,.18)',acc:'#ffe08a',vip:(g,x0,y0,x1,y1)=>holo(g,x0,y0,x1,y1),vipStroke:'rgba(255,255,255,.55)',numFill:(g)=>holo(g,60,0,860,0),
   chipF:(g,x,y,w,h)=>holo(g,x,y,x+w,y+h),chipL:'rgba(60,40,90,.55)',panel:'rgba(255,255,255,.06)',border:(g,W,H)=>holo(g,0,0,W,H),bar:'#ffffff'},
 6:{name:'Неоновое стекло',embBg:'#1d0f45',embC:'#ffd25a',bg(g,W,H,t){const b=g.createLinearGradient(0,0,W,H);b.addColorStop(0,'#1b0a42');b.addColorStop(.55,'#0d1444');b.addColorStop(1,'#04202e');g.fillStyle=b;g.fillRect(0,0,W,H);
     glow(g,W*.9,180,460,'#ff2fd6',.75);glow(g,W*.05,760,480,'#16d9ff',.6);glow(g,W*.7,1380,500,'#ffb800',.45);},
   glass:true,ink:'#ffffff',sub:'rgba(220,230,255,.7)',line:'rgba(255,255,255,.22)',acc:'#7df3ff',
   vip:(g,x0,y0,x1,y1)=>{const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'#fff6c9');gr.addColorStop(.5,'#ffd25a');gr.addColorStop(1,'#ff9be8');return gr;},vipGlow:'#ffb3f0',
   numFill:()=>'#ffffff',numGlow:'#7df3ff',chipF:(g,x,y,w,h)=>{const gr=g.createLinearGradient(x,y,x+w,y+h);gr.addColorStop(0,'#fff1b0');gr.addColorStop(1,'#d39a2a');return gr;},chipL:'rgba(90,60,10,.6)',
   border:()=>'rgba(255,255,255,.35)',bar:'#ffffff'},
 7:{name:'Золотой металл',bg(g,W,H,t){const b=g.createLinearGradient(0,0,W,H);b.addColorStop(0,'#b88a2c');b.addColorStop(.35,'#f1d47e');b.addColorStop(.55,'#fff2c2');b.addColorStop(.75,'#d8ad4e');b.addColorStop(1,'#9c7020');g.fillStyle=b;g.fillRect(0,0,W,H);
     const r=rng(hash(t.code+'m'));g.save();for(let y=0;y<H;y+=2){g.globalAlpha=.04+r()*.08;g.fillStyle=r()<.5?'#ffffff':'#6b4a10';g.fillRect(0,y,W,1);}g.restore();
     const s=g.createLinearGradient(0,0,W,H*.6);s.addColorStop(.35,'rgba(255,255,255,0)');s.addColorStop(.5,'rgba(255,255,255,.35)');s.addColorStop(.65,'rgba(255,255,255,0)');g.fillStyle=s;g.fillRect(0,0,W,H);},
   engrave:true,ink:'#3d2a07',sub:'rgba(61,42,7,.62)',line:'rgba(61,42,7,.22)',acc:'#3d2a07',vip:()=>'#3d2a07',numFill:()=>'#3d2a07',
   chipF:(g,x,y,w,h)=>{const gr=g.createLinearGradient(x,y,x+w,y+h);gr.addColorStop(0,'#e9e9ea');gr.addColorStop(1,'#9fa3a8');return gr;},chipL:'rgba(40,40,45,.55)',border:()=>'rgba(80,55,10,.5)',bar:'#3d2a07'},
 8:{name:'Ар-деко',embBg:'#0d0c0a',embC:'#d9b45f',bg(g,W,H,t){g.fillStyle='#0d0c0a';g.fillRect(0,0,W,H);g.save();g.strokeStyle='#c9a24a';g.globalAlpha=.22;g.lineWidth=1.5;
     for(let i=0;i<=36;i++){const a=Math.PI+i/36*Math.PI;g.beginPath();g.moveTo(W/2,560);g.lineTo(W/2+Math.cos(a)*1100,560+Math.sin(a)*1100);g.stroke();}
     g.globalAlpha=.35;for(let k=1;k<=4;k++){g.beginPath();g.arc(W/2,560,90*k,Math.PI,0);g.stroke();}g.restore();
     g.save();g.strokeStyle='#c9a24a';g.lineWidth=3;const f=(m)=>{g.beginPath();g.moveTo(m+40,m);g.lineTo(W-m-40,m);g.lineTo(W-m,m+40);g.lineTo(W-m,H-m-40);g.lineTo(W-m-40,H-m);g.lineTo(m+40,H-m);g.lineTo(m,H-m-40);g.lineTo(m,m+40);g.closePath();g.stroke();};f(22);g.lineWidth=1.2;f(34);g.restore();},
   ink:'#f6ecd4',sub:'rgba(246,236,212,.6)',line:'rgba(201,162,74,.35)',acc:'#d9b45f',
   vip:(g,x0,y0,x1,y1)=>{const gr=g.createLinearGradient(x0,y0,x0,y1);gr.addColorStop(0,'#fff1bf');gr.addColorStop(.45,'#e2b85a');gr.addColorStop(.55,'#a87b22');gr.addColorStop(1,'#f3d27c');return gr;},
   numFill:(g)=>{const gr=g.createLinearGradient(0,600,0,700);gr.addColorStop(0,'#fff1bf');gr.addColorStop(1,'#c9962f');return gr;},
   chipF:(g,x,y,w,h)=>{const gr=g.createLinearGradient(x,y,x+w,y+h);gr.addColorStop(0,'#fff1bf');gr.addColorStop(1,'#a87b22');return gr;},chipL:'rgba(40,25,0,.6)',border:()=>'#c9a24a',bar:'#e2b85a'}
};
function drawVipCard(g,t,photo,S){
  const W=920,H=1520;const hero=HEROES[t.hero]||HEROES[0];
  g.save();g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=50;g.shadowOffsetY=20;rr(g,0,0,W,H,40);fill(g,'#000');g.restore();
  g.save();rr(g,0,0,W,H,40);g.clip();S.bg(g,W,H,t);if(S.deco)S.deco(g,W,H,t);
  const T=(txt,x,y,font,col,align='left')=>{g.font=font;g.textAlign=align;g.textBaseline='alphabetic';if(S.engrave){g.fillStyle='rgba(255,246,210,.75)';g.fillText(txt,x,y+2);}g.fillStyle=col;g.fillText(txt,x,y);};
  // шапка
  drawEmblem(g,86,92,40,S.engrave?{color:'#3d2a07',bg:'#e6c56c',accent:'#3d2a07',ring:false}:{color:S.embC||S.acc,bg:S.embBg||'#0b0c10',accent:S.ink,ring:false});
  T('ГОСРАССТРЕЛ',144,90,F.display(40),S.ink);
  g.font=F.text(700,17);g.fillStyle=S.sub;spacedText(g,S.tag||'PRIVATE QUEUE · ВНЕ ОЧЕРЕДИ',146,122,3);
  {const pl=(typeof window!=='undefined'&&(window.GR_PARTNER_FOR?window.GR_PARTNER_FOR(t):window.GR_PARTNER))||null;if(pl){g.font=F.text(700,14);g.fillStyle=S.sub;g.textAlign='left';spacedText(g,'ПАРТНЁР',W-56,62,3,'right');
    g.font=F.text(800,28);const nm=pl.name;const tw=g.measureText(nm).width;T(nm,W-56,100,F.text(800,28),S.ink,'right');if(pl.mark)pl.mark(g,W-56-tw-12-40,72,40);
    g.font=F.text(600,15);g.fillStyle=S.sub;g.textAlign='right';g.fillText(pl.site||'',W-56,124);}}
  // VIP
  const vy=470;g.font=F.display(330);g.textAlign='center';
  if(S.crest){S.crest(g,W,t);}else{ /* 25.12: волшебные пропуска вместо VIP рисуют знак факультета */
  if(S.vipGlow){g.save();g.shadowColor=S.vipGlow;g.shadowBlur=60;g.fillStyle=S.vip(g,120,200,800,vy);g.fillText('VIP',W/2,vy);g.restore();}
  if(S.engrave){g.fillStyle='rgba(255,246,210,.8)';g.fillText('VIP',W/2,vy+4);g.fillStyle='rgba(61,42,7,.9)';g.fillText('VIP',W/2,vy);}
  else{g.fillStyle=S.vip(g,120,200,800,vy);g.fillText('VIP',W/2,vy);}
  if(S.vipStroke){g.strokeStyle=S.vipStroke;g.lineWidth=2;g.strokeText('VIP',W/2,vy);}}
  g.font=F.text(800,20);g.fillStyle=S.acc;spacedText(g,t.res?'ПРОПУСК НА ВОСКРЕШЕНИЕ · 7 ЯНВАРЯ':t.nores?'VIP-ТАЛОН НА РАССТРЕЛ · 1 ЯНВАРЯ':'ОСОБЫЙ ТАЛОН'+(t.goldDay?' · ЧАС ОСОБЫХ ТАЛОНОВ · '+t.goldDay:''),W/2,522,4,'center');
  // стеклянная панель
  const py0=570;if(S.glass){g.save();rr(g,40,py0,W-80,880,32);g.fillStyle='rgba(255,255,255,.09)';g.fill();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.stroke();
    const hl=g.createLinearGradient(0,py0,0,py0+120);hl.addColorStop(0,'rgba(255,255,255,.18)');hl.addColorStop(1,'rgba(255,255,255,0)');rr(g,40,py0,W-80,120,32);g.fillStyle=hl;g.fill();g.restore();}
  // чип и номер
  if(S.medal)S.medal(g,66,602,110);else chip(g,72,620,96,74,S.chipF(g,72,620,96,74),S.chipL);
  g.font=F.mono(96);if(S.numGlow){g.save();g.shadowColor=S.numGlow;g.shadowBlur=28;}
  if(S.engrave){g.fillStyle='rgba(255,246,210,.8)';spacedText(g,t.number,200,697,10);}
  g.fillStyle=S.numFill(g);spacedText(g,t.number,200,694,10);if(S.numGlow)g.restore();
  g.font=F.text(700,18);g.fillStyle=S.sub;spacedText(g,'ОКНО № 1',W-72,640,3,'right');T('1',W-72,700,F.display(64),S.ink,'right');
  // фото
  const px=72,py=740,pw=270,ph=360;g.save();rr(g,px,py,pw,ph,24);g.clip();
  if(photo)g.drawImage(photo,px,py,pw,ph);else{g.fillStyle=hero.bg;g.fillRect(px,py,pw,ph);drawHero(g,px+pw/2,py+ph/2,ph,t.hero,{round:0});}g.restore();
  g.save();g.strokeStyle=S.border(g,px,py,px+pw,py+ph);g.lineWidth=3;rr(g,px,py,pw,ph,24);g.stroke();g.restore();
  if(photo&&root.GR_MAGIC&&root.GR_MAGIC_PHOTOHAT)root.GR_MAGIC_PHOTOHAT(g,px,py,pw,ph);else if(t.res&&root.GR_MAGIC){magicAura(g,px,py,pw,ph,24);}else if(t.res){g.save();rr(g,px,py,pw,ph,24);g.clip();const hx=px+pw/2,hy=py+30;g.shadowColor='#ffe27a';g.shadowBlur=26;g.lineWidth=11;g.strokeStyle='rgba(255,226,122,.95)';
    g.beginPath();g.ellipse(hx,hy,88,19,0,0,Math.PI*2);g.stroke();g.shadowBlur=0;g.lineWidth=4;g.strokeStyle='#fff6cf';g.beginPath();g.ellipse(hx,hy,88,19,0,0,Math.PI*2);g.stroke();g.restore();}
  if(t.res&&resCountry(t)){const fw2=120,fh2=80,fx2=px+pw-fw2+18,fy2=py+ph-fh2+18;g.save();g.translate(fx2+fw2/2,fy2+fh2/2);g.rotate(-.08);g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=18;g.shadowOffsetY=6;g.fillStyle='#fff';g.fillRect(-fw2/2-6,-fh2/2-6,fw2+12,fh2+12);g.shadowColor='transparent';drawFlag(g,t.resc,-fw2/2,-fh2/2,fw2,fh2);g.restore();}
  // поля
  const fx=382,fw=W-fx-72;let y=770;
  const famN=t.family>1?Math.min(7,Math.floor(t.family)):0;const famTag=famN?' (+'+(famN-1)+' чел. по доверенности)':'';const catName=hero.name+(famN?' (семейная заявка)':'');const rows=[['Заявитель',(t.name||'Гражданин без очереди')+(t.city?', '+t.city:'')+famTag],['Категория',catName],t.res?['Место воскрешения',resCountry(t)?resCountry(t).n:resPick(t).p]:['Место проведения',venueName()],t.res?['Воскрешение','7 января 2027, '+t.time+' МСК']:['Приём',t.date+', '+t.time+' МСК']];
  for(const [k,v] of rows){g.font=F.text(700,16);g.fillStyle=S.sub;g.textAlign='left';spacedText(g,k.toUpperCase(),fx,y,3);g.font=F.text(700,28);const lines=wrap(g,v,fw).slice(0,2);lines.forEach((l,i)=>T(l,fx,y+32+i*32,F.text(700,28),S.ink));y+=32+lines.length*32+20;}
  // полоса
  g.fillStyle=S.line;g.fillRect(72,1140,W-144,2);
  {const qt=t.res?(resCountry(t)?resCountry(t).q:resPick(t).q):'«Перед вами только кот из МФЦ. Он только спросить.»';const qs=fitFont(g,root.GRT?root.GRT(qt):qt,W-144,26,z=>F.text(600,z),16);T(qt,W/2,1196,F.text(600,qs),S.ink,'center');}
  T('ВНЕ ОЧЕРЕДИ',72,1262,F.display(44),S.acc);
  g.font=F.text(600,18);g.fillStyle=S.sub;g.textAlign='left';g.fillText(t.res?resPick(t).s:'Ожидание: 0 минут · Окно № 2 завидует',72,1296);
  // подвал
  barcode(g,72,1326,440,54,t.code,S.bar);
  g.font=F.mono(20);g.fillStyle=S.ink;g.textAlign='left';g.fillText('КОД  '+t.code,72,1408);
  {const sp=(typeof window!=='undefined'&&window.GR_SPONSOR)||null;if(sp&&sp.inCard){ // спонсор очереди и на VIP-пропуске (по слову автора: партнёры должны быть видны)
    let x=72;if(sp.img&&sp.img.naturalWidth){if(sp.fit){const r=sp.img.naturalWidth/sp.img.naturalHeight;g.drawImage(sp.img,72,1417,30*r,30);x=72+30*r+10;}else{g.save();rr(g,72,1417,30,30,7);g.clip();g.drawImage(sp.img,72,1417,30,30);g.restore();x=112;}}
    g.textAlign='left';g.font=F.text(600,17);g.fillStyle=S.sub;const k=sp.label||'Спонсор очереди: ';g.fillText(k,x,1439);const kw=g.measureText(root.GRT?root.GRT(k):k).width;g.font=F.text(800,sp.parts?19:17);spName(g,sp,x+kw+2,1439,S.ink);}}
  rr(g,W-72-132,1304,132,132,14);fill(g,'#ffffff');qr(g,W-72-124,1312,116);
  g.font=F.text(700,22);T('gosrasstrel-queue.web.app',72,1474,F.text(700,22),S.ink);
  g.font=F.text(400,15);g.fillStyle=S.sub;g.textAlign='right';g.fillText('Сатирический проект. Не госуслуга.',W-72,1464);g.fillText('* Процедура проводится хлопушкой.',W-72,1484);
  g.restore();
  g.save();g.strokeStyle=S.border(g,0,0,W,H);g.lineWidth=S===VIP2[8]?2:3;rr(g,1.5,1.5,W-3,H-3,39);g.stroke();g.restore();
  g.restore();
}

/* 25.12: в волшебном режиме над героем на пропуске-крестраже не нимб, а дуга из золотых звёзд */
function magicAura(g,px,py,pw,ph,rad){g.save();rr(g,px,py,pw,ph,rad);g.clip();const cx=px+pw/2,cy=py+ph*.2,R=pw*.42;
  const st=(x,y,r)=>{g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x,y,x+r,y);g.quadraticCurveTo(x,y,x,y+r);g.quadraticCurveTo(x,y,x-r,y);g.quadraticCurveTo(x,y,x,y-r);g.fill();};
  g.shadowColor='#ffe27a';g.shadowBlur=18;
  for(let i=0;i<7;i++){const a=Math.PI*(1.12+i*.76/6),x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R*.55+R*.3,r=(i===3?17:i%2?9:12)*(pw/270);g.fillStyle=i%2?'#fff6cf':'#ffd34d';st(x,y,r);}
  g.shadowBlur=0;g.fillStyle='rgba(255,246,207,.9)';for(let k=0;k<10;k++){const a=Math.PI*(1.1+k*.08),x=cx+Math.cos(a)*R*1.08,y=cy+Math.sin(a)*R*.6+R*.3;g.beginPath();g.arc(x,y,1.8*(pw/270),0,7);g.fill();}
  g.restore();}
/* 28.12: имя спонсора по частям своими цветами (например GRU + фиолетовое VPN, как в логотипе рекламодателя) */
function spName(g,sp,x,y,col){if(!sp.parts){g.fillStyle=col;g.fillText(sp.name,x,y);return;}g.textAlign='left';for(const [tx,c] of sp.parts){g.fillStyle=c||col;g.fillText(tx,x,y);x+=g.measureText(tx).width;}}
/* ---------- Талон 920×1520 ---------- */
function drawTicketCard(g,t,photo){
  const W=920,H=1520;
  const gv=t.gold?(root.GR_GOLDV||t.goldv||0):0;if(VIP2[gv]){drawVipCard(g,t,photo,(root.GR_MAGIC&&root.GR_MAGIC_VIP&&root.GR_MAGIC_VIP[gv])||VIP2[gv]);return;}
  /* 25.12: в волшебном режиме обычный и классический талон в красках школы магии (палитра меняется только на время рисования) */
  const MS=root.GR_MAGIC&&root.GR_MAGIC_SCHOOL&&!(t.gold&&GOLDV[gv])?root.GR_MAGIC_SCHOOL:null;
  if(MS&&!t._ms){const o=Object.assign({},C);Object.assign(C,MS.C);try{drawTicketCard(g,Object.assign({},t,{_ms:1}),photo);}finally{Object.assign(C,o);}return;}
  const V=t.gold?GOLDV[gv]||null:null;const PL=!!t.gold&&gv===9;
  const lab=(x,y,s)=>{if(V){g.fillStyle=V.lab;g.font=F.text(600,22);g.textAlign='left';g.textBaseline='alphabetic';g.fillText(s.toUpperCase(),x,y);}else label(g,x,y,s);};
  g.save();
  // тень
  g.save();g.shadowColor='rgba(5,15,35,.35)';g.shadowBlur=40;g.shadowOffsetY=18;rr(g,0,0,W,H,28);fill(g,V?V.paper:C.paper);g.restore();
  g.save();rr(g,0,0,W,H,28);g.clip();
  if(V&&V.paper2){const pg=g.createLinearGradient(0,0,W,H);pg.addColorStop(0,V.paper);pg.addColorStop(1,V.paper2);g.fillStyle=pg;g.fillRect(0,0,W,H);}
  drawGuilloche(g,0,0,W,H,V?V.guil:(MS?MS.guil:'#9fb0c8'),V?V.guilA:.16,hash(t.code)%9);if(MS&&MS.paper)MS.paper(g,W,H,t);
  if(V&&V.stars){g.save();g.globalAlpha=.16;const r=rng(hash(t.code+'s'));for(let i=0;i<26;i++)sparkle(g,30+r()*(W-60),220+r()*(H-260),6+r()*10,'#b0821f');g.restore();}
  if(V&&V.confetti){const r=rng(hash(t.code+'c'));const cols=['#d4a53a','#c4232c','#e8c564','#8e141b'];g.save();g.globalAlpha=.5;for(let i=0;i<40;i++){g.save();g.translate(20+r()*(W-40),210+r()*(H-240));g.rotate(r()*Math.PI);g.fillStyle=cols[i%4];g.fillRect(-7,-3,14,6);g.restore();}g.restore();
    g.save();g.globalAlpha=.55;for(let i=0;i<10;i++)sparkle(g,40+r()*(W-80),230+r()*(H-280),8+r()*10,'#d4a53a');g.restore();}
  // шапка
  if(V){const hg=g.createLinearGradient(0,0,W,172);hg.addColorStop(0,V.head);hg.addColorStop(1,V.head2||V.head);g.fillStyle=hg;}else g.fillStyle=C.navy;
  g.fillRect(0,0,W,172);drawGuilloche(g,0,0,W,172,V?V.headGuil:'#ffffff',V?.12:.08,3);if(MS&&MS.head)MS.head(g,W);
  if(V){g.fillStyle=goldGrad(g,0,166,W,172);g.fillRect(0,166,W,6);}
  drawEmblem(g,98,86,58,V?V.emb:{color:'#ffffff',bg:C.navy,accent:'#e0444b'});
  g.fillStyle=V?goldGrad(g,176,40,520,90):'#ffffff';g.textAlign='left';g.textBaseline='alphabetic';g.font=F.display(50);g.fillText('ГОСРАССТРЕЛ',176,88);
  g.font=F.text(600,22);g.fillStyle=V?V.sub:'#b9c6dc';g.fillText(V?'Единый портал очередей · VIP-обслуживание':'Единый портал очередей · запись на 1 января 2027',178,124);
  {const pl=(typeof window!=='undefined'&&(window.GR_PARTNER_FOR?window.GR_PARTNER_FOR(t):window.GR_PARTNER))||null;if(pl){g.textAlign='right';
    g.globalAlpha=.75;g.fillStyle='#b9c6dc';g.font=F.text(600,15);g.fillText('ПАРТНЁР ОЧЕРЕДИ',W-48,28);g.globalAlpha=1;
    const nm=pl.name||'LinguaLex';g.fillStyle='#ffffff';g.font=F.text(800,32);g.fillText(nm,W-48,64);const tw=g.measureText(nm).width;
    if(pl.mark){pl.mark(g,W-48-tw-12-52,38,52);}
    else if(pl.dark&&pl.dark.naturalWidth){const lh=52,lw=lh*pl.dark.naturalWidth/pl.dark.naturalHeight;g.drawImage(pl.dark,W-48-tw-12-lw,38,lw,lh);}
    g.fillStyle=pl.accent||'#F68C50';g.font=F.text(700,16);g.fillText(pl.site||'lingualex.app',W-48,88);
    g.fillStyle=pl.stripBg||'#fdeee3';g.fillRect(0,172,W,30);g.fillStyle=pl.accent||'#F68C50';g.fillRect(0,172,W,3);
    g.textAlign='center';g.fillStyle=pl.stripInk||'#b8541f';g.font=F.text(700,18);g.fillText(pl.strip||'Последнее слово можно сказать и на английском · LinguaLex',W/2,194);g.textAlign='left';}}
  g.restore();
  // номер
  const GOLD='#b0821f';
  if(V){
    g.fillStyle=V.accent;g.font=F.text(800,22);g.textAlign='left';g.fillText('VIP · ОСОБЫЙ ТАЛОН · ВНЕ ОЧЕРЕДИ',56,236);
    g.font=F.mono(150);g.fillStyle=V.num==='gold'?goldGrad(g,48,250,560,380,V!==GOLDV[2]):V.num==='red'?'#b0181f':V.num;g.fillText(t.number,48,378);
    if(V.vip==='seal')drawVip(g,V,W-56-190,250,190,150);else drawVip(g,V,W-56-200,262,200,96);
    g.textAlign='right';g.fillStyle=V.lab;g.font=F.text(700,22);g.fillText(V.vip==='seal'?'':'ОКНО № 1',W-56,394);
    g.textAlign='left';g.fillStyle=V.accent;g.font=F.text(700,24);g.fillText('★ ВЫДАН В ЧАС ОСОБЫХ ТАЛОНОВ'+(t.goldDay?' · '+t.goldDay:''),56,416);
  }else{
    if(t.gold&&!PL){g.fillStyle=GOLD;g.font=F.text(800,22);g.textAlign='left';g.fillText(t.res?'ПРОПУСК НА ВОСКРЕШЕНИЕ · ВНЕ ОЧЕРЕДИ':t.nores?'VIP-ТАЛОН НА РАССТРЕЛ · ВНЕ ОЧЕРЕДИ':'ОСОБЫЙ ТАЛОН · ВНЕ ОЧЕРЕДИ',56,236);}else label(g,56,236,t.family>1?'Семейный электронный талон ('+Math.min(7,Math.floor(t.family))+' чел.)':'Электронный талон');
    g.fillStyle=t.gold&&!PL?GOLD:C.navy;g.font=F.mono(150);g.textAlign='left';g.fillText(t.number,48,378);
    g.textAlign='right';g.fillStyle=C.gray;g.font=F.text(600,22);g.fillText('ОКНО',W-56,236);g.fillStyle=C.red;g.font=F.display(120);g.fillText(String(t.window||1),W-56,378);
    if(PL){g.textAlign='left';g.fillStyle=C.red;g.font=F.text(700,24);g.fillText(t.res?'★ ВОСКРЕШЕНИЕ 7 ЯНВАРЯ 2027':'★ РАССТРЕЛ 1 ЯНВАРЯ 2027',56,416);}
    else if(t.gold){g.textAlign='left';g.fillStyle=GOLD;g.font=F.text(700,24);g.fillText(t.res?'★ ВОСКРЕШЕНИЕ 7 ЯНВАРЯ 2027':t.nores?'★ РАССТРЕЛ 1 ЯНВАРЯ · БЕЗ ОЧЕРЕДИ':'★ ВЫДАН В ЧАС ОСОБЫХ ТАЛОНОВ'+(t.goldDay?' · '+t.goldDay:''),56,416);}
    else if(t.lucky){g.textAlign='left';g.fillStyle=C.gold;g.font=F.text(700,24);g.fillText('★ СЧАСТЛИВЫЙ НОМЕР',56,416);}
  }
  // разделитель
  sep(g,448,W,false,undefined,V&&V.sep);
  // фото
  const px=56,py=490,pw=300,ph=400;
  g.save();rr(g,px,py,pw,ph,14);g.clip();
  if(photo){g.drawImage(photo,px,py,pw,ph);}else{g.fillStyle=(HEROES[t.hero]||HEROES[0]).bg;g.fillRect(px,py,pw,ph);drawHero(g,px+pw/2,py+ph/2,ph,t.hero,{round:0});}
  g.restore();g.strokeStyle=V?V.sep:C.line;g.lineWidth=V?4:2;rr(g,px,py,pw,ph,14);g.stroke();
  if(photo&&root.GR_MAGIC&&root.GR_MAGIC_PHOTOHAT)root.GR_MAGIC_PHOTOHAT(g,px,py,pw,ph);else if(t.res&&root.GR_MAGIC){magicAura(g,px,py,pw,ph,14);}else if(t.res){g.save();rr(g,px,py,pw,ph,14);g.clip();const hx=px+pw/2,hy=py+30;g.shadowColor='#ffe27a';g.shadowBlur=26;g.lineWidth=11;g.strokeStyle='rgba(255,226,122,.95)';
    g.beginPath();g.ellipse(hx,hy,88,19,0,0,Math.PI*2);g.stroke();g.shadowBlur=0;g.lineWidth=4;g.strokeStyle='#fff6cf';g.beginPath();g.ellipse(hx,hy,88,19,0,0,Math.PI*2);g.stroke();g.restore();}
  if(t.res&&resCountry(t)){const fw2=104,fh2=70;g.save();g.translate(px+pw-fw2/2+4,py+ph-fh2/2+4);g.rotate(-.08);g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=14;g.shadowOffsetY=5;g.fillStyle='#fff';g.fillRect(-fw2/2-6,-fh2/2-6,fw2+12,fh2+12);g.shadowColor='transparent';drawFlag(g,t.resc,-fw2/2,-fh2/2,fw2,fh2);g.restore();}
  // уголки фото 3×4
  g.strokeStyle=V?V.corner:C.navy;g.lineWidth=4;for(const [x,y,sx,sy] of [[px-10,py-10,1,1],[px+pw+10,py-10,-1,1],[px-10,py+ph+10,1,-1],[px+pw+10,py+ph+10,-1,-1]]){g.beginPath();g.moveTo(x,y+sy*30);g.lineTo(x,y);g.lineTo(x+sx*30,y);g.stroke();}
  // поля
  const fx=396,fw=W-fx-56;let y=520;
  const hero=HEROES[t.hero]||HEROES[0];
  const famN=t.family>1?Math.min(7,Math.floor(t.family)):0;const famTag=famN?' (+'+(famN-1)+' чел. по доверенности)':'';const catName=hero.name+(famN?' (семейная заявка)':'');const rows=t.gold&&t.res?[['Заявитель',(t.name||'Гражданин без очереди')+(t.city?', '+t.city:'')+famTag],['Категория',catName],['Место воскрешения',resCountry(t)?resCountry(t).n:resPick(t).p],['Воскрешение','7 января 2027, '+t.time+' МСК']]
    :t.gold&&t.nores&&!PL?[['Заявитель',(t.name||'Гражданин без очереди')+(t.city?', '+t.city:'')+famTag],['Категория',catName],['Место проведения',venueName()],['Приём',t.date+', '+t.time+' МСК']]
    :[['Заявитель',(t.name||'Гражданин без очереди')+(t.city?', '+t.city:'')+famTag],['Категория',catName],['Причина обращения',t.reason||REASONS[0]],['Дата и время приёма',t.date+', '+t.time+' МСК']];
  for(const [k,v] of rows){lab(fx,y,k);g.fillStyle=V?V.ink:C.ink;g.font=F.text(700,30);g.textAlign='left';const lines=wrap(g,v,fw).slice(0,2);if(lines.length===1){fitFont(g,v,fw,30,s=>F.text(700,s),20);}lines.forEach((l,i)=>g.fillText(l,fx,y+38+i*36));y+=38+lines.length*36+26;}
  const rsm=t.gold&&t.res&&resCountry(t);const sx=rsm?px+96:photo?px+104:px+pw/2+6,sy=photo?py+ph-44:py+ph-62,sw=rsm?176:photo?200:240,sh=rsm?78:photo?84:100;if(t.draft)drawStamp(g,sx,sy,sw,sh,-.14,'ОБРАЗЕЦ','НЕ ДЕЙСТВИТЕЛЕН','#6b7686');else if(V)drawStamp(g,sx,sy,sw,sh,-.14,'VIP','ВНЕ ОЧЕРЕДИ',V.stamp,V.stampBg);else if(PL)drawStamp(g,sx,sy,sw,sh,-.14,'ЗАПИСАН',t.res?'НА ВОСКРЕШЕНИЕ':'В ОЧЕРЕДЬ');else if(t.gold)drawStamp(g,sx,sy,sw,sh,-.14,'ВНЕ ОЧЕРЕДИ',t.res?'ВОСКРЕШЕНИЕ':t.nores?'VIP-ТАЛОН':'ОСОБЫЙ ТАЛОН',GOLD);else drawStamp(g,sx,sy,sw,sh,-.14,'ЗАПИСАН','В ОЧЕРЕДЬ');if(famN)drawStamp(g,W-165,455,210,64,.08,'СЕМЕЙНЫЙ','ПО ДОВЕРЕННОСТИ ('+famN+' ЧЕЛ.)',C.navy);
  // разделитель с вырезами
  sep(g,936,W,true,undefined,V&&V.sep);
  // статистика
  const ahVal=famN?Number(t.ahead)*famN:t.ahead;lab(56,1000,famN?'Перед вами · семья: '+famN+' чел.':(t.refs>0?'Перед вами · друзей: '+t.refs:'Перед вами'));g.fillStyle=V?V.ink:C.navy;g.font=F.display(64);g.textAlign='left';fitFont(g,spaced(ahVal)+' чел.',470,64,F.display,30);g.fillText(spaced(ahVal)+' чел.',56,1072);
  lab(560,1000,'Ожидание');g.fillStyle=V?V.ink:C.navy;const wt=t.wait||'∞ дней';fitFont(g,wt,W-560-56,64,F.display,28);g.fillText(wt,560,1072);
  // цитата
  g.fillStyle=V?(V.quote||V.ink):'#3b4a60';g.font=F.text(600,30);let qt=t.gold&&!(PL&&!t.res)?(t.res?(resCountry(t)?resCountry(t).q:resPick(t).q).replace(/^«|»$/g,''):'Перед вами только кот из МФЦ. Он только спросить.'):(t.quote>=0&&QUOTES[t.quote])||hero.joke;if(PL&&/очеред|перв/i.test(qt))qt=(t.quote>=0&&QUOTES[t.quote])||hero.joke;const ql=wrap(g,'«'+qt+'»',W-112).slice(0,2);ql.forEach((l,i)=>g.fillText(l,56,1142+i*40));
  // штрихкод и QR
  barcode(g,56,1250,560,110,t.code,V?V.bar:C.ink);
  g.fillStyle=V?V.ink:C.ink;g.font=F.mono(26);g.textAlign='left';g.fillText('КОД ПРОВЕРКИ  '+t.code,56,1398);
  g.fillStyle='#ffffff';rr(g,676,1222,188,188,10);fill(g,'#ffffff');qr(g,688,1234,164);
  g.fillStyle=V?V.lab:C.gray;g.font=F.text(600,18);g.textAlign='center';g.fillText('Сканируйте, чтобы занять',770,1434);
  {const sp=(typeof window!=='undefined'&&window.GR_SPONSOR)||null;if(sp&&sp.inCard){ // спонсор очереди: строка под штрихкодом (sp.label — своя подпись, sp.fit — логотип без обрезки; 28.12 GRUVPN «При поддержке»)
    let x=92;if(sp.img&&sp.img.naturalWidth){if(sp.fit){const r=sp.img.naturalWidth/sp.img.naturalHeight;g.drawImage(sp.img,56,1410,32*r,32);x=56+32*r+10;}else{g.save();rr(g,56,1410,32,32,8);g.clip();g.drawImage(sp.img,56,1410,32,32);g.restore();x=98;}}
    g.textAlign='left';g.fillStyle=V?V.lab:C.gray;g.font=F.text(600,17);const k=sp.label||'Спонсор очереди: ';g.fillText(k,x,1433);const kw=g.measureText(k).width;
    g.font=F.text(800,sp.parts?20:17);spName(g,sp,x+kw+2,1433,V?V.ink:C.ink);}}
  // подвал
  g.fillStyle=V?V.sep:C.line;g.fillRect(56,1452,W-112,2);
  g.textAlign='left';g.fillStyle=V?V.foot:C.navy;g.font=F.text(700,24);g.fillText('gosrasstrel-queue.web.app',56,1490);
  g.textAlign='right';g.fillStyle=V?V.lab:C.gray;g.font=F.text(400,18);g.fillText('Сатирический проект. Не госуслуга.',W-56,1484);g.fillText('* Процедура проводится хлопушкой.',W-56,1506);
  if(V){g.save();rr(g,0,0,W,H,28);g.clip();g.strokeStyle=goldGrad(g,0,0,W,H);g.lineWidth=V.border==='double'?10:12;rr(g,5,5,W-10,H-10,24);g.stroke();
    if(V.border==='double'){g.lineWidth=3;rr(g,20,20,W-40,H-40,16);g.stroke();}g.restore();}
  else if(t.gold&&!PL){g.strokeStyle=GOLD;g.lineWidth=8;rr(g,4,4,W-8,H-8,26);g.stroke();}
  g.restore();
}
function sep(g,y,W,notch,hole='#17335f',col){g.save();g.strokeStyle=col||'#b8c1cf';g.lineWidth=3;g.setLineDash([14,10]);g.beginPath();g.moveTo(notch?44:56,y);g.lineTo(W-(notch?44:56),y);g.stroke();g.restore();if(notch){circle(g,0,y,26,hole);circle(g,W,y,26,hole);}}

/* ---------- Фон и форматы ---------- */
function drawBackdrop(g,W,H){
  const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#0d1f3c');gr.addColorStop(1,'#1c3b6b');g.fillStyle=gr;g.fillRect(0,0,W,H);
  drawGuilloche(g,0,0,W,H,'#8fb0e0',.1,5);
  g.save();g.globalAlpha=.06;for(let i=0;i<6;i++)drawEmblem(g,(i%3)*W/2.2+120,Math.floor(i/3)*H/1.6+260,150,{color:'#ffffff',bg:'#0d1f3c',accent:'#ffffff',ring:false});g.restore();
}
function renderTicket(make,t,photo,format='story'){
  const W=1080,H=format==='story'?1920:1350;const cv=make(W,H);const g=cv.getContext('2d');
  drawBackdrop(g,W,H);
  if(format==='story'){
    {const PLs=!!t.gold&&(root.GR_GOLDV||t.goldv)===9;const hd=t.gold?(t.res?(resCountry(t)?(resCountry(t).any?resCountry(t).h:'Воскресну '+resCountry(t).v):PLs?'Вернусь 7 января':resPick(t).h):PLs?'Я в очереди':'Я вне очереди'):(t.family>1?'Мы в очереди ('+t.family+' чел.)':'Я в очереди');g.fillStyle=t.gold?'#f1cf72':'#ffffff';g.textAlign='center';fitFont(g,root.GRT?root.GRT(hd):hd,W-80,76,F.display,40);g.fillText(hd,W/2,150);}
    g.fillStyle='#9fb6da';g.font=F.text(600,32);g.fillText(t.gold?(t.res?((root.GR_GOLDV||t.goldv)===9?'Пропуск на воскрешение 7 января':'VIP-пропуск на воскрешение 7 января'):t.nores?((root.GR_GOLDV||t.goldv)===9?'Талон на расстрел 1 января':'VIP-талон на расстрел 1 января · без очереди'):'Особый талон · раздают в 20:00 МСК'):'Запись на 1 января 2027 · талон получен',W/2,206);
    g.save();g.translate(80,262);drawTicketCard(g,t,photo);g.restore();
    {const sp=(typeof window!=='undefined'&&window.GR_SPONSOR)||null;if(sp&&sp.story){g.font=F.text(700,24);const tx='Спонсор очереди · '+sp.name;const tw=g.measureText(tx).width,ls=34,x0=W/2-(tw+ls+12)/2;
      if(sp.img&&sp.img.naturalWidth){g.save();rr(g,x0,1794,ls,ls,7);g.clip();g.drawImage(sp.img,x0,1794,ls,ls);g.restore();}
      g.fillStyle='#c9d6ec';g.textAlign='left';g.fillText(tx,x0+ls+12,1819);g.textAlign='center';}}
    g.fillStyle='#ffffff';g.font=F.text(700,34);g.fillText('Займи очередь: gosrasstrel-queue.web.app',W/2,1868);
  }else{
    const s=.835;g.save();g.translate((W-920*s)/2,(H-1520*s)/2+4);g.scale(s,s);drawTicketCard(g,t,photo);g.restore();
  }
  return cv;
}

/* ---------- Номера ---------- */
function newCode(randBytes){const a='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';return Array.from(randBytes(8),x=>a[x&31]).join('').replace(/^(.{4})/,'$1-');}
function newNumber(rand){const lucky=rand()<.12;const n=lucky?67:1+Math.floor(rand()*9998);const series='РАСТЕЛ'[Math.floor(rand()*6)];return {number:series+'-'+String(n).padStart(4,'0'),lucky};}
/* ---------- Личные данные талона: у каждого свои ---------- */
const WAITS=['∞ дней','2 года 7 мес.','67 минут','до 2016','после обеда','29 лет','до весны','5 минут*','3 ставки ЦБ','24 часа','до GTA 7','1 пятилетка','вечность','до зарплаты','до лета','ещё чуть-чуть','17 лет','до понедельника','1 сезон сериала','до звонка','до прямой линии','до конца бэкрумс','пока тает Байкал'];
const QUOTES=['Ваш номер скоро объявят. Наверное.','Перед вами занял очередь кот. Он только спросить.','Очередь движется. Иногда в вашу сторону.','Окно откроется сразу после обеда. Обед до марта.','Вас обогнала бабушка с авоськой. Дважды.','Талон действителен при наличии терпения.','Номер в очереди уточняйте в домовом чате.','Ожидайте приглашения на табло. Табло на обновлении.','Мобильный интернет для ожидания не нужен. Его всё равно нет.','Сохраните талон. Через год будет ещё смешнее.','Вы в белом списке ожидающих. Временно.','Приём по живой очереди. Живой, но уставшей.','Можно. А зачем?','Следующий! Нет, не вы.','Ваше обращение очень важно для нас. Ожидайте.','Сикс-севен. Просто сикс-севен.','Вот такие дела, собачка. Ждём.','Возьмите телефон: вас вызывают. Нет, показалось.','Пингвин ушёл в горы. Его место в очереди свободно.','Талон проверен модераторами. Запрещённого не найдено, кроме надежды.'];
const SMALL=[1,2,3,7,13,42,67,404,666,2016,2027];
function personal(code){const r=rng(hash('gr:'+code));const k=r();let ahead;
  if(k<.12)ahead=SMALL[Math.floor(r()*SMALL.length)];
  else if(k<.3)ahead=100+Math.floor(r()*9900);
  else if(k<.55)ahead=10000+Math.floor(r()*990000);
  else ahead=1000000+Math.floor(r()*145500000);
  const wait=WAITS[Math.floor(r()*WAITS.length)];
  const win=1+Math.floor(r()*40);
  const quote=r()<.45?-1:Math.floor(r()*QUOTES.length);
  return {ahead,wait,window:win,quote};}
function aheadCount(now){const epoch=Date.UTC(2026,11,1);return 146150000+Math.floor((now-epoch)/1000*0.7);}

root.GR={GOLDV,VIP2,RES_C,RES_ALL,resCountry,drawFlag,flagLoad,flagCode,RES_Q,RES_S,RES_P,RES_H,resPick,QR,WAITS,QUOTES,personal,C,F,HEROES,HERO_GROUPS,REASONS,hash,rng,drawEmblem,drawGuilloche,drawHero,processPhoto,drawStamp,drawTicketCard,drawBackdrop,renderTicket,newCode,newNumber,aheadCount,spaced,wrap,fitFont,barcode,qr};
})(typeof window!=='undefined'?window:globalThis);
