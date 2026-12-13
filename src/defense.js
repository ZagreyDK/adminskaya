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
const unlocked=i=>i>=10||i<6?1:i<8?2:3;
const sector=i=>Math.floor(i/10);
const zone=e=>e.zone||0;
const pad=i=>pads[i%10];
const health=n=>n?d().health[n]:d().hp;
const healths=()=>companies.slice(0,countSites()).map((_,n)=>d()?health(n):100);
const minimum=()=>Math.min(...healths());
let zoom=-1,moving=-1;
function expand(){
  const g=d();
  g.health??=[100,100,100];
  while(g.slots.length<countSites()*10){
    const row=Array(10).fill(null);
    const lv=loadLevel()>=19?5:loadLevel()>=12?4:3;
    for(const i of [3,4])row[i]={...baseTower(i===3?0:1,0),level:lv,branch:1};
    g.slots.push(...row)
  }
  if(slot>=g.slots.length)slot=0;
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
const cost=t=>[0,400,800,1500,3000][t.level];
const sale=t=>Math.floor(t.paid*9/10);
const support=t=>t.kind===3||t.kind===4;
const rank=t=>d().systems[t.kind].rank;
const hot=t=>d().wave?.over>0&&d().slots[d().wave.pad]===t;
const splash=t=>76+rank(t)*14;
const radius=t=>(hot(t)?42:0)+(t.kind===3?rank(t)*16:0)+towers[t.kind][2]+(t.level-1)*6+(support(t)&&t.branch===1?52:0);
const boost=t=>(hot(t)?18:0)+(t.kind===4?8*rank(t):0)+[0,25,32,40,50,60][t.level]+(t.branch===0?18:0);
const power=t=>Math.round((1+rank(t)*[.18,0,.15,0,0,.10][t.kind])*(hot(t)?1.65:1)*[0,10,18,32,55,100][t.level]*[1,.9,2,0,0,2.4][t.kind]*(t.branch===0?1.55:1));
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
  g.hp=100;g.health=[100,100,100];g.wave=null;g.partial=state.min>0;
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
    return {kind,zone:z,lane:laneFor(n,i+z),hp,max:hp,pos:0,prev:0,delay:Math.floor(i*76/types.length)+z*3,id:i+z*100}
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
  const left=Math.max(0,health(n)-(e.kind===4?40:10));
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
      a.hp-=damage*(a.kind===1&&t.kind===2?2:1);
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
    e.pos+=foes[e.kind][3]*(1-slow/100)/4;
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
// Original 13-pixel emblems, used both on the field and in the shop.
const designs=[
['......o......','.....owo.....','....owxo.o...','...owxxooxo..','..ooxxxxxxo..','..oxxxwxxxo..','.owxxwwwxxxo.','.oxxwwwwwxxo.','.oxxwwwwxxdo.','..odxwwxxdo..','...odxxxdo...','....ooooo....'],
['......oooo...','.....owxxo...','....owxxo....','...owxxo.....','..owxxxxxxo..','.owxxxxxxo...','.oooodxxo....','....oxxo.....','...oxxo......','..oxxo.......','..oxo........','..oo.........'],
['.....ooo.....','...oowxoo....','.oowwxxxxooo.','.owxxxxxxxxo.','.oxxxxooxxxo.','.oxxxowooxxo.','.oxoowoxxxdo.','.odxwoxxxxdo.','..odxxxxxdo..','...odxxxdo...','....odxdo....','.....ooo.....'],
['......o......','..o..oxo..o..','.oxo.owo.oxo.','..oxoxwoxxo..','...oxwwwxo...','oooxwwwwwxooo','oxxwwwwwwwxxo','oooxwwwwwxooo','...oxwwwxo...','..oxoxwoxxo..','.oxo.owo.oxo.','..o..oxo..o..','......o......'],
['.....ooo.....','...oowxdoo...','..owwxxxddo..','.owxxxxxxddo.','owxxoooooxddo','oxxowwwwwoxdo','oxxowxoxwoxdo','oxxowwwwwoxdo','odxxoooooxddo','.odxxxxxxddo.','..oddxxxddo..','...oodxdoo...','.....ooo.....'],
['.....oooo....','....owwwxo...','...owxxxxxo..','..owxxxxxxo..','.ooxxxxxxxoo.','owxxxwwwxxxxo','owxxxwxwxxxxo','oxxwwxxxwwxxo','oxdxwxxxwxdxo','.odddxxxdddo.','..ooooooooo..']
];
const monsters=[
['..x.....x..','...x...x...','..xxxxxxx..','.xxwxxxwxx.','xxooxxxooxx','xxxxxxxxxxx','x.xxxxxxx.x','x.x.....x.x','...xx.xx...'],
['....x....','.x..x..x.','..xxxxx..','..xwxwx..','xxxoooxxx','..xxxxx..','..xxxxx..','.x..x..x.','....x....'],
['xxxxxxxxxxx','xwwwwwwwwwx','xxwwwwwwwxx','xoxwwwwwxox','xwoxwwwxowx','xwwoxxxowwx','xwwwoowwwwx','xxxxxxxxxxx'],
['....xxx....','.....x.....','..xxxxxxx..','.xxwwwwwxx.','xxooxxxooxx','xxoooooooxx','.xxxxxxxxx.','..x.x.x.x..','.xx.x.x.xx.'],
['x.....xxx.....x','xx...xwwwx...xx','xxx.xwxxxwx.xxx','xxxxxxwwwxxxxxx','.xxxxxxxxxxxxx.','.xxooxxxxxooxx.','xxoooooooxoooxx','xxooowooowoooxx','xxooowooowoooxx','xxooxxoooxxooxx','.xxxxxxoxxxxxx.','..xxxxxxxxxxx..','..x.xoxoxox.x..','.xx.xx...xx.xx.']
];
const palette=k=>({x:towers[k][3],w:'#fffde5',d:['#ed662f','#4870df','#23b58d','#2faabd','#7958d4','#ce579c'][k],o:'#181930'});
const icons=designs.map((rows,i)=>sprite(rows,palette(i),2));
let bg;
function draw(canvas,now){
  const g=d(),w=g.wave,c=canvas.getContext('2d');
  const time=freezeArt?0:now/1000;
  const rect=(x,y,b,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),b,h)};
  const text=(s,x,y,color,size=12)=>{c.fillStyle=color;c.textAlign='center';c.font='600 '+size+'px Rubik, sans-serif';c.fillText(localText(s),x,y)};
  const glow=(x,y,r,col)=>{
    const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,a)
  };
  const circle=(x,y,r,col,b=2,fill=false)=>{
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);
    if(fill){c.fillStyle=col;c.fill()}else{c.lineWidth=b;c.strokeStyle=col;c.stroke()}
  };
  const pixels=(rows,x,y,pal,z)=>{
    const ox=x-Math.floor(rows[0].length*z/2),oy=y-Math.floor(rows.length*z/2);
    rows.forEach((row,j)=>[...row].forEach((a,i)=>{if(pal[a])rect(ox+i*z,oy+j*z,z,z,pal[a])}))
  };
  function line(points,col,width){
    c.strokeStyle=col;c.lineWidth=width;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()
  }
  const neon=['#51deff','#ffae59'];
  if(!bg){
    const sky=c.createLinearGradient(0,0,0,400);
    sky.addColorStop(0,'#121540');sky.addColorStop(.31,'#643e97');sky.addColorStop(.56,'#ec7c9f');sky.addColorStop(.78,'#30274f');sky.addColorStop(1,'#0b102c');
    rect(0,0,768,400,sky);
    let seed=217;
    const rnd=n=>{seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)};
    for(let i=0;i<165;i++)rect(rnd(768),rnd(152),1+rnd(2),2,'#ffecff80');
    glow(692,66,100,'#ffab9759');
    for(let i=-38;i<=38;i+=2){
      let dx=Math.round(Math.sqrt(38*38-i*i)/2)*2;
      if(i<6||i%6)rect(692-dx,67+i,dx*2,2,i<5?'#ffe5ac':'#ffa18d')
    }
    for(let j=0;j<21;j++)rect(rnd(750),42+rnd(128),20+rnd(92),2+rnd(3),'#ffbafa24');
    for(let l=0;l<3;l++)for(let x=-15;x<768;){
      const size=20+rnd(34),h=[124,186,249][l]+rnd(102),fill=['#553475','#2d275d','#151934'][l];
      rect(x,h,size,400-h,fill);rect(x+4,h-6,size-12,7,fill);rect(x,h,size,2,'#d9b8ff32');
      rect(x+size-7,h,7,400-h,'#0f113243');
      if(!rnd(3)){rect(x+8,h-31,2,27,fill);rect(x+7,h-32,4,3,'#ff829a')}
      for(let xx=x+4;xx<x+size-7;xx+=7)for(let y=h+7;y<400;y+=11)
        if(!rnd(3))rect(xx,y,4,5,['#91d5ff3d','#ab94ff54','#ffbb8357'][rnd(3)]);
      x+=size+2
    }
    for(const [x,y,side] of [[11,344,1],[704,328,-1],[249,62,1]]){
      rect(x,y,34,400-y,'#191933');rect(x+3,y+3,28,400-y,'#352852');
      for(let j=0;j<8;j++)rect(x+5,y+7+9*j,23,3,'#a45ce16b');
      line([[x+15,y],[x+15,y-16],[x+15+side*22,y-38]],'#151937',3);
      rect(x+13+side*22,y-40,5,5,'#ff609d')
    }
    c.lineJoin='round';
    for(let lane=0;lane<2;lane++){
      const route=path.map(([x,y])=>[x,lane?400-y:y]);
      line(route.map(([x,y])=>[x,y+8]),'#090f2ab8',32);
      for(const [size,col] of [[38,'#0d132e'],[33,neon[lane]],[29,'#171c40'],[23,lane?'#49344c':'#24375c']])line(route,col,size);
      c.setLineDash([4,8]);line(route,'#e1ddff40',2);c.setLineDash([]);
      for(let k=112;k<length-99;k+=76){
        const [x,y]=point(k,lane),[xx,yy]=point(k+3,lane);
        c.save();c.translate(x,y);c.rotate(Math.atan2(yy-y,xx-x));line([[-4,-6],[2,0],[-4,6]],neon[lane]+'b0',3);c.restore()
      }
    }
    for(const [x,y] of [[38,200],[641,200]]){
      line([[x,y],[x+73,y]],'#0c1230',36);line([[x,y],[x+73,y]],'#c692ff',32);line([[x,y],[x+73,y]],'#28224b',28)
    }
    for(const x of [111,641]){circle(x,200,12,'#14193e',1,true);circle(x,200,7,'#ceaaff',3)}
    bg=document.createElement('canvas');bg.width=768;bg.height=400;bg.getContext('2d').drawImage(canvas,0,0)
  }else c.drawImage(bg,0,0);
  for(let i=0;i<8;i++){
    const x=(time*15+i*107)%820-30,y=13+(i*47)%55;
    rect(x,y,18,2,'#e2cbff45');rect(x+16,y-1,4,4,'#fff3d4')
  }
  for(let l=0;l<2;l++)for(let k=(time*46)%94;k<length;k+=94){
    if(l&&(k<73||k>length-87))continue;
    const [x,y]=point(k,l),col=w?.freeze?'#aaf4ff':neon[l];
    glow(x,y,14,col+'88');rect(x-2,y-2,4,4,col)
  }
  const picked=g.slots[slot];
  const preview=picked||hover<0?picked:baseTower(hover,0);
  if(preview&&preview.kind!==5&&unlocked(slot)<=state.day){
    const [x,y]=pads[slot],r=radius(preview),col=towers[preview.kind][3];
    circle(x,y,r,col+'13',1,true);c.setLineDash([6,7]);circle(x,y,r,col+'ab',1.8);c.setLineDash([])
  }
  glow(39,200,72,'#f4518c64');
  for(let i=0;i<3;i++){
    c.save();c.translate(39,200);c.rotate(time*(i%2?.55:-.45));c.setLineDash([11,6]);circle(0,0,16+6*i,['#ff5275','#ff8d8a','#f571ad'][i],3);c.restore()
  }
  pixels(monsters[0],39,200,{x:'#ff7493',w:'#ffffff',o:'#180f3f'},2);
  text('Интернет',42,249,'#ffc4da',13);
  const safe=g.hp>35?'#5cf5c7':'#ff656b';
  glow(718,200,80,safe+'66');
  for(const [x,y,z] of [[685,174,3],[726,174,3],[704,154,5]]){
    rect(x-3,y-3,35,18*z+8,'#0b0c28');rect(x,y,29,18*z,'#797aa7');
    rect(x+2,y+2,25,18*z-2,'#3f4777');
    for(let i=0;i<z;i++){
      const top=y+3+18*i;
      rect(x+2,top,25,14,'#121832');rect(x+5,top+3,12,2,'#758bc2');rect(x+5,top+8,8,2,'#586ba0');
      rect(x+19,top+5,5,5,(Math.floor(time*3)+i)%4?safe:'#507089')
    }
    rect(x,y+18*z,29,3,safe)
  }
  rect(680,257,81,22,'#171b3c');text('Серверы',720,273,'#b4ffed',13);
  if(w?.shield)circle(716,202,50,'#87ffe6',4);
  pads.forEach(([x,y],i)=>{
    const t=g.slots[i],locked=state.day<unlocked(i),col=t?towers[t.kind][3]:locked?'#7581a5':'#a6c2ff';
    if(t&&support(t))glow(x,y,78,col+'32');
    if(t?.kind===4)g.slots.forEach((a,j)=>{if(a&&!support(a)&&amp(j)&&dist(pads[i],pads[j])<=radius(t)){
      c.setLineDash([3,5]);line([pads[i],pads[j]],'#c196ffbb',2);c.setLineDash([])
    }});
    const oct=(r,dy,fill)=>{
      c.fillStyle=fill;c.beginPath();
      for(let j=0;j<8;j++){const a=(j+.5)*Math.PI/4;c.lineTo(x+Math.cos(a)*r,y+dy+Math.sin(a)*r)}
      c.closePath();c.fill()
    };
    if(t&&hot(t)){
      glow(x,y,60,'#ffca4aad');
      c.save();c.translate(x,y);c.rotate(time*2);c.setLineDash([9,7]);circle(0,0,38,'#ffe898',4);c.restore()
    }
    if(i===slot){glow(x,y,59,'#a793ff62');oct(35+Math.sin(time*4),1,'#fff3b1')}
    oct(33,7,'#0a1026');oct(31,5,t?palette(t.kind).d:'#484679');oct(30,0,i===slot?'#f8cb73':col);oct(28,0,'#171b3c');oct(23,0,t?'#323b67':'#303963');
    if(locked){
      rect(x-6,y-9,12,11,col);rect(x-3,y-6,6,6,'#303963');rect(x-9,y-2,18,12,col);rect(x-1,y+1,3,6,'#303963');
      rect(x-24,y+12,48,15,'#151931');text('День '+unlocked(i),x,y+24,'#dadbf9',11)
    }else if(!t&&moving>=0){
      text('+'+two(i+1),x,y+5,'#90ffe1',15)
    }else if(!t){
      rect(x-9,y-2,18,4,i===slot?'#ffe099':col);rect(x-2,y-9,4,18,i===slot?'#ffe099':col);
      for(let j=0;j<4;j++)rect(x+[-20,17,17,-20][j],y+[-19,-19,16,16][j],3,3,col)
    }else{
      const k=t.kind;
      if(t.level>=2)for(const side of [-1,1]){
        rect(x+side*22-4,y-15,8,27,'#0c1330');rect(x+side*22-2,y-12,4,19,col);
        if(t.level>=4)rect(x+side*22-2,y-21,4,6,'#fff1c4')
      }
      if(t.level===5){circle(x,y,34,col,1);glow(x,y,42,col+'56')}
      glow(x,y-6,29,col+'97');pixels(designs[k],x,y-6+Math.sin(time*2+i)*1.5,palette(k),3);
      rect(x-17,y+15,34,8,'#0d1330');
      for(let j=0;j<5;j++)rect(x-14+j*6,y+17,4,4,j<t.level?col:'#3e4766');
      if(t.branch>=0)text(t.branch?'»':'◆',x+23,y-20,'#fff2a1')
    }
  });
  const a=freezeArt||!speed||dlg.open?1:Math.min(1,(now-lastTick)*speed/2000);
  if(w){
    for(const e of w.units){
      if(e.delay>w.clock)continue;
      let [x,y]=point(e.prev+(e.pos-e.prev)*a,e.lane);
      const boss=e.kind===4,color=w.freeze?'#80efff':foes[e.kind][1],z=boss?4:3;
      y+=Math.sin(time*5+e.id)*2;
      drawnEnemies.push({enemy:e,x,y});
      if(boss){
        glow(x,y,64,'#ff3e926d');
        for(let k=0;k<8;k++){const a=k*Math.PI/4+time;rect(x+Math.cos(a)*38,y+Math.sin(a)*36,5,5,color)}
      }
      const rows=monsters[e.kind];
      pixels(rows,x,y+3,{x:'#120e2a',w:'#120e2a',o:'#120e2a'},z);
      pixels(rows,x,y,{x:color,w:'#fff9dd',o:'#251736'},z);
      const b=boss?55:29,top=y-(boss?39:23);
      rect(x-b/2-1,top-1,b+2,6,'#11132c');rect(x-b/2,top,b*e.hp/e.max,4,color)
    }
    for(const f of w.fx){
      const p=freezeArt ? .45 : (!speed||dlg.open ? .35 : Math.min(1,Math.max(0,(a-(f.time-w.clock+4)/6)*2)));
      if(p>=1)continue;
      const [x,y]=f.at;
      if(f.source>=0){
        c.globalAlpha=1-p;
        line([pads[f.source],f.at],f.color,5);line([pads[f.source],f.at],'#fffbea',2);
        glow(x,y,24,f.color+'db')
      }
      if(f.ring)circle(x,y,Math.max(3,f.ring*p),f.color,3);
      for(let j=0;j<7;j++)rect(x+Math.cos(j*2.7)*p*30,y+Math.sin(j*2.7)*p*30,4,4,j%2?'#fff':f.color);
      c.globalAlpha=1
    }
  }
  if(w?.units.some(e=>e.kind===4&&e.delay<=w.clock)){
    const boss=w.units.find(e=>e.kind===4);
    rect(255,7,258,35,'#130f26ee');
    text('Шифровальщик · '+Math.ceil(100*boss.hp/boss.max)+'%',384,27,'#ffd9ee',14);
    rect(263,33,242,5,'#563554');rect(263,33,242*boss.hp/boss.max,5,'#ff57a3')
  }
  if(g.hp<=35){c.strokeStyle='#ff5a78';c.lineWidth=7;c.strokeRect(0,0,768,400)}
}
const visibleZones=()=>zoom<0?Array.from({length:countSites()},(_,i)=>i):[zoom];
const mapX=x=>x+94,mapY=y=>Math.round(y*.71)+13;
const tones=['#ac9aff','#65efcd','#ffaf62'];
const targetClass=i=>moving<0?'':i===moving?' sourcePad':!d().slots[i]&&state.day>=unlocked(i)?' openPad':'';
function campusView(w){
  const sections=visibleZones(),h=310*sections.length;
  const tabs=button('zoom-9','Вся сеть',zoom<0?'chosen':'')+companies.slice(0,countSites()).map((c,z)=>button('zoom-'+z,c.tag+' · '+health(z)+'%',zoom===z?'chosen':'')).join('');
  return '<div class="mapTabs">'+tabs+'</div><div class="cityScroll '+(zoom<0?'':'focused')+'"><div class="tdField cityField" style="aspect-ratio:1040/'+h+'"><canvas id="perimeter" width="1040" height="'+h+'" aria-label="Общий периметр и серверы компаний"></canvas>'+
    sections.map((z,row)=>pads.map(([x,y],j)=>{
      const i=z*10+j,t=d().slots[i];
      return '<button class="tdPad'+targetClass(i)+'" aria-label="'+companies[z].tag+' · площадка '+(i+1)+' · '+(t?towers[t.kind][0]:'свободна')+'" aria-pressed="'+(slot===i)+'" style="left:'+mapX(x)/10.4+'%;top:'+(mapY(y)+310*row)*100/h+'%" data-do="td:pad-'+i+'"></button>'
    }).join('')).join('')+(drone(w)?'<div class="courier">'+button('drop','<i></i><b>+1 ◆</b>','tdDrone')+'</div>':'')+'</div></div>'
}
function drawCampus(canvas,now){
  const g=d(),w=g.wave,c=canvas.getContext('2d'),time=freezeArt?0:now/1000;
  const frame=freezeArt||!speed||dlg.open?1:Math.min(1,(now-lastTick)*speed/2000);
  c.imageSmoothingEnabled=false;c.lineJoin='round';
  const rect=(x,y,b,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),b,h)};
  const text=(s,x,y,color,size=15)=>{c.fillStyle=color;c.textAlign='center';c.font='600 '+size+'px Rubik, sans-serif';c.fillText(localText(s),x,y)};
  const stroke=(pts,color,size)=>{c.strokeStyle=color;c.lineWidth=size;c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.stroke()};
  const pixels=(rows,x,y,pal,z)=>rows.forEach((row,j)=>[...row].forEach((a,i)=>{if(pal[a])rect(x+(i-row.length/2)*z,y+(j-rows.length/2)*z,z,z,pal[a])}));
  const circ=(x,y,r,col,b=2)=>{c.strokeStyle=col;c.lineWidth=b;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()};
  const sections=visibleZones();
  for(let row=0;row<sections.length;row++){
    const n=sections[row],hue=tones[n],hp=health(n),safe=hp>35?'#67f6c6':'#ff7688',info=companies[n];
    const units=w?.units.filter(e=>zone(e)===n)||[],boss=units.find(e=>e.kind===4&&e.delay<=w.clock);
    c.save();c.translate(0,row*310);c.beginPath();c.rect(0,0,1040,310);c.clip();
    rect(0,0,1040,310,'#15152c');c.drawImage(district(n),91,0,773,310);
    rect(91,0,773,310,'#0e10274a');rect(0,0,1040,4,hue);
    const route=[[45,0],[45,310]];
    stroke(route,'#454164',17);stroke(route,'#151730',12);
    for(let i=(time*37)%29;i<310;i+=29)rect(43,i,4,8,hue);
    const real=([x,y])=>[mapX(x),mapY(y)];
    for(let l=0;l<2;l++){
      const route=path.map(([x,y])=>real([x,l?400-y:y]));
      const edge=l?'#ffa959':'#69dfff';
      for(const [width,col] of [[30,'#0c1026'],[25,edge],[21,'#181a3e'],[15,l?'#48324b':'#224262']])stroke(route,col,width);
      for(let j=112+(time*24)%62;j<length-90;j+=62){
        const [x,y]=real(point(j,l)),[xx,yy]=real(point(j+5,l));
        c.save();c.translate(x,y);c.rotate(Math.atan2(yy-y,xx-x));stroke([[-4,-4],[1,0],[-4,4]],edge,2);c.restore()
      }
    }
    const mid=mapY(200);
    for(const [from,to] of [[45,205],[735,872]]){
      const road=[[from,mid],[to,mid]];
      stroke(road,'#0f132b',27);stroke(road,hue,22);stroke(road,'#201e43',18)
    }
    circ(45,mid,32,hue,3);rect(21,mid-20,48,40,'#151733');
    pixels(monsters[n?3:0],45,mid,{x:hue,w:'#fff',o:'#161931'},3);
    text('0'+(n+1),45,mid+57,hue,17);
    for(let i=0;i<10;i++){
      const k=n*10+i,[x,y]=real(pads[i]),t=g.slots[k],col=t?towers[t.kind][3]:'#abb9f9',picked=slot===k;
      if(picked&&(t||hover>=0)){
        const sample=t||baseTower(hover,0);
        if(sample.kind!==5){c.save();c.translate(x,y);c.scale(1,.71);c.setLineDash([6,5]);circ(0,0,radius(sample),col+'aa',2);c.restore()}
      }
      if(t?.kind===4)g.slots.forEach((v,j)=>{if(v&&!support(v)&&sector(j)===n&&dist(pad(k),pad(j))<=radius(t)){
        c.setLineDash([4,5]);stroke([[x,y],real(pad(j))],col,2);c.setLineDash([])
      }});
      const tile=(r,color,dy=0)=>{
        c.fillStyle=color;c.beginPath();
        for(let l=0;l<8;l++){const a=(l+.5)*Math.PI/4;c.lineTo(x+Math.cos(a)*r,y+dy+Math.sin(a)*r)}c.fill()
      };
      if(picked||t&&hot(t))tile(32+Math.sin(time*4)*2,'#ffec92');
      tile(28,'#0a0e27',4);tile(27,col);tile(24,'#1b2143');tile(20,t?'#373767':'#29305c');
      if(t){
        pixels(designs[t.kind],x,y-4,palette(t.kind),2);
        for(let j=0;j<5;j++)rect(x-14+j*6,y+11,4,5,j<t.level?col:'#626a98');
        if(hot(t)){c.setLineDash([5,4]);circ(x,y,31,'#ffb44d',3);c.setLineDash([])}
      }else if(state.day<unlocked(k))text('Д'+unlocked(k),x,y+5,col,14);
      else if(moving>=0)text('+'+two(k+1),x,y+5,'#90ffe1',15);
      else{rect(x-9,y-2,18,4,col);rect(x-2,y-9,4,18,col)}
    }
    rect(864,0,176,310,'#14152c');rect(864,0,176,4,hue);rect(864,4,2,306,'#55537b');
    text(info.tag,952,37,hue,21);text(info.domain,952,60,'#c7c9ea',15);
    for(let x=899;x<1001;x+=37){
      const dy=x===936?-10:0;
      rect(x-3,108+dy,36,82,'#747fab');rect(x,111+dy,30,76,'#252846');
      for(let j=0;j<5;j++){const y=114+dy+14*j;rect(x+1,y,28,12,'#10142a');rect(x+4,y+3,12,2,'#99a5cb');rect(x+20,y+4,5,4,(Math.floor(time*4)+x+j)%4?safe:'#5a5278')}
      rect(x-3,190+dy,36,3,safe)
    }
    if(w?.shield)circ(952,148,74,'#78efda',2);
    text(hp+'%',952,230,safe,21);rect(887,242,130,8,'#393951');rect(887,242,1.3*hp,8,safe);
    text(w?'Целей · '+units.length:'Сервер '+(n+1),952,282,'#cbcdf2',16);
    for(const e of units){
      if(e.delay>w.clock)continue;
      const [x,y]=real(point(e.prev+(e.pos-e.prev)*frame,e.lane)),elite=e.kind===4;
      drawnEnemies.push({enemy:e,x,y:y+310*row});
      const color=w.freeze?'#82faff':elite?['#ff669e','#ffdb52','#ff7762'][n]:foes[e.kind][1];
      const sprite=elite&&n?monsters[n===1?3:1]:monsters[e.kind],z=elite?(n?5:3):2;
      if(elite)circ(x,y,31+2*Math.sin(time*6),color,2);
      pixels(sprite,x,y+2,{x:'#080923',w:'#080923',o:'#080923'},z);
      pixels(sprite,x,y,{x:color,w:'#fff8eb',o:'#351d38'},z);
      const width=elite?46:22,top=y-(elite?32:17);
      rect(x-width/2-1,top-1,width+2,5,'#10152c');rect(x-width/2,top,width*e.hp/e.max,3,color)
    }
    for(const f of w?.fx||[]){
      if(zone(f)!==n)continue;
      const to=real(f.at);
      if(f.source>=0){const ray=[real(pad(f.source)),to];stroke(ray,f.color,5);stroke(ray,'#fff',1.8)}
      if(f.ring)circ(...to,Math.min(33,f.ring*.5),f.color,2)
    }
    if(boss){
      rect(332,9,270,30,'#1e1636');text(info.boss+' · '+Math.ceil(100*boss.hp/boss.max)+'%',467,29,'#ffe9fa',16);
      rect(332,38,270*boss.hp/boss.max,4,'#ff76aa')
    }
    c.restore()
  }
}
function animation(){
  if(showing&&!showing.isConnected){
    const el=document.querySelector('.tdItem:hover,.tdPad:hover,.threatBtn:hover,.tdTower[data-do]:hover');
    showIntel(el)
  }
  const canvas=$('#perimeter');
  if(!canvas||tab!=='security')return;
  const now=performance.now();
  if(!document.hidden&&(!freezeArt||painted!==canvas)){drawnEnemies.length=0;if(countSites()>1)drawCampus(canvas,now);else draw(canvas,now);if(cursor)pointAtEnemy()}
  painted=canvas
}
setInterval(animation,50);
const button=(code,label,style='',off=false)=>'<button data-do="td:'+code+'" class="'+style+'" '+(off?'disabled':'')+'>'+label+'</button>';
// The forecast and the actual wave use the same local variations.
const waveType=(kind,i,z)=>z&&kind!==4&&i%4===0?(z===1?2:3):kind;
const enemyIcons=monsters.map((rows,i)=>sprite(rows,{x:foes[i][1],w:'#fff8e4',o:'#211e3e'},2));
const fieldGuide=[
  ['Толпа мелких пакетов','Анти-DDoS накрывает группу одним взрывом. Фильтр удержит её в зоне огня.',[1,3]],
  ['Много здоровья','Антивирус наносит вирусу двойной урон. Оставь приоритет «Вирусы» и поставь рядом анализатор.',[2,4]],
  ['Самый быстрый','Поставь фильтр перед поворотом. Firewall со специализацией «Скорость» успеет сделать больше выстрелов.',[3,0]],
  ['Идёт группами','Анти-DDoS задевает соседних ботов. Облачная защита добирает одиночные цели в любом месте сектора.',[1,5]],
  ['Босс','У облачной защиты выбери «Самая мощная». Она достанет босса с самого входа. Рядом поставь анализатор.',[5,4]]
];
const tactics=[
  'Одна цель за выстрел. Быстрая стрельба полезна против спама и уцелевших мелких пакетов.',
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
  return '<div class="threatFacts"><b>'+enemyName(k)+' · '+trait+'</b><small>Скорость '+foes[k][3]+' ед./мин · прорыв −'+(k===4?40:10)+'% здоровья</small></div>'+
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
    info='Урон '+hit+(k===2?' · по вирусу '+hit*2:k===1?' · взрыв '+splash(t):'')+' · '+(4/period(t)).toLocaleString('ru-RU',{maximumFractionDigits:1})+' выстр./мин'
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
  const px=(x-rect.left)*canvas.width/rect.width,py=(y-rect.top)*canvas.height/rect.height;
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
      const free=pads.map((_,j)=>10*n+j).filter(k=>!d().slots[k]&&state.day>=unlocked(k));
      return '<div class="destinations">'+button('zoom-'+n,c.tag+' · '+health(n)+'% '+ic('arrow',15),'transferSite'+(zoom===n?' selected':''))+
        '<div>'+(free.map(k=>button('pad-'+k,two(k+1),'targetSlot',available()<150)).join('')||'<small>Свободных мест нет</small>')+'</div></div>'
    }).join('')+
    '<small>Занятую площадку на карте можно выбрать для обмена двух башен за те же 150 ₽.</small>'+
    button('move','Отмена','action')+'</div>'
}
function relocate(from,to){
  const g=d(),t=g.slots[from],other=g.slots[to];
  if(!t||from===to||!Number.isInteger(to)||to<0||to>=g.slots.length||state.day<unlocked(to))return;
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
const research=['+18% к урону','+14 к радиусу взрыва','+15% к урону','+16 к радиусу фильтра','+8 п. п. к усилению','+10% к урону'];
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
const drone=w=>w&&!w.collected&&w.clock>=16&&w.clock<84;
function view(){
  const g=d(),w=g.wave,n=waveNo(),waiting=g.dayWave<5&&!w;
  const headline=w?'Волна '+n+' · '+(countSites()>1&&n%5===0?'Боссы':foes[(n-1)%5][0]):waiting?'Волна '+n+' в '+clock(times[g.dayWave]):'Смена под защитой';
  const info=w?'Осталось '+w.units.length+' · прорывов '+w.escaped:waiting?'Дальше · '+foes[(n-1)%5][0]:'Без прорывов · '+g.wins+' из 5';
  const status=w?(w.freeze?'Стоп · '+Math.ceil(w.freeze/4)+' мин':w.shield?'Щит · '+w.shield:'Идёт атака'):'Оборона';
  const action=waiting?button('start',ic('play',16)+'Вызвать волну','tdGo'):w?button('play',ic(speed?'pause':'play',16)+(speed?'Пауза':'Продолжить'),'tdGo'):button('help','Правила','tdGo');
  const mode=button('auto',g.auto?'Автотактика вкл.':'Автотактика выкл.','tdToggle'+(g.auto?' enabled':''));
  const tactics=['Стоп · 6 мин','Щит · 3 пакета'].map((a,k)=>button('skill-'+k,ic(k?'shield':'pause',16)+(w?.used.includes(k)?'Использовано':a),'tdSkill',!w||w.used.includes(k))).join('');
  return '<section class="td '+(countSites()>1?'campus':'')+'"><div class="tdTop"><h2>'+ic('shield',24)+'Кибероборона</h2><div class="tdHealth">'+(countSites()>1?'Мин. защита':'Защита')+' <meter max="100" value="'+minimum()+'"></meter>'+minimum()+'%</div><b>'+careerIcon()+'Отдел · '+money(available())+'</b>'+button('lab','Лаборатория · '+g.chips+' ◆','improve labOpen')+button('help','Как играть','improve')+'</div>'+
  guide()+'<div class="tdGrid"><div><div class="frame tdBoard"><div class="tdHead"><div><b>'+headline+'</b><small>'+info+'</small></div><span class="'+(w?'tdAlert':'')+'">'+status+'</span>'+action+'</div>'+
  (countSites()>1?campusView(w):'<div class="routes"><b>Нагрузка '+(w?.level||loadLevel())+'/25</b>'+[0,1].map(l=>'<span>'+(l?'Юг':'Север')+' · '+(w?w.units.filter(e=>e.lane===l).length:waiting?plan(n).filter((_,i)=>laneFor(n,i)===l).length:0)+'</span>').join('')+'</div>'+
  '<div class="tdField"><canvas width="768" height="400" id="perimeter" aria-label="Маршрут пакетов от интернета к серверам"></canvas>'+
  pads.map(([x,y],i)=>'<button class="tdPad'+targetClass(i)+'" aria-label="Площадка '+(i+1)+' · '+(g.slots[i]?towers[g.slots[i].kind][0]:unlocked(i)>state.day?'закрыта':'свободна')+'" aria-pressed="'+(slot===i)+'" style="left:'+x/7.68+'%;top:'+y/4+'%" data-do="td:pad-'+i+'"></button>').join('')+
  (drone(w)?button('drop','<i></i><b>+1 ◆</b>','tdDrone'):'')+
  '</div>')+'<div class="tdTools">'+tactics+mode+'</div></div><div class="tdNews">'+ic('log',17)+'<span>'+g.note+'</span></div></div>'+
  '<aside class="frame tdSide">'+buildView()+'</aside></div>'+
  '<div class="frame tdBottom"><div><b>Смена '+state.day+' · отражено '+g.wins+'/5</b><small>Пакетов уничтожено · '+g.kills+' · прорывов '+g.leaks+' · доходы +'+money(g.income)+' · расходы −'+money(g.spent)+'</small></div>'+
  button('factory',g.factory?'Автоулучшение · '+(g.autoBuild?'вкл.':'выкл.'):'Автоулучшение · 1 500 ₽','improve'+(g.autoBuild?' enabled':''),!g.factory&&available()<1500)+'</div></section>'
}
function help(){
  modal('Кибероборона','<p>Пять волн за смену. Каждая пятая с боссом. Оборона идёт по игровым часам даже на других вкладках. Нажми «Вызвать волну», чтобы начать раньше. На паузе можно строить.</p>'+
    '<h3>Выбери площадку «+»</h3><p>Башни стреляют сами. На третьем уровне выбери специализацию. Зоны анализаторов не складываются. При продаже возвращается 90% цены покупки и оплаченных улучшений. Перенос и бесплатные уровни в сумму не входят. Наведи курсор на защиту или угрозу для подсказки. На телефоне нажми тип угрозы или название установленной башни. Первый Firewall бесплатный. Во второй и третий дни откроются ещё по две площадки.</p>'+
    '<h3>Группа компаний</h3><p>У каждой сети свои серверы и десять площадок. Выбери район для увеличения. Башни работают в своём секторе, общие способности доступны раз за волну. За 150 ₽ перенеси башню в любой район. Если выбрать занятую площадку, можно обменять башни. Для личной премии к концу смены у каждого сервера должно остаться больше 80% здоровья, а доля закрытых заявок должна быть выше 80%. Урон и последствия прорыва получит конкретная компания. Новые районы вступают в бой со следующей волны.</p>'+
    '<h3>Два маршрута</h3><p>Север и юг сходятся у серверов. Счётчики показывают оставшиеся цели с учётом подкрепления. Урон и число противников зависят от уровня админа до 25-го включительно. Уровень фиксируется в начале волны.</p>'+
    '<p>Выбери башню и переключи приоритет цели. Раз в волну на 6 минут можно разогнать одну башню. Радиус +42, урон +65%, у поддержки усиливается эффект. Клик по дрону в центре карты даёт чип для лаборатории.</p>'+
    '<h3>Противники</h3><p>Красные DDoS идут толпой. Фиолетовые вирусы живучие, жёлтый спам быстрый, оранжевые боты идут группами. Розовый босс снимает 40% защиты. Обычный прорыв снимает 10%. При нуле защита перезапускается, стресс растёт на 10.</p>'+
    '<h3>Тактика</h3><p>Один раз за волну можно остановить пакеты на 6 минут и поглотить три прорыва щитом. Автотактика применяет способности ближе к серверам. Если пропустить волну кнопкой «Дальше», бой всё равно рассчитывается.</p>'+
    '<h3>Бюджет отдела</h3><p>Утром компания выделяет 750–1 500 ₽ в зависимости от доверия. За волну без прорыва дают 150–500 ₽, за победу над боссом ещё 1 500 ₽. За пять чистых волн +750 ₽. Каждую пятую смену +3 000 ₽. Личные деньги и зарезервированные ставки не расходуются.</p>'+
    '<p>Автоулучшение покупается один раз. После волны оно улучшит одну башню, оставит минимум 900 ₽ и не выберет специализацию за тебя.</p>'+btn('close','К обороне','action primary'))
}
function action(arg){
  const [cmd,num]=arg.split('-'),k=+num,g=d(),t=g.slots[slot];
  hideIntel();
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
  if(cmd==='pad'&&Number.isInteger(k)&&k>=0&&k<g.slots.length){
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
  if(cmd==='build'&&!t&&unlocked(slot)<=state.day&&towers[k]&&debit(towers[k][1])){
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
return {healths,init,expand,minute,addEvent,settle,receipt,view,animation,active,danger,action}
})();
