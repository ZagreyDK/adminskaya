const defense=(()=>{
const pads=[[193,148],[53,83],[193,252],[376,91],[376,309],[553,200],[285,200],[466,200],[551,35],[551,359]];
const path=[[38,200],[111,200],[111,84],[283,84],[283,132],[466,132],[466,84],[641,84],[641,200],[728,200]];
const distances=[0],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
for(let i=1;i<path.length;i++)distances.push(distances[i-1]+dist(path[i],path[i-1]));
const length=distances.at(-1);
function point(pos,lane=0){
  if(lane){const [x,y]=point(pos);return [x,400-y]}
  for(let i=1;i<path.length;i++)if(pos<=distances[i]){
    const f=Math.max(0,(pos-distances[i-1])/(distances[i]-distances[i-1]));
    return path[i-1].map((v,n)=>v+(path[i][n]-v)*f)
  }
  return path.at(-1)
}
const towers=[
  ['Firewall',500,148,'#ffb451','Огонь по одной цели'],
  ['Анти-DDoS',1200,143,'#78abff','Урон по группе пакетов'],
  ['Антивирус',900,160,'#75f5a4','Двойной урон по вирусам'],
  ['Фильтр',700,136,'#59e8fa','Замедляет пакеты в зоне'],
  ['Анализатор',1400,169,'#c396ff','Усиливает соседние башни'],
  ['Облачная защита',3500,1000,'#ff97ce','Бьёт по всему сектору']
];
const foes=[
  ['DDoS','#ff606d',20,48],['Вирус','#be88ff',71,36],
  ['Спам','#ffcf54',28,54],['Ботнет','#ff9457',43,46],['Шифровальщик','#f34e99',430,32]
];
const times=[30,130,230,330,430],branches=['Мощность','Скорость'];
const d=()=>state.defense;
// IDs 0–29 stay permanent across old saves, transfers and mid-wave expansion.
// Optional server-room sockets append in pairs without renumbering a tower.
const extensions=[[187,355],[187,35]];
const sector=i=>i<30?Math.floor(i/10):Math.floor((i-30)/2);
const pad=i=>i<30?pads[i%10]:extensions[i%2];
const area=n=>[...pads.map((_,j)=>n*10+j),...extensions.slice(0,dc.extraPads(n)).map((_,j)=>30+n*2+j)];
const valid=i=>Number.isInteger(i)&&i>=0&&sector(i)<countSites()&&(i<30||i%2<dc.extraPads(sector(i)));
const fieldStart=length*.34,fieldEnd=length*.62;
const unlocked=i=>i>=10||i<6?1:i<8?2:3;

const zone=e=>e.zone||0;

const health=n=>n?d().health[n]:d().hp;
const healths=()=>companies.slice(0,countSites()).map((_,n)=>d()?health(n):100);
// A reboot restores live HP only. Older saves provide HP and the breach count per site.
const bonusHealths=()=>healths().map((hp,n)=>Math.max(0,Math.min(hp,100-(d()?.damage?.[n]||0))));
const minimum=()=>Math.min(...healths());
let zoom=-1,moving=-1;
function expand(){
  const g=d();
  g.health??=[100,100,100];
  const prior=g.sectors??Math.min(3,Math.floor(g.slots.length/10));
  if(prior<3&&countSites()===3)arrivalPending=true;
  if(countSites()<3){arrivalPending=false;joinAt=-1}
  for(let n=prior;n<countSites();n++){
    const row=Array(10).fill(null);
    const lv=loadLevel()>=19?5:loadLevel()>=12?4:3;
    for(const i of [3,4])row[i]={...baseTower(i===3?0:1,0),level:lv,branch:1};
    g.slots.splice(n*10,10,...row)
  }
  g.sectors=countSites();
  for(let n=0;n<countSites();n++){
    if(dc.extraPads(n))while(g.slots.length<32+n*2)g.slots.push(null)
  }
  if(!valid(slot))slot=0;
  zoom=moving=inspect=-1
}
function autoSurge(w,live){
  if(w.pad!=null)return;
  const i=hired(4),worker=state.career.staff[i];
  if(!worker||noc.busy(i)||!canWork(worker,i))return;
  const target=live.filter(e=>e.pos>length*.26&&(worker.zone==null||worker.zone<0||worker.zone===zone(e))).sort((a,b)=>b.hp-a.hp)[0];
  if(!target)return;
  const index=d().slots.findIndex((t,k)=>t&&!support(t)&&sector(k)===zone(target)&&inZone(k,target));
  if(index<0)return;
  worker.worked=true;w.pad=index;w.over=24;
  event('Лев · авторазгон '+companies[zone(target)].tag+' · площадка '+two(index+1))
}
const baseTower=(kind,paid)=>({kind,paid,level:1,branch:-1,cd:0});
const cost=t=>[0,400,800,1500,3600][t.level];
const sale=t=>Math.floor(t.paid*9/10);
const support=t=>t.kind===3||t.kind===4;
const rank=t=>d().systems[t.kind].rank;
const hot=t=>d().wave?.over>0&&d().slots[d().wave.pad]===t;
const splash=t=>76+rank(t)*17;
const radius=t=>(hot(t)?42:0)+(t.kind===3?rank(t)*16:0)+towers[t.kind][2]+(t.level-1)*6+(support(t)&&t.branch===1?52:0);
const boost=t=>(hot(t)?18:0)+(t.kind===4?8*rank(t):0)+[0,25,32,40,50,60][t.level]+(t.branch===0?18:0);
const power=t=>Math.round((1+rank(t)*[.22,0,.18,0,0,.10][t.kind])*(hot(t)?1.65:1)*[0,10,18,32,55,100][t.level]*[1.2,.9,2,0,0,t.level<4?2.4:2][t.kind]*(t.branch===0?1.55:1));
const period=t=>[4,6,6,0,0,5][t.kind]-(t.branch===1?2:0);
const waveNo=()=>d().count+(d().wave?0:1);
const active=()=>!!d()?.wave;
const danger=()=>!!d()&&(minimum()<=35||active()&&d().wave.units.some(e=>e.pos>length*.80||e.kind===4&&e.pos>length*.5));

let slot=0,hover=-1,lastTick=0,painted=0;
function event(text,type='info'){
  const g=d();
  g.note=text;log('Кибероборона',text,type);
}
function credit(amount){
  d().income+=amount;state.career.fund+=amount
}
function debit(amount){
  if(available()<amount||state.min>=540)return false;
  d().spent+=amount;state.career.fund-=amount;return true
}
function init(){
  if(!d()){
    state.defense={count:0,dayWave:0,day:0,hp:100,slots:pads.map((_,i)=>i===3?baseTower(0,0):null),
      auto:false,factory:false,autoBuild:false,wave:null,income:0,spent:0,leaks:0,wins:0,note:'',kills:0};
    slot=0;hover=-1;
  }
  const g=d();
  expand();
  if(!g.damage)g.damage=healths().map((hp,i)=>{
    const count=countSites()===1?g.leaks||0:state.contracts?.[i]?.leaks||0;
    // Any reset consumes at least 100 HP, even when the previous boss overkilled.
    return count*10>100-hp?100:100-hp
  });
  if(!g.systems){
    g.systems=towers.map(()=>({rank:0,xp:0}));g.chips=0;
    // v0.8 used one route of 1286 pixels. Retain the completed fraction.
    if(g.wave){
      const w=g.wave;
      w.engaged=[];w.fx=[];w.level=loadLevel();
      for(const e of w.units){e.pos*=length/1286;e.prev=e.pos;e.lane=0}
    }
  }
  if(g.day===state.day||state.career.paid===state.day)return;
  g.day=state.day;g.dayWave=0;g.income=g.spent=g.leaks=g.wins=g.kills=0;
  g.hp=100;g.health=[100,100,100];g.damage=[0,0,0];g.wave=null;g.partial=state.min>0;
  if(g.partial){
    // Migration mid-shift never simulates past waves.
    g.dayWave=times.filter(t=>t<=state.min).length;
    g.count+=g.dayWave;
  }
  credit(workGrant());
  event('Компания выделила '+money(workGrant())+' на смену.'+(state.day===2||state.day===3?' Открыты ещё две площадки.':''),'ok')
}
function settle(){
  const g=d();
  if(!g||g.day!==state.day)return null;
  const clean=!g.partial&&g.wins===5&&!g.leaks?750:0;
  const grant=state.day%5===0?3000:0;
  credit(clean+grant);
  if(clean||grant)event('Премии отдела +'+money(clean+grant),'ok');
  return {income:g.income,spent:g.spent,wins:g.wins,leaks:g.leaks,clean,grant}
}
function receipt(x){
  const r=x.defense;
  return r?'<small>Оборона · волн без прорыва '+r.wins+'/5 · пропущено '+r.leaks+'</small><small>Поступления отдела +'+money(r.income)+' · расходы −'+money(r.spent)+'</small>'+
   (r.clean||r.grant?'<small>В том числе премии · '+money(r.clean+r.grant)+'</small>':''):''
}
function schedule(){
  const g=d();
  if(!g||g.dayWave>=5||g.wave)return null;
  return Math.max(state.min+1,times[g.dayWave])
}
function addEvent(events){
  const next=schedule();
  if(next!=null)events.push([next,'Волна '+waveNo()]);
  else if(active()&&tab==='security')events.push([state.min+5,'Оборона · 5 мин'])
}
function plan(n){
  const kind=(n-1)%5;
  const number=[7,5,10,12,8][kind]+Math.round(13*intensity());
  const types=Array.from({length:number},(_,i)=>kind===4?(i%2?3:0):kind===3?(i%3?3:0):kind===2?(i%3?2:0):kind===1?(i%2?1:0):0);
  if(kind===4)types.splice(Math.floor(number/2),0,4);
  return types
}
function laneFor(n,i){
  const phase=(n-1)%5;
  if(loadLevel()<5&&phase<2)return phase;
  return phase===3?Math.floor(i/3)%2:(i+phase)%2
}
// Keep slow, legible openings. Late waves release bot clusters together.
function releaseAt(kind,i,total,z,heat){
  const shift=kind===3&&heat>.5?-(i%3)*1.15:0;
  return Math.max(0,Math.floor(i*76/total+shift))+z*3
}
function start(){
  const g=d();
  if(!g||g.wave||g.dayWave>=5||state.min>=480)return;
  inspect=-1;
  const n=++g.count,types=plan(n);
  g.dayWave++;
  const h=intensity(),scale=(1+4*h+23*h*h)*(1+.075*((n-1)%5));
  g.wave={n,level:loadLevel(),engaged:[],clock:0,escaped:0,hits:0,freeze:0,shield:0,used:[],fx:[],bySite:[0,0,0],units:companies.slice(0,countSites()).flatMap((c,z)=>types.map((kind,i)=>{
    kind=waveType(kind,i,z);
    const hp=Math.round(foes[kind][2]*scale*(z?.83:1));
    return {kind,zone:z,lane:laneFor(n,i+z),hp,max:hp,pos:0,prev:0,delay:releaseAt(kind,i,types.length,z,h),id:i+z*100}
  }))};
  for(const t of g.slots)if(t)t.cd=0;
  event('Волна '+n+' · '+foes[(n-1)%5][0]+(n%5===0?' · босс на линии!':''));tell(g.note);
}
function inZone(i,e){return sector(i)===zone(e)&&dist(pad(i),point(e.pos,e.lane))<=radius(d().slots[i])}
function amp(i){
  let amount=0;
  d().slots.forEach((t,k)=>{if(t?.kind===4&&k!==i&&sector(k)===sector(i)&&dist(pad(i),pad(k))<=radius(t))amount=Math.max(amount,boost(t))});
  return amount
}
function effect(w,e,color,source=-1,ring=0){
  w.fx.push({zone:zone(e),source,at:point(e.pos,e.lane),color,ring,time:w.clock});
}
function skillUse(k){
  const w=d().wave;
  if(!w||w.used.includes(k))return;
  w.used.push(k);
  if(k===0)w.freeze=24;
  if(k===1)w.shield=3;
  event(k?'Щит поглотит до трёх пакетов.':'Поле остановки · 6 минут.')
}
function breach(w,e){
  if(w.shield>0){w.shield--;effect(w,e,'#79ffed',-1,36);return}
  const g=d();
  g.leaks++;w.escaped++;
  const n=zone(e);
  w.bySite??=[0,0,0];w.bySite[n]++;
  if(state.contracts?.[n])state.contracts[n].leaks++;
  const hit=e.kind===4?40:10,left=Math.max(0,health(n)-hit);
  g.damage[n]=(g.damage[n]||0)+hit;
  if(n)g.health[n]=left||100;else g.hp=left||100;
  if(w.bySite[n]===1||e.kind===4){
    const type=n&&e.kind===4?(n===1?'offlines10':'offlines12'):['offlines2','offlines3','offlines6','offlines4','restorefile'][e.kind];
    const notes=['Портал взял отгул. Заявления на отгул тоже оформляются на портале.','На сетевом диске пропало всё, кроме надежды.','Почта ушла в отпуск без автоответчика.','Принтер отказался участвовать в происходящем.','Смету требуют вернуть из вчерашнего дня. Желательно вместе с курсом валют.'];
    if(n)notes[4]=n===1?'Склад потерял адреса палет.':'Завод потерял план выпуска.';
    const created=addTicket(type);
    const q=created?state.queue.at(-1):localQueue().find(x=>x.id===type);
    if(q)q.wave=w.n;
    event('Прорыв · '+firm().tag+' · '+(q?'№'+q.n+' · ':'')+notes[e.kind],'bad');tell(g.note);
    changeStress(4)
  }
  if(!left){
    changeStress(10);
    event('Аварийный перезапуск. Кот назначен временным админом. Стресс +10.','bad');tell(g.note)
  }
}
function upgrade(i,branch=-1){
  const t=d().slots[i];
  if(!t||t.level===5||t.level===2&&![0,1].includes(branch))return;
  const price=cost(t);
  if(!debit(price))return;
  t.level++;t.paid+=price;if(t.level===3)t.branch=branch;
  event(towers[t.kind][0]+' · уровень '+t.level+' · −'+money(price))
}
function finish(){
  const g=d(),w=g.wave;
  const reward=w.escaped?0:Math.min(500,150+(w.n-1)*25);
  if(reward){g.wins++;credit(reward)}
  const earned=(reward?1:0)+(+w.boss||0);
  g.chips+=earned;
  for(const kind of w.engaged)g.systems[kind].xp++;
  g.wave=null;inspect=-1;
  const amount=reward+(+w.boss||0)*1500;
  event('Волна '+w.n+(w.escaped?' · прорывов '+w.escaped:' отражена')+(w.boss?' · боссов побеждено '+(+w.boss):'')+(amount?' · +'+money(amount):'')+(earned?' · +'+earned+' ◆':'')+(w.engaged.length?' · +1 XP системам ('+w.engaged.length+')':''),w.escaped?'bad':'ok');
  tell(g.note);
  if(g.autoBuild){
    const i=g.slots.map((_,i)=>i).filter(i=>{const t=g.slots[i];return t&&t.level<5&&t.level!==2&&cost(t)<=available()-900})
      .sort((a,b)=>cost(g.slots[a])-cost(g.slots[b]))[0];
    if(i!=null)upgrade(i)
  }
}
function step(){
  const g=d(),w=g.wave;
  const engage=k=>{if(!w.engaged.includes(k))w.engaged.push(k)};
  const live=w.units.filter(e=>e.delay<=w.clock);
  autoSurge(w,live);
  if(g.auto){
    if(live.some(e=>e.pos>length*.52))skillUse(0);
    if(live.some(e=>e.pos>length*.81))skillUse(1)
  }
  g.slots.forEach((t,i)=>{
    if(!t||support(t))return;
    if(t.cd>0)t.cd--;
    if(t.cd)return;
    const targets=live.filter(e=>e.hp>0&&inZone(i,e)).sort((a,b)=>b.pos-a.pos);
    const e=t.heavy?targets.sort((a,b)=>b.hp-a.hp)[0]:t.kind===2?targets.find(e=>e.kind===1)||targets[0]:targets[0];
    if(!e)return;
    engage(t.kind);
    if(amp(i))engage(4);
    effect(w,e,towers[t.kind][3],i,t.kind===1?splash(t):0);t.cd=period(t);
    const damage=Math.round(power(t)*(1+amp(i)/100));
    const affected=t.kind===1?live.filter(a=>zone(a)===zone(e)&&a.hp>0&&dist(point(a.pos,a.lane),point(e.pos,e.lane))<=splash(t)):[e];
    for(const a of affected){
      a.hp-=Math.round(damage*(a.kind===1&&t.kind===2?2:a.kind===2&&t.kind===0?1.5:1));
      if(a.hp<=0){
        g.kills++;w.hits++;effect(w,a,foes[a.kind][1],-1,17);
        if(a.kind===4){credit(1500);w.boss=(+w.boss||0)+1;event('Босс повержен · +1 500 ₽','ok')}
      }
    }
  });
  for(const e of live){
    if(e.hp<=0||w.freeze>0)continue;
    let slow=0;
    g.slots.forEach((t,i)=>{if(t?.kind===3&&inZone(i,e)){engage(3);slow=Math.max(slow,Math.min(hot(t)?58:48,boost(t)*.77))}});
    const zoneSlow=e.pos>=fieldStart&&e.pos<fieldEnd?dc.slow(zone(e)):0;
    e.pos+=foes[e.kind][3]*(1-slow/100)*(1-zoneSlow/100)/4;
    if(e.pos>=length){atSite(zone(e),()=>breach(w,e));e.hp=0}
  }
  w.units=w.units.filter(e=>e.hp>0);
  if(w.freeze>0)w.freeze--;
  if(w.over>0)w.over--;
  w.clock++;
  if(!w.units.length)finish()
}
function minute(){
  const g=d();if(!g)return false;
  if(!g.wave&&g.dayWave<5&&state.min>=times[g.dayWave]){start();lastTick=performance.now();return true}
  if(!g.wave)return false;
  lastTick=performance.now();
  const w=g.wave,leaks=g.leaks,used=w.used.length;
  w.fx=[];for(const e of w.units)e.prev=e.pos;
  for(let i=0;i<4&&g.wave;i++)step();
  return tab==='security'||!g.wave||leaks!==g.leaks||w.used.length!==used
}
// The same vector silhouettes identify each system in the catalog and in combat.
// Local coordinates are centered in a 32 × 32 square.
const shapes=[
  ['M1 -15C3 -7 12 -5 11 4Q10 14 0 14Q-11 13 -11 4Q-11 0 -7 -6L-5 -2Q1 -7 1 -15Z','M0 13Q-7 11 -3 4L-1 6L2 -1Q10 9 0 13Z'],
  ['M0 -14L13 -7V6L0 14L-13 6V-7Z','M2 -11L-8 2H-1L-3 11L8 -3H1Z'],
  ['M0 -14Q5 -10 12 -10V-2Q12 8 0 14Q-12 8 -12 -2V-10Q-6 -10 0 -14Z','M-2 -7H2V-3H7V2H2V7H-2V2H-7V-3H-2Z'],
  ['M0 -14L14 -7L0 0L-14 -7ZM-14 0L-10 -2L0 3L10 -2L14 0L0 7ZM-14 7L-10 5L0 10L10 5L14 7L0 14Z','M0 -10L6 -7L0 -4L-6 -7Z'],
  ['M-12 -2A10 10 0 1 1 6 4L14 11L10 15L2 7A10 10 0 0 1 -12 -2Z','M-8 -2A6 6 0 1 0 4 -2A6 6 0 1 0 -8 -2Z','M-8 -2H-5L-3 -5L-1 1L0 -2H4'],
  ['M-9 10A6 6 0 0 1 -10 -2A9 9 0 0 1 8 -4A7 7 0 0 1 9 10Z','M-2 7V1H-7L0 -6L7 1H2V7Z'],
  ['M-15 -8L-11 -10H3L7 -7V7L3 10H-11L-15 8ZM9 -7L15 0L9 7Z','M-11 -5L-6 -2V2L-11 2ZM3 -5L-2 -2V2H3Z'],
  ['M-2 -14H2L3 -9L7 -7L11 -10L14 -7L10 -3L10 3L14 7L11 10L7 7L3 9L2 14H-2L-3 9L-7 7L-11 10L-14 7L-10 3L-10 -3L-14 -7L-11 -10L-7 -7L-3 -9Z','M-7 -3L-2 -1V3H-6ZM7 -3L2 -1V3H6Z'],
  ['M-12 -10H12Q15 -10 15 -7V7Q15 10 12 10H-12Q-15 10 -15 7V-7Q-15 -10 -12 -10Z','M-13 -7L0 0L13 -7V-4L0 5L-13 -4Z'],
  ['M-2 -14H2V-8H8Q12 -8 12 -4V-2H15V5H12V6Q12 10 8 10H-8Q-12 10 -12 6V5H-15V-2H-12V-4Q-12 -8 -8 -8H-2Z','M-8 -4H8V4H-8Z','M-4 -1V1M4 -1V1'],
  ['M-14 -13L-7 -8L0 -15L7 -8L14 -13L12 3L6 7V13H-6V7L-12 3Z','M-9 -5L-2 -2V2H-8ZM9 -5L2 -2V2H8ZM-3 6H-1V12H-3ZM1 6H3V12H1Z']
];
const glyphs=shapes.map(shape=>shape.map(s=>new Path2D(s)));
function emblem(i,color){
  const [outside,inside,detail]=shapes[i];
  return '<svg class="tdEmblem" width="28" height="28" viewBox="-18 -18 36 36" aria-hidden="true"><path d="'+outside+'" stroke="#191d3a" stroke-linejoin="round" stroke-width="2.4" fill="'+color+'"/><path d="'+inside+'" fill="#20284c"/>'+(detail?'<path d="'+detail+'" stroke="'+color+'" stroke-width="2.4" fill="none"/>':'')+'</svg>'
}
const icons=towers.map((t,i)=>emblem(i,t[3]));
const enemyIcons=foes.map((f,i)=>emblem(i+6,f[1]));

const mw=1280,mh=814;
const metro=()=>countSites()===3&&zoom<0;
let arrivalPending=false,joinAt=-1;
// Same projection for road, overlay, pointer targets, packets and tower fire.
// Mirroring preserves lane lengths and the sector's original hit simulation.
function iso(n,[x,y]){
  return [640+(n===1?1:-1)*.70*(828-x+y-200),407+(n===2?1:-1)*.38*(828-x-y+200)]
}
const backgrounds=new Map();
const TAU=Math.PI*2;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function draw(canvas,now){
  const g=d(),w=g.wave,c=canvas.getContext('2d'),wide=countSites()>1;
  const city=metro(),sections=visibleZones(),width=city?mw:wide?1040:768,height=city?mh:wide?310:400,rows=city?1:sections.length;
  const scale=wide?1.5:2,still=freezeArt||reducedMotion.matches;
  if(canvas.width!==width*scale||canvas.height!==height*rows*scale){
    canvas.width=width*scale;canvas.height=height*rows*scale;
  }
  c.setTransform(scale,0,0,scale,0,0);
  c.imageSmoothingEnabled=true;c.lineCap='round';c.lineJoin='round';
  const time=still?0:now/1000;
  const frame=still||!speed||dlg.open?1:Math.min(1,(now-lastTick)*speed/2000);
  const mid=height/2,entrance=wide?46:39,hub=wide?950:718;
  const map=([x,y])=>wide?[mapX(x),mapY(y)]:[x,y];
  const front=wide?858:673,lanes=['#5ce4ff','#ffae62'];
  function fade(y,h,...colors){
    const fill=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v));return fill
  }
  function box(x,y,a,b,color,r=0){
    c.fillStyle=color;
    if(!r)return c.fillRect(x,y,a,b);
    c.beginPath();c.roundRect(x,y,a,b,r);c.fill()
  }
  function line(points,color,size=1,fill=false){
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
    if(fill){c.closePath();c.fillStyle=color;c.fill()}
    else{c.strokeStyle=color;c.lineWidth=size;c.stroke()}
  }
  function disc(x,y,r,color,size=0,start=0,end=TAU){
    c.beginPath();c.arc(x,y,r,start,end);
    if(size){c.strokeStyle=color;c.lineWidth=size;c.stroke()}else{c.fillStyle=color;c.fill()}
  }
  function light(x,y,r,color){
    const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,color.slice(0,7)+'00');box(x-r,y-r,2*r,2*r,a)
  }
  function text(label,x,y,color,size=14){
    c.font='600 '+size+'px Rubik, sans-serif';c.textAlign='center';c.fillStyle=color;c.fillText(localText(label),x,y)
  }
  function glyph(i,x,y,s,col){
    const [rim,core,detail]=glyphs[i];
    c.save();c.translate(x,y);c.scale(s,s);
    c.lineWidth=4;c.strokeStyle='#10122c';c.stroke(rim);
    c.fillStyle=fade(-14,28,'#fffef9',col,col);c.fill(rim);
    c.fillStyle='#192342';c.fill(core);
    if(detail){c.strokeStyle=col;c.lineWidth=2.1;c.stroke(detail)}
    c.restore()
  }
  // Lit windows, cranes and flues are painted once, independently of the simulation RNG.
  function backdrop(n){
    let seed=339+7*n;
    const rnd=k=>(seed=seed*16807%2147483647)/2147483647*k;
    const [sky,haze,mist,far,near]=[
      ['#0c1948','#553492','#ff90a0','#523165','#141b42'],
      ['#05274b','#1c7587','#8af1d1','#146175','#07293f'],
      ['#30204f','#aa546a','#ffb464','#813f5b','#2d1f42']
    ][n];
    box(0,0,width,height,fade(0,height*.64,sky,haze,mist));
    for(let i=0;i<130;i++)disc(rnd(width),rnd(mid),.28+rnd(.82),'#fff9e6a8');
    const sx=wide?[481,705,469][n]:677,sy=wide?63:74;
    light(sx,sy,140,mist+'8f');disc(sx,sy,wide?34:43,fade(sy-36,76,'#fffbd7',mist));
    for(let y=sy+8;y<sy+43;y+=7)box(sx-44,y,88,2,haze+'4f');
    for(let j=0;j<20;j++)box(rnd(width),24+rnd(mid*.75),20+rnd(150),1+rnd(6),'#fff1c329',6);
    for(let k=0;k<2;k++){
      const points=[[0,height]];
      for(let x=0;x<width+100;x+=34)points.push([x,mid*(.42+.27*k)+rnd(mid*.38)]);
      points.push([width,height]);line(points,k?far+'79':far+'43',1,true)
    }
    if(n===1){
      for(const [x,y,z] of [[292,47,1],[761,78,-1]]){
        const rope=(a,b,u=2)=>line([a,b],far,u);
        rope([x,y],[x,mid+60],8);rope([x-25*z,y+28],[x+101*z,y+28],6);
        rope([x,y],[x+90*z,y+28]);rope([x,y],[x-24*z,y+28]);
        rope([x+65*z,y+28],[x+65*z,y+82],1);
        box(x+65*z-16,y+81,32,14,far);box(x-10,y+30,20,16,far,2);
        for(let j=0;j<4;j++)box(x-8+j*4,y+33,2,6,'#ebd299')
      }
    }
    if(n===2)for(const x of [247,269,602,630,668]){
      const y=50+rnd(55);
      line([[x-11,mid+48],[x-6,y],[x+6,y],[x+11,mid+48]],far,1,true);
      for(let j=0;j<3;j++)box(x-6,y+4+j*10,12,4,'#de989e');
      for(let j=0;j<7;j++)disc(x+2+j*9,y-9-j*5,9+j,'#fff0d916');
    }
    for(let l=0;l<3;l++)for(let x=-15;x<width;){
      const size=19+rnd(48),roof=mid*(.52+.34*l)+rnd(mid*.54);
      const side=[far,near,'#0c122d'][l],fill=fade(roof,height-roof,side,sky);
      box(x,roof,size,height-roof,fill);box(x+size*.7,roof,size*.3,height-roof,'#05092655');
      box(x,roof,size,1,mist+'80');box(x+4,roof-5,size*.55,5,side);
      if(rnd(2)<1){
        const ax=x+11,ay=roof-12-rnd(21);
        line([[ax,roof],[ax,ay]],side,2);disc(ax,ay,1.8,'#ff738f');light(ax,ay,8,'#ff609c82')
      }
      if(rnd(3)<1)box(x+size-4,roof+3,1.5,size*1.6,mist+'a0');
      const pane=2+rnd(6);
      for(let xx=x+4;xx<x+size*.7-3;xx+=pane+3)for(let y=roof+6;y<height;y+=8)
        if(rnd(5)<2)box(xx,y,pane,3.8,['#ffce988a','#addcff7a','#fdbdff64'][Math.floor(rnd(3))],.8);
      x+=size+1
    }
    box(0,0,width,height,fade(0,height,'#0a083400','#160c2a15','#09103474'));
    const road=(p,col,w)=>{
      line(p.map(([x,y])=>[x,y+6]),'#060d2a99',w+5);
      line(p,'#080e28',w+6);line(p,col,w);line(p,'#142146',w-4);line(p,col+'20',w-10);
      c.setLineDash([1,8]);line(p,col+'56',2.4);c.setLineDash([])
    };
    for(let lane=0;lane<2;lane++){
      const route=path.slice(1,-1).map(([x,y])=>map([x,lane?400-y:y]));
      road(route,lanes[lane],wide?23:28)
    }
    const a=map([111,200]),b=map([641,200]);
    road([[entrance,mid],a],'#c4a4ff',23);road([b,[front+24,mid]],'#c4a4ff',23);
    for(let [x,y] of [a,b]){
      disc(x,y,12,'#101735');disc(x,y,8,'#d7baff',1.8);disc(x,y,3,'#efe7ff')
    }
    if(wide){
      box(0,0,92,height,'#091535b8');box(0,0,width,3,tones[n]);
      line([[entrance,0],[entrance,height]],'#454969',12);line([[entrance,0],[entrance,height]],'#101a38',9);
      box(front,0,width-front,height,fade(0,height,'#171a3d','#101631'));box(front,0,width-front,3,tones[n]);box(front,3,1,height,'#5b577d')
    }
  }

  function endpoints(n,hp,units){
    const info=companies[n],hue=tones[n],safe=hp>35?'#5effca':'#ff8297',sz=wide?1.18:.82;
    if(wide)for(let y=(time*37)%26;y<height;y+=26)box(entrance-2,y,4,8,hue,2);
    light(entrance,mid,72,'#ff315eca');
    disc(entrance,mid,30,'#341738');
    for(let i=0;i<3;i++){
      const spin=time*(i%2?.55:-.45);
      for(let j=0;j<4;j++)disc(entrance,mid,17+6*i,['#ff5275','#ff8d8a','#f571ad'][i],2.7,spin+j*1.57,spin+j*1.57+1.23)
    }
    glyph(6,entrance,mid,1,'#ff709a');
    box(entrance-34,mid+37,68,22,'#1c1738e6',8);
    text(wide?'0'+(n+1):'Интернет',entrance,mid+53,'#ffdfec',wide?15:12);
    light(hub,mid,wide?110:74,safe+'55');
    c.save();c.translate(hub,mid);c.scale(sz,sz);
    for(const [x,z] of [[-32,3],[32,3],[0,5]]){
      const y=-z*8,b=z*16;
      box(x-17,y-5,34,b+12,'#101632',4);
      box(x-15,y-4,30,b+8,fade(y,b,'#c7daff','#5b74a3'),3);
      for(let j=0;j<z;j++){
        const top=y+j*16;
        box(x-13,top,26,14,'#0e1532',2);
        for(let i=0;i<4;i++)box(x-10+i*3,top+4,1.5,6,'#727fbe',1);
        disc(x+8,top+7,2.1,(Math.floor(time*2)+j+x)%4?safe:'#6e7299')
      }
      box(x-14,y+b+1,28,2,safe,1)
    }
    if(w?.shield){
      disc(0,0,66,'#89f4ff1a');disc(0,0,65,'#82ffeb',2);
      disc(0,0,68,'#ffffffc0',3,time,time+.8)
    }
    c.restore();
    if(wide){
      text(info.tag,hub,35,hue,21);text(info.domain,hub,57,'#dadbf6',15);
      text(hp+'%',hub,235,safe,22);
      box(hub-65,245,130,7,'#393951',4);box(hub-65,245,1.3*hp,7,safe,4);
      text(w?'Целей · '+units.length:'Сервер '+(n+1),hub,282,'#cbcdf2',16)
    }else{
      box(hub-37,mid+52,74,25,'#101633e6',9);text('Серверы',hub,mid+69,'#dfffee',14)
    }
  }
  function platform(index,x,y){
    const t=g.slots[index],picked=slot===index,locked=state.day<unlocked(index);
    const col=t?towers[t.kind][3]:locked?'#8a92b1':'#bdd3fc';
    const accent=picked?'#fff092':col;
    c.save();c.translate(x,y);if(wide)c.scale(.86,.86);
    if(t&&!support(t)){
      const aim=w?.fx.findLast(f=>f.source===index);
      const target=aim&&map(aim.at);
      const theta=target?Math.atan2(target[1]-y,target[0]-x):Math.PI+Math.sin(time*.7+index)*1.8;
      c.save();c.rotate(theta);
      for(const offset of t.level>=4?[-5,5]:[0]){
        box(21,offset-5,19,10,'#0c1735',3);
        box(23,offset-3,15,6,'#a8b8d6',2);
        box(26,offset-2,11,4,col,1);
        if(aim)light(39,offset,16,col+'e6')
      }
      c.restore()
    }
    if(picked||t&&hot(t)){
      const radius=34+Math.sin(time*3);
      light(0,0,54,'#ffdd7956');
      for(let j=0;j<4;j++){
        const a=j*TAU/4+(t&&hot(t)?time*1.3:.36);
        disc(0,0,radius,'#fff5b1',3,a,a+.84)
      }
    }
    disc(0,5,30,'#060b22');disc(0,3,29,t?col+'b8':'#565989');
    disc(0,1,29,fade(-28,56,'#afb4d5','#222642','#596299'));
    disc(0,0,27,'#0e1630');disc(0,0,25.5,accent,picked?3:1.6);
    disc(0,0,23,fade(-22,44,'#36416d','#151b3d'));
    if(!t){
      if(locked){
        disc(0,-6,6,col,3,Math.PI,TAU);box(-9,-7,18,14,col,3);disc(0,-1,2.4,'#1c2349');
        box(-24,10,48,16,'#0e1434',6);text('День '+unlocked(index),0,22,'#e1e9ff',11)
      }else if(moving>=0)text('+'+two(index+1),0,5,'#90ffe1',15);
      else{
        box(-10,-2,20,4,accent,2);box(-2,-10,4,20,accent,2);
        for(let i=0;i<4;i++)disc(0,0,19,accent+'73',1.8,i*1.57+.52,i*1.57+1.05)
      }
    }else{
      light(0,-4,36,col+'8b');
      if(t.level>1)for(const side of [-1,1]){
        const a=side>0?-.44:Math.PI-.44;
        disc(0,0,24,'#0c1128',7,a,a+.88);disc(0,0,24,col,3,a,a+.88);
        if(t.level>=4)disc(0,0,30,col,2,a,a+.88)
      }
      glyph(t.kind,0,-4+Math.sin(time*2+index)*1.3,1.14,col);
      box(-18,13,36,9,'#0d1330',4);
      for(let j=0;j<5;j++)box(-14+j*6,15,4,5,j<t.level?col:'#3e4766',1.3);
      if(t.branch>=0){
        disc(21,-20,8,'#12162e');text(t.branch?'»':'◆',21,-16,'#fff2a1',13)
      }
      if(t.level===5)disc(0,0,30,col,1.3);
    }
    c.restore()
  }
  function flashes(n,project=map){
    for(const f of w.fx){
      if(zone(f)!==n)continue;
      const p=still||!speed||dlg.open ? .32 : Math.max(0,(frame-(f.time-w.clock+4)/6)*1.7);
      if(p>=1)continue;
      const [x,y]=project(f.at),col=f.color;
      c.globalAlpha=1-p;
      if(f.source>=0){
        const [u,v]=project(pad(f.source)),ray=[[u,v],[x,y]];
        if(g.slots[f.source]?.kind===1){
          for(let j=1;j<8;j++){
            const t=j/8,a=Math.sin(j*17.53+f.time*8+time*16)*.064;
            ray.splice(j,0,[u+(x-u)*t+(y-v)*a,v+(y-v)*t-(x-u)*a])
          }
        }
        light(u,v,31,col+'b0');line(ray,col+'35',10);line(ray,col,3.8);line(ray,'#fffef3',1.5);
        const t=Math.min(1,p*2.7);
        disc(u+(x-u)*t,v+(y-v)*t,3.3,'#ffffff');light(x,y,28,col+'cf')
      }
      if(f.ring){
        c.save();c.translate(x,y);if(wide)c.scale(1,.71);
        const r=Math.max(2,f.ring*p);
        disc(0,0,r,col+'19');disc(0,0,r,col,2.4);disc(0,0,r*.78,'#fff6',1);
        c.restore()
      }
      for(let j=0;j<7;j++){
        const r=p*(22+j*3),dx=Math.cos(j*2.7),dy=Math.sin(j*2.7);
        line([[x+dx*r,y+dy*r],[x+dx*(r+4),y+dy*(r+4)]],j%2?'#fff':col,2)
      }
      c.globalAlpha=1
    }
  }
  function slowRoad(n,project){
    if(!dc.slow(n))return;
    for(let lane=0;lane<2;lane++){
      const points=[];
      for(let j=fieldStart;j<=fieldEnd;j+=5)points.push(project(point(j,lane)));
      line(points,'#86ffee55',city?22:26);
      line(points,'#47fff552',city?16:21);
      c.save();c.lineCap="butt";c.setLineDash([2.5,9]);c.lineDashOffset=-time*8;
      line(points,'#bfffff',city?11:18);c.restore();
      if(city)continue;
      const [x,y]=project(point((fieldStart+fieldEnd)/2,lane));
      box(x-22,y-9,44,18,'#09233bdd',5);
      text('−'+dc.slow(n)+'%',x,y+5,'#8effff',13)
    }
  }
  function metropolis(){
    if(arrivalPending){arrivalPending=false;joinAt=now}
    const begin=still||joinAt<0?1:Math.min(1,(now-joinAt)/2300);
    const tint=['#aa97ff','#43f4dc','#ffb363'];
    const diamond=(x,y,r)=>[[x-r,y],[x,y-r*.54],[x+r,y],[x,y+r*.54]];
    const facet=(p,col)=>line(p,col,1,true);
    function block(x,y,r,h,top,l,rgt,edge){
      const [a,b,z,d]=diamond(x,y-h,r);
      facet([a,d,[x,y+r*.54],[x-r,y]],l);
      facet([d,z,[x+r,y],[x,y+r*.54]],rgt);
      facet([a,b,z,d],top);
      if(edge)line([a,b,z,d,a],edge,1.3)
    }
    function ellipse(x,y,r,b,fill,stroke,size=2){
      c.beginPath();c.ellipse(x,y,r,b,0,0,TAU);
      if(fill){c.fillStyle=fill;c.fill()}
      if(stroke){c.lineWidth=size;c.strokeStyle=stroke;c.stroke()}
    }
    let seed=60701;
    const random=(max=1)=>(seed=seed*16807%2147483647)/2147483647*max;
    function tower(x,y,r,h,col){
      const top=y-h;
      block(x,y,r,h,'#23345b',fade(top,h,'#1c3465','#0d173a'),fade(top,h,'#0e1d49','#07102c'),col+'64');
      for(const side of [-1,1]){
        for(let i=4;i<r-2;i+=6){
          const xx=x+side*i,ty=top+(r-i)*.54;
          for(let yy=ty+5;yy<ty+h-7;yy+=7)if(random()<.55){
            line([[xx,yy],[xx+side*2.7,yy-1.6]],random()<.16?'#ffcd8887':col+(side>0?'86':'4f'),2.6)
          }
        }
        if(h>35){
          const yy=top+r*.54;
          line([[x,yy+5],[x+r*side,top+5]],col+'75',2);
          box(x+(r-1)*side,top,1,h*.67,col+'81')
        }
      }
      if(h>45){
        block(x,top,r*.5,6,'#213566','#101733','#0c1530',col+'70');
        if(random()>.55){
          const t=top-16-random(27);
          line([[x,top-6],[x,t]],'#8da4ca',1.8);
          light(x,t,10,'#ff315080');disc(x,t,2,'#ff6081')
        }
      }
    }
    function cityBase(){
      box(0,0,mw,mh,fade(0,mh,'#0b1134','#162952','#121137'));
      for(let i=-24;i<25;i++){
        const a=i*85;
        for(const x of [-1,1]){
          const pair=[[a,0],[a+mh*1.842*x,mh]];
          if(i%3===0){line(pair,'#070d24',13);line(pair,'#637fc650',8)}
          line(pair,'#9ccfff24',1)
        }
      }
      // Underpasses, apartment roofs and communication pylons in the negative space.
      for(let i=0;i<23;i++){
        for(let j=-1;j<11;j++){
          const x=j*143+(i%2)*71+16,y=i*39;
          const col=['#7bafff','#ac7bff','#5395ef','#3adfff','#fa77cf'][Math.floor(random(5))];
          const h=7+random(52)+((x>845&&y>544||x<125||x>1160)?random(55):0);
          tower(x,y,21+random(30),h,col)
        }
      }
      box(0,0,mw,mh,fade(0,mh,'#27144254','#060b23a8','#1313383f'));
      light(111,146,431,'#733cff60');light(1108,159,407,'#10c6e14a');light(219,745,470,'#ff5a472b');
      // Raised districts, stepped plinths and suspended dual-lane routes.
      for(let n=0;n<3;n++){
        const cast=p=>iso(n,p),color=tint[n];
        const poly=[[-14,35],[35,-13],[549,-13],[684,110],[707,188],[683,292],[553,413],[41,413],[-14,354]].map(cast);
        poly.push(poly[0]);
        for(let y=21;y>0;y-=3)facet(poly.map(([u,v])=>[u,v+y]),y>15?'#060d29':y===15?color+'a5':'#19294e');
        facet(poly,['#231e4b','#10354a','#352540'][n]);
        line(poly,color+'3e',7);line(poly,color+'bd',1.7);
        c.save();c.clip();
        for(let a=0;a<760;a+=34)line([cast([a,0]),cast([a,400])],color+'1c');
        for(let a=0;a<410;a+=34)line([cast([0,a]),cast([760,a])],color+'1c');
        for(let j=0;j<68;j++){
          const x=random(690),y=random(400),b=8+random(53);
          line([cast([x,y]),cast([x+b,y]),cast([x+b,y+32])],color+'27',1);
          disc(...cast([x,y]),2,color+'42')
        }
        c.restore();
        for(const [a,b] of [[265,36],[345,31],[455,48],[290,357],[440,346],[125,198],[665,200]]){
          const [x,y]=cast([a,b]);
          block(x,y,23,9,'#354370','#182448','#09112b',color+'60');
          block(x,y-9,16,6,'#24365c','#10152e','#171e3f',color+'a9');
          line([[x-8,y-15],[x+8,y-15]],color+'99',2)
        }
        for(const run of [path.slice(1,-1),path.slice(1,-1).map(([a,b])=>[a,400-b]),path.slice(0,2),path.slice(-2)]){
          const r=run.map(cast);
          line(r.map(([x,y])=>[x,y+8]),'#070c20',32);
          line(r,'#060c24',32);
          line(r,color+'6b',28);
          line(r,color,24);
          line(r,'#0d1738',21);
          line(r,color+'24',16);
          c.setLineDash([1,8]);line(r,color+'65',3);c.setLineDash([])
        }
        for(const v of [111,641]){
          const [x,y]=cast([v,200]);ellipse(x,y,18,11,'#181e41',color);ellipse(x,y,8,5,color)
        }
      }
      // Off-sector skyline, ducts and antenna arrays around the datacenter.
      for(let y=0;y<4;y++)for(let x=0;x<5;x++){
        const xx=700+x*112+y*54,yy=574+y*66+x*19;
        tower(xx,yy,37+random(18),47+random(80),['#34e7ec','#ab8bff','#72aefa','#ec79b6'][y])
      }
      for(const [x,y,r,h] of [[640,160,52,71],[640,201,35,49],[605,174,19,32],[667,172,26,34],[77,410,62,69],[125,423,26,46],[1155,433,44,59],[1221,463,41,108]]){
        tower(x,y,r,h,'#7dc5ff')
      }
    }
    const key='metro';
    if(!backgrounds.has(key)){
      cityBase();
      const bg=document.createElement('canvas');bg.width=canvas.width;bg.height=canvas.height;
      bg.getContext('2d').drawImage(canvas,0,0);backgrounds.set(key,bg)
    }else c.drawImage(backgrounds.get(key),0,0,mw,mh);
    // Evening air traffic above the skyline. No random calls in the animation loop.
    for(let i=0;i<19;i++){
      const [a,b,u,v]=[[323,-10,596,131],[950,-10,676,131],[660,654,956,481],
        [626,757,1030,541],[261,811,510,676],[1204,8,1290,51],[26,350,189,439]][i%7];
      const p=((time*(.052+.012*(i%4))+i*.61)%1),x=a+(u-a)*p,y=b+(v-b)*p;
      const col=i%3?'#7edaff':'#ffc378';
      line([[x,y],[x+(a-u)*.058,y+(b-v)*.058]],col+'75',1.8);
      light(x,y,10,col+'99');disc(x,y,1.9,'#fffae5')
    }
    function server(){
      const night=minimum()<=35;
      const col=night?'#ff425f':'#65ffee',glow=.67+.32*Math.sin(time*(night?9:2));
      light(640,388,136,col+'ad');
      block(640,417,101,12,'#243862','#192040','#121735','#6886ce');
      block(640,406,93,13,'#27385d','#232543','#171f43',col);
      for(const [n,x,y] of [[0,605,393],[1,675,393],[2,640,414]]){
        const hue=health(n)<=35?'#ff466e':tint[n],h=n===2?62:87;
        block(x,y,35,h,'#455789',fade(y-h,h,'#546ba7','#1b2b56'),fade(y-h,h,'#1f3557','#152045'),hue);
        for(let i=0;i<h-8;i+=10){
          for(let side of [-1,1]){
            const a=y-h+22+i;
            const beam=(k,l,t,w)=>line([[x+side*k,a-.54*k],[x+side*l,a-.54*l]],t,w);
            beam(3,31,'#0b122c',7);beam(6,23,'#688ec3',1.2);
            beam(26,28,(Math.floor(time*5)+i/10+n)%6?hue:'#57628b',3)
          }
        }
        block(x,y-h,27,6,'#203355','#151e43','#0c1631',hue);
        const yy=y-h-6;
        facet(diamond(x,yy,19),hue);light(x,yy,42,hue+'89');facet(diamond(x,yy,9),'#f8fffb');
        c.globalAlpha=glow*.54;block(x,yy,16,26,'#ffffff15',hue+'57',hue+'34');c.globalAlpha=1
      }
      if(w?.shield||night||begin<1){
        c.save();c.translate(640,375);c.scale(1,.83);
        disc(0,0,112,col+'20');disc(0,0,111,col,2);
        for(let j=0;j<4;j++)disc(0,0,116,col,4,time*1.7+j*1.57,time*1.7+j*1.57+.63);
        c.restore()
      }
      box(597,440,86,27,'#0a142dfa',7);text('ЦОД',640,460,col,20)
    }
    for(let n=0;n<3;n++){
      const cast=p=>iso(n,p),color=tint[n];
      const [x,y]=cast([38,200]);
      light(x,y,65,'#fe235aa8');ellipse(x,y,38,19,'#35133d','#ff4b78');
      for(let j=0;j<3;j++){
        const a=time*(j%2?1:-1);
        for(let k=0;k<4;k++)disc(x,y-12,22+5*j,['#ffbd90','#fd7b95','#ff467c'][j],2,a+k*1.57,a+k*1.57+1.12)
      }
      glyph(6,x,y-12,1.3,'#ff5376');
      for(let lane=0;lane<2;lane++){
        for(let j=(time*37)%77;j<length;j+=77){
          if(lane&&(j<73||j>length-87))continue;
          const [x,y]=cast(point(j,lane)),[u,v]=cast(point(j+5,lane));
          c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));
          light(0,0,12,color+'93');line([[-4,-3],[2,0],[-4,3]],w?.freeze?'#fff':color,2.4);c.restore()
        }
        if(begin<1){
          const v=Math.max(0,Math.min(1,begin*1.9-.18*n));
          const p=Array.from({length:Math.ceil(v*66)},(_,i)=>cast(point(i*length/66,lane)));
          line(p,color+'63',34);line(p,'#fffeee',3);
          light(...cast(point(v*length,lane)),65,'#fff9eaad')
        }
      }
      slowRoad(n,cast)
    }
    server();
    for(const n of sections){
      const x=n===1?1200:80,y=n===2?780:34;
      const col=tint[n],bar=x-69;
      box(bar-1,y-22,140,34,col+'9f',10);
      box(bar,y-21,138,32,'#09162efa',10);
      text('0'+(n+1)+' · '+companies[n].tag,x,y+1,col,17);
      if(dc.slow(n)){
        const [u,v]=[[386,107],[894,107],[386,707]][n];
        box(u-47,v-11,94,23,'#0e2038f7',7);text('QOS  −25%',u,v+6,'#a5fff6',16)
      }
    }
    const over=canvas.parentElement.querySelector('.tdPad:hover,.tdPad:focus-visible');
    const choose=over?+over.dataset.do.split('-')[1]:slot;
    const selection=g.slots[choose]||hover>=0&&baseTower(hover,0);
    if(selection){
      const n=sector(choose),[x,y]=iso(n,pad(choose)),r=radius(selection),col=towers[selection.kind][3];
      if(r<800){
        c.save();c.setLineDash([7,5]);c.lineDashOffset=-time*10;
        ellipse(x,y,r*.99,r*.537,col+'1b',col+'a2');c.restore()
      }
      // Exact coverage along both lanes, including whole-sector cloud support.
      for(let lane=0;lane<2;lane++){
        let points=[];
        for(let j=0;j<length+5;j+=5){
          const p=point(j,lane);
          if(dist(p,pad(choose))<=r&&j<length)points.push(iso(n,p));
          else if(points.length){
            line(points,col+'68',13);line(points,'#fffddd99',2);points=[]
          }
        }
      }
    }
    const turrets=sections.flatMap(n=>area(n)).map(i=>[i,...iso(sector(i),pad(i))]);
    for(const [i,x,y] of turrets){
      const t=g.slots[i];
      if(t?.kind!==4)continue;
      for(const [k,u,v] of turrets)if(sector(i)===sector(k)&&g.slots[k]&&!support(g.slots[k])&&dist(pad(k),pad(i))<=radius(t)){
        c.save();c.setLineDash([2,6]);c.lineDashOffset=-time*10;
        line([[x,y-8],[u,v-8]],'#d79aff',2.4);c.restore()
      }
    }
    function turret(i,x,y){
      const t=g.slots[i],n=sector(i),picked=i===choose,pulse=t&&hot(t);
      const col=t?towers[t.kind][3]:tint[n],glow=picked||pulse?'#fff5b0':col;
      ellipse(x,y+5,28,15,'#070b26bb');
      ellipse(x,y,25,14,'#12162e',glow,2);
      ellipse(x,y-4,24,13,'#30456e','#849ccc',1.4);
      if(picked||pulse||i>=30){
        light(x,y-8,43,glow+'95');
        c.save();c.setLineDash([15,8]);c.lineDashOffset=-time*16;
        ellipse(x,y,31,18,glow+'24',glow,2.6);c.restore()
      }
      if(!t){
        ellipse(x,y-5,21,11,'#101937',glow+'99',1.4);
        if(moving>=0)text('+'+two(i+1),x,y,'#96ffe3',14);
        else{box(x-10,y-7.5,20,5,glow,2.4);box(x-2.5,y-15,5,20,glow,2.4)}
        return
      }
      const top=y-13;
      const aim=w?.fx.findLast(f=>f.source===i);
      const target=aim&&iso(n,aim.at);
      const theta=target?Math.atan2(target[1]-top,target[0]-x):Math.sin(time*.7+i)*1.38+Math.PI*(n!==1);
      const ux=Math.cos(theta),uy=Math.sin(theta);
      ellipse(x,top,22,18,'#182341',col);
      if(!support(t)){
        for(const offset of t.level>=4?[-4,4]:[0]){
          const p=[[x-uy*offset,top+ux*offset],[x-uy*offset+ux*29,top+ux*offset+uy*29]];
          line(p,'#090f28',8);line(p,'#8192ba',4.5);line(p,col,2.4);
          if(aim)light(...p[1],16,col+'e6')
        }
      }else ellipse(x,top,26,9+4*Math.sin(time*3),null,col,1.7);
      light(x,top,30,col+'72');glyph(t.kind,x,top-1,1.12,col);
      box(x-17,y+3,34,8,'#080e28',4);
      for(let j=0;j<5;j++)box(x-14+j*6,y+5,4,4,j<t.level?col:'#3e4766',1);
      if(t.branch>=0){
        disc(x+17,top-14,7,'#131a37');text(t.branch?'»':'◆',x+17,top-10,'#ffe79d',11)
      }
    }
    for(const t of turrets)turret(...t);
    if(w){
      for(const n of sections)flashes(n,p=>iso(n,p));
      const live=w.units.filter(e=>e.delay<=w.clock).sort((a,b)=>(a.kind===4)-(b.kind===4));
      for(const e of live){
        const n=zone(e),boss=e.kind===4;
        const pos=e.prev+(e.pos-e.prev)*frame,[x,y]=iso(n,point(pos,e.lane));
        const color=w.freeze?'#82faff':boss?['#ff669e','#ffdb52','#ff7762'][n]:foes[e.kind][1],size=boss?1.64:.91;
        const top=y-6+Math.sin(time*4+e.id)*1.7;
        drawnEnemies.push({enemy:e,x,y:top});
        const [u,v]=iso(n,point(Math.max(0,pos-28),e.lane));
        line([[u,v-4],[x,top]],color+'77',6);ellipse(x,y+3,15*size,7*size,'#0b102c97');light(x,top,31*size,color+'88');
        if(boss)for(let j=0;j<4;j++)disc(x,top,20*size,color,2.7,time+j*1.57,time+j*1.57+.93);
        glyph(6+e.kind,x,top,size,color);
        const bar=28*size,h=top-20*size;
        box(x-bar/2-1,h-1,bar+2,6,'#0c132c',3);box(x-bar/2,h,bar*e.hp/e.max,4,color,2)
      }
    }
    // Frontmost pad on hover/focus so a boss cannot hide a valid build point.
    if(over||moving>=0||!g.slots[choose])for(const t of turrets){
      if(t[0]===choose||moving>=0&&!g.slots[t[0]])turret(...t)
    }
    // A compact readout in the fourth quadrant leaves all combat lanes clear.
    box(836,590,416,199,'#969ff597',17);box(837,591,414,197,'#09142cf6',16);
    text('ЦОД  /  '+(w?'Идёт атака':'Оборона'),1044,624,'#e7ebff',22);
    for(const n of sections){
      const hp=health(n),col=hp>35?tint[n]:'#ff647f',y=661+46*n;
      const targets=w?.units.filter(e=>zone(e)===n)||[],boss=targets.find(e=>e.kind===4&&e.delay<=w.clock);
      text('0'+(n+1),871,y,col,18);text(companies[n].tag,953,y,'#f8f6ff',18);
      box(1027,y-12,117,10,'#263458',5);box(1027,y-12,1.17*hp,10,col,5);text(hp+'%',1181,y,col,20);
      if(boss){glyph(10,1229,y-7,.74,'#ff7995');box(1216,y+9,26*boss.hp/boss.max,3,'#ff7995',2)}
      else if(w)text(targets.length,1231,y,'#b4bfe8',16)
    }
  }

  if(city){metropolis();return}
  for(let row=0;row<sections.length;row++){
    const n=sections[row],cacheKey=width+'-'+n,hp=health(n);
    const units=w?.units.filter(e=>zone(e)===n)||[],boss=units.find(e=>e.kind===4&&e.delay<=w.clock);
    c.save();c.translate(0,row*height);c.beginPath();c.rect(0,0,width,height);c.clip();
    if(!backgrounds.has(cacheKey)){
      backdrop(n);
      const bg=document.createElement('canvas');bg.width=canvas.width;bg.height=height*scale;
      bg.getContext('2d').drawImage(canvas,0,-row*bg.height);backgrounds.set(cacheKey,bg)
    }else c.drawImage(backgrounds.get(cacheKey),0,0,width,height);
    if(!still)for(let k=0;k<4;k++){
      const x=(k*251+time*(13+k*4))%(front+65)-20,y=11+(k*43+n*53)%65;
      if(x<85||x>front-7)continue;
      box(x-12,y,12,1,'#ffecdb61');disc(x,y,1.3,'#fff6dc');light(x,y,6,'#ffd9a986')
    }
    for(let lane=0;lane<2;lane++)for(let j=98+(time*27)%75;j<length-97;j+=75){
      const [x,y]=map(point(j,lane)),[u,v]=map(point(j+5,lane));
      const color=w?.freeze?'#c2fffa':lanes[lane];
      c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));light(0,0,14,color+'73');
      line([[-3,-4],[1,0],[-3,4]],color,2.3);c.restore()
    }
    slowRoad(n,map);
    const padOver=canvas.parentElement.querySelector('.tdPad:hover,.tdPad:focus-visible');
    const choose=padOver?+padOver.dataset.do.split('-')[1]:slot;
    const selected=g.slots[choose]||hover>=0&&baseTower(hover,0);
    if(sector(choose)===n&&selected&&selected.kind!==5&&unlocked(choose)<=state.day){
      const [x,y]=map(pad(choose)),r=radius(selected),color=towers[selected.kind][3];
      c.save();c.translate(x,y);if(wide)c.scale(1,.71);
      disc(0,0,r,color+'19');c.setLineDash([6,6]);disc(0,0,r,color+'cc',1.75);c.restore()
    }
    for(const k of area(n)){
      const t=g.slots[k];
      if(t?.kind===4)g.slots.forEach((v,j)=>{if(v&&!support(v)&&sector(j)===n&&dist(pad(k),pad(j))<=radius(t)){
        c.save();c.setLineDash([3,5]);c.lineDashOffset=-time*9;line([map(pad(k)),map(pad(j))],towers[4][3],2);c.restore()
      }})
    }
    endpoints(n,hp,units);
    for(const k of area(n))platform(k,...map(pad(k)));
    if(w)flashes(n);
    // Keep a boss legible even when lesser packets bunch up on the same bend.
    if(boss)units.push(units.splice(units.indexOf(boss),1)[0]);
    for(const e of units){
      if(e.delay>w.clock)continue;
      const pos=e.prev+(e.pos-e.prev)*frame,[x,y]=map(point(pos,e.lane)),elite=e.kind===4;
      drawnEnemies.push({enemy:e,x,y:y+height*row});
      const color=w.freeze?'#82faff':elite?['#ff669e','#ffdb52','#ff7762'][n]:foes[e.kind][1];
      const size=(elite?1.62:1)*(wide ? .9 : 1);
      const [tx,ty]=map(point(Math.max(0,pos-20),e.lane));
      line([[tx,ty],[x,y]],color+'77',5);
      light(x,y,31*size,color+'68');
      if(elite)for(let j=0;j<4;j++)disc(x,y,19*size,color,2,time+j*1.57,time+j*1.57+.93);
      glyph(6+e.kind,x,y,size,color);
      const bar=28*size,top=y-20*size;
      box(x-bar/2-1,top-1,bar+2,6,'#0c132c',3);box(x-bar/2,top,bar*e.hp/e.max,4,color,2)
    }
    if(boss){
      const bx=wide?474:384,f=boss.hp/boss.max;
      box(bx-138,5,276,36,'#100e29ee',10);
      text(companies[n].boss+' · '+Math.ceil(100*f)+'%',bx,26,'#ffe9fa',wide?16:14);
      box(bx-124,32,248,4,'#573155',2);box(bx-124,32,248*f,4,'#ff76aa',2)
    }
    if(padOver&&valid(choose)&&sector(choose)===n)platform(choose,...map(pad(choose)));
    if(hp<=35){c.strokeStyle='#ff5a78';c.lineWidth=7;c.strokeRect(0,0,width,height)}
    c.restore()
  }
}

const visibleZones=()=>zoom<0?Array.from({length:countSites()},(_,i)=>i):[zoom];
const mapX=x=>x+94,mapY=y=>Math.round(y*.71)+13;
const tones=['#ac9aff','#65efcd','#ffaf62'];
const targetClass=i=>moving<0?'':i===moving?' sourcePad':!d().slots[i]&&state.day>=unlocked(i)?' openPad':'';
function campusView(w){
  const sections=visibleZones(),city=metro(),h=city?mh:310*sections.length,a=city?mw:1040;
  const tabs=button('zoom-9','Вся сеть',zoom<0?'chosen':'')+companies.slice(0,countSites()).map((c,z)=>button('zoom-'+z,c.tag+' · '+health(z)+'%',zoom===z?'chosen':'')).join('');
  return '<div class="mapTabs">'+tabs+'</div><div class="cityScroll '+(zoom<0?'':'focused')+'"><div class="tdField cityField'+(city?' metro':'')+'" style="aspect-ratio:'+a+'/'+h+'"><canvas id="perimeter" width="'+a+'" height="'+h+'" aria-label="Общий периметр и серверы компаний"></canvas>'+
    sections.map((z,row)=>area(z).map(i=>{
      const [x,y]=pad(i),t=d().slots[i],[u,v]=city?iso(z,[x,y]):[mapX(x),mapY(y)+310*row];
      return '<button class="tdPad'+targetClass(i)+'" aria-label="'+companies[z].tag+' · площадка '+(i+1)+' · '+(t?towers[t.kind][0]:'свободна')+'" aria-pressed="'+(slot===i)+'" style="left:'+u*100/a+'%;top:'+v*100/h+'%" data-do="td:pad-'+i+'"></button>'
    }).join('')).join('')+(drone(w)?'<div class="courier">'+button('drop',droneArt,'tdDrone')+'</div>':'')+'</div></div>'
}
function animation(){
  if(showing&&!showing.isConnected){
    const el=document.querySelector('.tdItem:hover,.tdPad:hover,.threatBtn:hover,.tdTower[data-do]:hover');
    showIntel(el)
  }
  const canvas=$('#perimeter');
  if(!canvas||tab!=='security')return;
  const now=performance.now();
  if(!document.hidden&&((!freezeArt&&!reducedMotion.matches)||painted!==canvas)){drawnEnemies.length=0;draw(canvas,now);if(cursor)pointAtEnemy()}
  painted=canvas
}
setInterval(animation,50);
const button=(code,label,style='',off=false)=>'<button data-do="td:'+code+'" class="'+style+'" '+(off?'disabled':'')+'>'+label+'</button>';
// The forecast and the actual wave use the same local variations.
const waveType=(kind,i,z)=>z&&kind!==4&&i%4===0?(z===1?2:3):kind;

const fieldGuide=[
  ['Толпа мелких пакетов','Анти-DDoS накрывает группу одним взрывом. Фильтр удержит её в зоне огня.',[1,3]],
  ['Много здоровья','Антивирус наносит вирусу двойной урон. Оставь приоритет «Вирусы» и поставь рядом анализатор.',[2,4]],
  ['Самый быстрый','Поставь фильтр перед поворотом. Firewall со специализацией «Скорость» успеет сделать больше выстрелов.',[3,0]],
  ['Идёт группами','Анти-DDoS задевает соседних ботов. Облачная защита добирает одиночные цели в любом месте сектора.',[1,5]],
  ['Босс','У облачной защиты выбери «Самая мощная». Она достанет босса с самого входа. Рядом поставь анализатор.',[5,4]]
];
const tactics=[
  'Одна цель за выстрел. Урон по спаму выше на 50%.',
  'Взрыв бьёт по всем целям рядом с попаданием. Лучше всего против плотных групп DDoS и ботов.',
  'Урон по вирусам ×2 при любом приоритете. В режиме «Вирусы» сначала выбирает их, затем ближайшего к серверу.',
  'Замедляет все угрозы в зоне, включая боссов. Особенно полезен против спама. Работает сильнейший фильтр.',
  'Усиливает урон соседних атакующих башен по всем целям. Полезен против боссов. Действует сильнейший бонус.',
  'Бьёт по одной цели в любой точке своей компании. Приоритет «Самая мощная» помогает сосредоточиться на боссе.'
];
let inspect=-1;
const enemyName=k=>k===4?(zoom>=0?companies[zoom].boss:countSites()>1?'Боссы':foes[4][0]):foes[k][0];
function forecast(){
  const g=d(),counts=foes.map(()=>0);
  if(g.wave){
    for(const e of g.wave.units)if(zoom<0||zone(e)===zoom)counts[e.kind]++
  }else if(g.dayWave<5){
    const types=plan(waveNo());
    for(const z of visibleZones())types.forEach((v,i)=>counts[waveType(v,i,z)]++)
  }
  return counts
}
function enemyAdvice(k){
  const [trait,note,recommended]=fieldGuide[k];
  return '<div class="threatFacts"><b>'+enemyName(k)+(k===4&&zoom<0&&countSites()>1?'':' · '+trait)+'</b><small>Скорость '+foes[k][3]+' ед./мин · прорыв −'+(k===4?40:10)+'% здоровья</small></div>'+
    '<div class="counter"><div>'+recommended.map(i=>'<b>'+icons[i]+towers[i][0]+'</b>').join('')+'</div><span>'+note+'</span></div>'
}
function focusThreat(counts){
  if(inspect>=0)return inspect;
  return counts[4]?4:counts.indexOf(Math.max(...counts))
}
function guide(){
  const g=d(),counts=forecast(),pick=focusThreat(counts);
  return '<section class="frame threatGuide"><div class="threatList"><div><b>Типы угроз</b><small>'+(g.wave?'Осталось в волне':g.dayWave<5?'В следующей волне':'Волны завершены')+'</small></div>'+
    foes.map((foe,i)=>button('foe-'+i,enemyIcons[i]+'<span>'+(i===4?(countSites()>1&&zoom<0?'Боссы':'Босс'):enemyName(i))+'</span><b>×'+counts[i]+'</b>','threatBtn'+(pick===i?' selected':'')+(counts[i]?'':' quiet'))).join('')+'</div>'+
    '<div class="threatHelp">'+enemyAdvice(pick)+'</div></section>'
}
function towerAdvice(t,i=-1){
  const k=t.kind;
  let info;
  if(k===3)info='Замедление '+Math.min(hot(t)?58:48,Math.round(boost(t)*.77))+'%';
  else if(k===4)info='Урон соседей +'+boost(t)+'%';
  else{
    const hit=Math.round(power(t)*(1+(i<0?0:amp(i))/100));
    info='Урон '+hit+(k===2?' · по вирусу '+hit*2:k===1?' · взрыв '+splash(t):k===0?' · по спаму '+Math.round(hit*1.5):'')+' · '+(4/period(t)).toLocaleString('ru-RU',{maximumFractionDigits:1})+' выстр./мин'
  }
  return '<div class="intelTitle">'+icons[k]+'<b>'+towers[k][0]+' · ур. '+t.level+'</b></div><p>'+tactics[k]+'</p><small>'+info+'<br>'+(k===5?'Дальность · весь сектор':'Радиус · '+radius(t))+'</small>'
}
function intel(el){
  const [cmd,num]=el.dataset.do.slice(3).split('-'),k=+num;
  if(cmd==='foe')return enemyAdvice(k);
  if(cmd==='build')return towerAdvice(baseTower(k,0));
  const tower=d().slots[k];
  return tower?towerAdvice(tower,k):''
}
const drawnEnemies=[];
let cursor=null;
function pointAtEnemy(){
  if(!cursor||!cursor.canvas.isConnected||dlg.open){cursor=null;if(showing?.id==='perimeter')hideIntel();return}
  const {canvas,x,y}=cursor,rect=canvas.getBoundingClientRect();
  const wide=countSites()>1;
  const px=(x-rect.left)*(metro()?mw:wide?1040:768)/rect.width,py=(y-rect.top)*(metro()?mh:wide?310*visibleZones().length:400)/rect.height;
  const hit=drawnEnemies.findLast(m=>Math.hypot(m.x-px,m.y-py)<=(m.enemy.kind===4?36:20));
  if(!hit){if(showing===canvas)hideIntel();return}
  const e=hit.enemy,key=e.id+'-'+e.hp;
  if(showing===canvas&&canvas.dataset.current===key)return;
  hideIntel();showing=canvas;canvas.dataset.current=key;
  const title=e.kind===4?companies[zone(e)].boss:foes[e.kind][0];
  displayTip('<div class="intelTitle">'+enemyIcons[e.kind]+title+' · '+Math.ceil(e.hp)+' / '+e.max+' HP</div>'+enemyAdvice(e.kind),{left:x-13,right:x+13,top:y-16,bottom:y+16})
}
document.addEventListener('pointermove',e=>{
  if(e.target.id!=='perimeter'||e.pointerType==='touch')return;
  cursor={canvas:e.target,x:e.clientX,y:e.clientY};pointAtEnemy()
});
const hintTarget='.tdItem,.tdPad,.threatBtn,.tdTower[data-do]';
let showing=null;
function hideIntel(){
  showing=null;hover=-1;
  document.getElementById('tdTip')?.remove()
}
function showIntel(el){
  if(el===showing)return;
  hideIntel();
  if(!el||dlg.open||tab!=='security')return;
  const html=intel(el);if(!html)return;
  if(el.classList.contains('tdItem'))hover=+el.dataset.do.split('-')[1];
  showing=el;displayTip(html,el.getBoundingClientRect())
}
function displayTip(html,a){
  const tip=document.createElement('div');
  tip.id='tdTip';tip.setAttribute('role','tooltip');tip.innerHTML=localHTML(html);document.body.appendChild(tip);
  const width=tip.offsetWidth,h=tip.offsetHeight;
  const left=a.right+width+16<=innerWidth?a.right+10:a.left>=width+16?a.left-width-10:(innerWidth-width)/2;
  const top=a.bottom+10+h>innerHeight?a.top-h-10:a.bottom+10;
  tip.style.left=Math.max(6,Math.min(innerWidth-width-6,left))+'px';
  tip.style.top=Math.max(6,Math.min(innerHeight-h-6,top))+'px'
}
document.addEventListener('pointerover',e=>{
  if(e.pointerType!=='touch'&&tab==='security')showIntel(e.target.closest(hintTarget))
});
document.addEventListener('pointerout',e=>{
  if(cursor&&e.target===cursor.canvas)cursor=null;
  if(showing&&(!(e.relatedTarget instanceof Node)||!showing.contains(e.relatedTarget)))hideIntel()
});
document.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))showIntel(e.target.closest(hintTarget))});
document.addEventListener('focusout',hideIntel);
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideIntel()});
document.addEventListener('pointerdown',hideIntel);
document.addEventListener('scroll',hideIntel,true);
window.addEventListener('resize',hideIntel);
function moveView(){
  const t=d().slots[moving],from=companies[sector(moving)].tag;
  return '<div class="tdCap"><b>Перенос защиты</b></div><div class="tdBox transferBox">'+
    '<div class="tdTower">'+icons[t.kind]+'<h3>'+towers[t.kind][0]+'</h3></div><b>'+from+' · №'+two(moving+1)+' · ур. '+t.level+'</b>'+
    '<p>Выбери компанию и свободный «+» на карте или номер площадки ниже. Перенос стоит 150 ₽. Все улучшения сохранятся.</p>'+
    companies.slice(0,countSites()).map((c,n)=>{
      const free=area(n).filter(k=>!d().slots[k]&&state.day>=unlocked(k));
      return '<div class="destinations">'+button('zoom-'+n,c.tag+' · '+health(n)+'% '+ic('arrow',15),'transferSite'+(zoom===n?' selected':''))+
        '<div>'+(free.map(k=>button('pad-'+k,two(k+1),'targetSlot',available()<150)).join('')||'<small>Свободных мест нет</small>')+'</div></div>'
    }).join('')+
    '<small>Занятую площадку на карте можно выбрать для обмена двух башен за те же 150 ₽.</small>'+
    button('move','Отмена','action')+'</div>'
}
function relocate(from,to){
  const g=d(),t=g.slots[from],other=g.slots[to];
  if(!t||from===to||!valid(to)||state.day<unlocked(to))return;
  if(!debit(150))return tell('На перенос нужно 150 ₽');
  g.slots[to]=t;g.slots[from]=other;
  if(g.wave?.pad===from)g.wave.pad=to;else if(g.wave?.pad===to)g.wave.pad=from;
  const label=i=>companies[sector(i)].tag+' №'+two(i+1);
  event(towers[t.kind][0]+' · '+label(from)+(other?' ⇄ ':' → ')+label(to)+' · −150 ₽','ok');
  moving=-1;slot=to;hover=-1;if(zoom>=0)zoom=sector(to)
}
function buildView(){
  const g=d(),t=g.slots[slot];
  const title='<div class="tdCap"><b>'+(countSites()>1?companies[sector(slot)].tag+' · ':'')+'Площадка '+two(slot+1)+'</b>'+button('help',ic('help',18),'tdIcon')+'</div>';
  if(moving>=0)return moveView();
  if(state.day<unlocked(slot))return title+'<div class="tdBox"><h3>Участок закрыт</h3><p>Здесь можно строить с начала дня '+unlocked(slot)+'. Выбери площадку со знаком «+».</p></div>';
  const recommended=fieldGuide[focusThreat(forecast())][2];
  if(!t)return title+'<div class="tdShop">'+towers.map(([name,price,r,color,info],k)=>
    button('build-'+k,icons[k]+'<span><b>'+name+'</b><small>'+info+'</small></span><strong>'+money(price)+'</strong>','tdItem'+(recommended.includes(k)?' suggested':''),price>available())).join('')+'</div>'+
    '<p class="tdFoot">Зелёным отмечены башни против выбранной угрозы. Нажми на башню, чтобы купить её.</p>';
  const type=towers[t.kind],price=cost(t),refund=sale(t),names=support(t)?['Мощность','Радиус']:branches;
  const boostText=t.kind===3?'Замедление '+Math.min(hot(t)?58:48,Math.round(boost(t)*.77))+'%':'Усиление +'+boost(t)+'%';
  const stats=support(t)?boostText:'Урон '+Math.round(power(t)*(1+amp(slot)/100))+' · выстрелов в мин '+(4/period(t)).toLocaleString('ru-RU',{maximumFractionDigits:1});
  let actions='';
  if(t.level===2)actions='<b>Специализация на уровне III</b>'+names.map((n,k)=>button('up-'+k,n+' · '+money(price),'action primary',price>available())).join('')+'<small>'+(support(t)?'Мощность усилит эффект, радиус добавит 52 ед. к зоне действия.':'Мощность даёт +55% урона. Скорость сокращает интервал на полминуты.')+' Выбор действует до продажи.</small>';
  else if(price)actions=button('up','Улучшить · '+money(price),'action primary',price>available());
  else actions='<b>Максимальный уровень</b>';
  return title+'<div class="tdBox">'+button('info-'+slot,icons[t.kind]+'<b>'+type[0]+'</b>'+ic('help',16),'tdTower')+'<div class="tdPips">'+[1,2,3,4,5].map(x=>'<i class="'+(x<=t.level?'lit':'')+'"></i>').join('')+'</div>'+
    '<p>Уровень '+t.level+'/5'+(t.branch>=0?' · '+names[t.branch]:'')+'</p><p>'+type[4]+'</p><b>'+stats+'</b><small>'+(t.kind===5?'Дальность · весь сектор':'Радиус · '+radius(t))+(amp(slot)&&!support(t)?' · анализатор +'+amp(slot)+'%':'')+'</small>'+
    '<small>Система · ранг '+rank(t)+'/3'+(t.kind===1?' · взрыв '+splash(t):'')+'</small>'+
    (support(t)?'':button('priority','Цель · '+(t.heavy?'самая мощная':t.kind===2?'вирусы':'первая в пути'),'action'))+
    (g.wave?button('over',hot(t)?'Разгон · ещё '+Math.ceil(g.wave.over/4)+' мин':g.wave.pad!=null?'Разгон использован':'Разогнать на 6 мин','action sprint',g.wave.pad!=null):'')+
    actions+(price>available()?'<small>Не хватает '+money(price-available())+'</small>':'')+button('move',countSites()>1?'Перенести в компанию · 150 ₽':'Переставить · 150 ₽','action moveNode',available()<150)+button('sell','Продать · '+money(refund)+' (90%)','action')+'</div>'
}
const research=['+22% к урону','+17 к радиусу взрыва','+18% к урону','+16 к радиусу фильтра','+8 п. п. к усилению','+10% к урону'];
const thresholds=[1,4,9];
function ready(k){
  const {xp,rank}=d().systems[k];
  return rank<3&&xp>=thresholds[rank]&&d().chips>=rank+1
}
function lab(){
  modal('Лаборатория · '+d().chips+' ◆','<p>Все башни одного типа делят опыт. Участие в волне даёт системе 1 XP. Чипы дают за чистую волну, победу над боссом и перехват дрона.</p><div class="labList">'+
    d().systems.map(({rank:r,xp},k)=>'<div>'+icons[k]+'<div><b>'+towers[k][0]+' · '+r+'/3</b><small>'+research[k]+' за ранг</small><meter max="'+(thresholds[r]||9)+'" value="'+xp+'"></meter> '+xp+(r===3?'':'/'+thresholds[r])+' XP</div>'+
    button('labup-'+k,r===3?'Макс.':'↑ '+(r+1)+' ◆','improve',!ready(k))+'</div>').join('')+'</div><p>Ранги сохраняются после продажи и действуют даже на новые башни.</p>'+btn('close','К обороне','action primary'))
}
const droneArt='<svg viewBox="0 0 64 34" width="58" height="31" aria-hidden="true"><g stroke="#231b3b" stroke-width="2" stroke-linejoin="round"><path d="M10 5V15L24 19H40L54 15V5" fill="none" stroke-width="5"/><path d="M10 5V15L24 19H40L54 15V5" fill="none" stroke="#ffd768" stroke-width="3"/><rect x="23" y="21" width="18" height="10" rx="3" fill="#d28a22"/><rect x="18" y="10" width="28" height="14" rx="6" fill="#ffd768"/><path d="M24 13H40L37 19H27Z" fill="#422855"/><path stroke="#fff8b6" d="M28 16H31"/><ellipse cx="11" cy="5" rx="10" ry="3" fill="#ffe791"/><ellipse cx="53" cy="5" rx="10" ry="3" fill="#ffe791"/></g></svg><b>+1 ◆</b>';
const drone=w=>w&&!w.collected&&w.clock>=16&&w.clock<84;
function view(){
  const g=d(),w=g.wave,n=waveNo(),waiting=g.dayWave<5&&!w;
  const headline=w?'Волна '+n+' · '+(countSites()>1&&n%5===0?'Боссы':foes[(n-1)%5][0]):waiting?'Волна '+n+' в '+clock(times[g.dayWave]):'Смена под защитой';
  const info=w?'Осталось '+w.units.length+' · прорывов '+w.escaped:waiting?'Дальше · '+foes[(n-1)%5][0]:'Без прорывов · '+g.wins+' из 5';
  const status=w?(w.freeze?'Стоп · '+Math.ceil(w.freeze/4)+' мин':w.shield?'Щит · '+w.shield:'Идёт атака'):'Оборона';
  const action=waiting?button('start',ic('play',16)+'Вызвать волну','tdGo'):w?button('play',ic(speed?'pause':'play',16)+(speed?'Пауза':'Продолжить'),'tdGo'):button('help','Правила','tdGo');
  const score=Math.min(...bonusHealths());
  const healthNote=score<minimum()?'<small class="tdDamage">Для премии · '+score+'%</small>':'';
  const mode=button('auto',g.auto?'Автотактика вкл.':'Автотактика выкл.','tdToggle'+(g.auto?' enabled':''));
  const tactics=['Стоп · 6 мин','Щит · 3 пакета'].map((a,k)=>{
    const left=k?w?.shield:w?.freeze;
    const active=left>0?(k?'Щит · '+left:'Стоп · '+Math.ceil(left/4)+' мин'):'';
    return button('skill-'+k,ic(k?'shield':'pause',16)+(active||(w?.used.includes(k)?'Использовано':a)),'tdSkill'+(active?' live':''),!w||w.used.includes(k))
  }).join('');
  return '<section class="td '+(countSites()>1?'campus':'')+'"><div class="tdTop"><h2>'+ic('shield',24)+'Кибероборона</h2><div class="tdHealth">'+(countSites()>1?'Мин. защита':'Защита')+' <meter max="100" value="'+minimum()+'"></meter>'+minimum()+'%'+healthNote+'</div><b>'+careerIcon()+'Отдел · '+money(available())+'</b>'+button('lab','Лаборатория · '+g.chips+' ◆','improve labOpen')+button('help','Как играть','improve')+'</div>'+
  guide()+'<div class="tdGrid"><div><div class="frame tdBoard"><div class="tdHead"><div><b>'+headline+'</b><small>'+info+'</small></div><span class="'+(w?'tdAlert':'')+'">'+status+'</span>'+action+'</div>'+
  (countSites()>1?campusView(w):'<div class="routes"><b>Нагрузка '+(w?.level||loadLevel())+'/25</b>'+[0,1].map(l=>'<span>'+(l?'Юг':'Север')+' · '+(w?w.units.filter(e=>e.lane===l).length:waiting?plan(n).filter((_,i)=>laneFor(n,i)===l).length:0)+'</span>').join('')+'</div>'+
  '<div class="tdField"><canvas width="768" height="400" id="perimeter" aria-label="Маршрут пакетов от интернета к серверам"></canvas>'+
  area(0).map(i=>'<button class="tdPad'+targetClass(i)+'" aria-label="Площадка '+(i+1)+' · '+(g.slots[i]?towers[g.slots[i].kind][0]:unlocked(i)>state.day?'закрыта':'свободна')+'" aria-pressed="'+(slot===i)+'" style="left:'+pad(i)[0]/7.68+'%;top:'+pad(i)[1]/4+'%" data-do="td:pad-'+i+'"></button>').join('')+
  (drone(w)?button('drop',droneArt,'tdDrone'):'')+
  '</div>')+'<div class="tdTools">'+tactics+mode+'</div></div><div class="tdNews">'+ic('log',17)+'<span>'+g.note+'</span></div></div>'+
  '<aside class="frame tdSide">'+buildView()+'</aside></div>'+
  '<div class="tdLink">'+ic('server',17)+'<span><b>'+companies[sector(slot)].tag+'</b>'+(dc.extraPads(sector(slot))||dc.slow(sector(slot))?[dc.extraPads(sector(slot))?'+2 доп. площадки':'',dc.slow(sector(slot))?'−25% · замедление на полосах':''].filter(Boolean).join(' · '):'Серверная даёт ещё две площадки и замедление на участке дороги.')+'</span>'+button('racks',ic('server',16)+'Серверная','dcBtn')+'</div>'+
  '<div class="frame tdBottom"><div><b>Смена '+state.day+' · отражено '+g.wins+'/5</b><small>Пакетов уничтожено · '+g.kills+' · прорывов '+g.leaks+' · доходы +'+money(g.income)+' · расходы −'+money(g.spent)+'</small></div>'+
  button('factory',g.factory?'Автоулучшение · '+(g.autoBuild?'вкл.':'выкл.'):'Автоулучшение · 1 500 ₽','improve'+(g.autoBuild?' enabled':''),!g.factory&&available()<1500)+'</div></section>'
}
function help(){
  modal('Кибероборона','<p>Пять волн за смену. Каждая пятая с боссом. Оборона идёт по игровым часам даже на других вкладках. Нажми «Вызвать волну», чтобы начать раньше. На паузе можно строить.</p>'+
    '<h3>Выбери площадку «+»</h3><p>Башни стреляют сами. На третьем уровне выбери специализацию. Зоны анализаторов не складываются. При продаже возвращается 90% цены покупки и оплаченных улучшений. Перенос и бесплатные уровни в сумму не входят. Наведи курсор на защиту или угрозу для подсказки. На телефоне нажми тип угрозы или название установленной башни. Первый Firewall бесплатный. Во второй и третий дни откроются ещё по две площадки.</p>'+
    '<h3>ЦОД</h3><p>Когда подключены все три компании, районы защищают общий ЦОД. У каждой секции свой запас здоровья.</p><p>В серверной можно открыть две дополнительные площадки и замедлять цели на 25% на участке обеих дорог. Эффект применяется к оставшейся после фильтра скорости.</p>'+
    '<h3>Группа компаний</h3><p>У каждой сети свои серверы и десять базовых площадок. Выбери район для увеличения. Башни работают в своём секторе, общие способности доступны раз за волну. За 150 ₽ перенеси башню в любой район. Если выбрать занятую площадку, можно обменять башни. Для личной премии к концу смены у каждого сервера должно остаться больше 80% здоровья, а доля закрытых заявок должна быть выше 80%. Урон и последствия прорыва получит конкретная компания. Новые районы вступают в бой со следующей волны.</p>'+
    '<h3>Два маршрута</h3><p>Север и юг сходятся у серверов. Счётчики показывают оставшиеся цели с учётом подкрепления. Урон и число противников зависят от уровня админа до 25-го включительно. Уровень фиксируется в начале волны.</p>'+
    '<p>Выбери башню и переключи приоритет цели. Раз в волну на 6 минут можно разогнать одну башню. Радиус +42, урон +65%, у поддержки усиливается эффект. Клик по дрону в центре карты даёт чип для лаборатории.</p>'+
    '<h3>Противники</h3><p>Красные DDoS идут толпой. Фиолетовые вирусы живучие, жёлтый спам быстрый, оранжевые боты идут группами. Розовый босс снимает 40% защиты. Обычный прорыв снимает 10%. При нуле защита перезапускается, стресс растёт на 10.</p>'+
    '<p>После перезапуска сервер снова работает при 100% защиты. Для премии учитывается весь урон за смену.</p>'+
    '<h3>Тактика</h3><p>Один раз за волну можно остановить пакеты на 6 минут и поглотить три прорыва щитом. Автотактика применяет способности ближе к серверам. Если пропустить волну кнопкой «Дальше», бой всё равно рассчитывается.</p>'+
    '<h3>Бюджет отдела</h3><p>Утром компания выделяет 750–1 500 ₽ в зависимости от доверия. За волну без прорыва дают 150–500 ₽, за победу над боссом ещё 1 500 ₽. За пять чистых волн +750 ₽. Каждую пятую смену +3 000 ₽. Личные деньги и зарезервированные ставки не расходуются.</p>'+
    '<p>Автоулучшение покупается один раз. После волны оно улучшит одну башню, оставит минимум 900 ₽ и не выберет специализацию за тебя.</p>'+btn('close','К обороне','action primary'))
}
function action(arg){
  const [cmd,num]=arg.split('-'),k=+num,g=d(),t=g.slots[slot];
  hideIntel();
  if(cmd==='racks'){
    switchSite(sector(slot));mode='main';tab='room';dc.action('racks');window.scrollTo(0,0);return
  }
  if(cmd==='sector'){
    slot=dc.extraPads(site())?30+2*site():site()*10;
    moving=hover=zoom=inspect=-1;tab='security';mode='main';update();window.scrollTo(0,0);return
  }
  if(cmd==='help'){help();return}
  if(state.min>=540)return;
  if(cmd==='lab'){lab();return}
  if(cmd==='labup'&&dlg.open&&g.systems[k]&&ready(k)){
    g.chips-=++g.systems[k].rank;
    event(towers[k][0]+' · исследован ранг '+g.systems[k].rank,'ok');update();lab();return
  }
  if(cmd==='over'&&g.wave&&g.wave.pad==null&&t){
    g.wave.pad=slot;g.wave.over=24;
    event('Разгон · '+towers[t.kind][0]+' · 6 минут')
  }
  if(cmd==='priority'&&t&&!support(t))t.heavy=!t.heavy;
  if(cmd==='drop'&&drone(g.wave)){g.chips++;g.wave.collected=true;event('Перехват дрона · +1 ◆ в лабораторию','ok')}
  if(cmd==='foe'&&foes[k])inspect=inspect===k?-1:k;
  if(cmd==='info'&&g.slots[k]){
    modal('Против каких угроз','<div class="towerInfo">'+towerAdvice(g.slots[k],k)+'</div>'+btn('close','К обороне','action primary'));return
  }
  if(cmd==='zoom'&&(k===9||k>=0&&k<countSites())){
    zoom=k===9?-1:k;
    if(moving<0&&zoom>=0&&sector(slot)!==zoom)slot=zoom*10;
    hover=-1
  }
  if(cmd==='move'){
    if(moving>=0){slot=moving;moving=-1;if(zoom>=0)zoom=sector(slot)}
    else if(t){moving=slot;zoom=-1}
  }
  if(cmd==='pad'&&valid(k)){
    if(moving>=0){
      if(k===moving)return tell('Выбери другую площадку или отмени перенос.');
      if(state.day<unlocked(k))return tell('Эта площадка пока закрыта.');
      if(g.slots[k]){
        const title=i=>companies[sector(i)].tag+' №'+two(i+1)+' · '+towers[g.slots[i].kind][0]+' ур. '+g.slots[i].level;
        modal('Обменять башни?','<p>'+title(moving)+'</p><p>⇅ '+title(k)+'</p><p>Уровни, специализации и разгон сохранятся.</p>'+button('swap-'+k,'Обменять · 150 ₽','action primary',available()<150)+btn('close','Назад','action'));return
      }
      relocate(moving,k)
    }else{slot=k;hover=-1}
  }
  if(cmd==='swap'&&moving>=0&&dlg.open&&g.slots[k]){dlg.close();relocate(moving,k)}
  if(moving>=0&&['sell','build','confirm'].includes(cmd))return tell('Сначала заверши перенос');
  if(cmd==='build'&&!t&&valid(slot)&&unlocked(slot)<=state.day&&towers[k]&&debit(towers[k][1])){
    g.slots[slot]=baseTower(k,towers[k][1]);hover=-1;
    event(towers[k][0]+' · площадка '+two(slot+1)+' · −'+money(towers[k][1]))
  }
  if(cmd==='up')upgrade(slot,k);
  if(cmd==='sell'&&t){
    modal('Продать башню?','<p>'+towers[t.kind][0]+' · ур. '+t.level+'</p><p>Покупка и оплаченные улучшения · '+money(t.paid)+'<br>В бюджет отдела вернётся 90% · <b>'+money(sale(t))+'</b></p><p>Бесплатные уровни и переносы не учитываются. Исследования сохранятся.</p>'+button('confirm','Продать','action primary')+btn('close','Отмена','action'));return
  }
  if(cmd==='confirm'&&t&&dlg.open){
    if(g.wave?.pad===slot)g.wave.over=0;dlg.close();const refund=sale(t);state.career.fund+=refund;g.income+=refund;g.slots[slot]=null;
    event('Продажа · в отдел вернулось '+money(refund))
  }
  if(cmd==='start'&&!g.wave&&g.dayWave<5){start();lastTick=performance.now();if(!speed)changeSpeed(1)}
  if(cmd==='play')changeSpeed(speed?0:1);
  if(cmd==='skill'&&[0,1].includes(k))skillUse(k);
  if(cmd==='auto')g.auto=!g.auto;
  if(cmd==='factory'){
    if(g.factory)g.autoBuild=!g.autoBuild;
    else{
      modal('Автоулучшение','<p>За 1 500 ₽ откроется автоматическое улучшение одной башни после каждой волны. В отделе останется минимум 900 ₽ после каждого улучшения. Выбор специализации всегда за тобой.</p>'+button('unlock','Купить · 1 500 ₽','action primary',available()<1500)+btn('close','Отмена','action'));return
    }
  }
  if(cmd==='unlock'&&dlg.open&&!g.factory&&debit(1500)){dlg.close();g.factory=g.autoBuild=true;event('Автоулучшение включено · −1 500 ₽')}
  update();
  if((cmd==='pad'||cmd==='swap'||cmd==='move')&&innerWidth<760)$('.tdSide')?.scrollIntoView({block:'nearest'})
}
return {healths,bonusHealths,init,expand,minute,addEvent,settle,receipt,view,animation,active,danger,action}
})();
