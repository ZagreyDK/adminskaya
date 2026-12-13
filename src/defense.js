const defense=(()=>{
const pads=[[208,166],[77,112],[254,252],[398,155],[430,233],[570,208],[205,333],[574,315],[392,67],[696,78]];
const path=[[38,200],[132,200],[132,94],[318,94],[318,306],[502,306],[502,130],[637,130],[637,232],[728,232]];
const distances=[0],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
for(let i=1;i<path.length;i++)distances.push(distances[i-1]+dist(path[i],path[i-1]));
const length=distances.at(-1);
function point(pos){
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
  ['Облачная защита',3500,1000,'#ff97ce','Бьёт по всей карте']
];
const foes=[
  ['DDoS','#ff606d',20,48],['Вирус','#be88ff',71,36],
  ['Спам','#ffcf54',28,54],['Ботнет','#ff9457',43,46],['Шифровальщик','#f34e99',430,32]
];
const times=[30,130,230,330,430],branches=['Мощность','Скорость'];
const d=()=>state.defense;
const unlocked=i=>i<6?1:i<8?2:3;
const baseTower=(kind,paid)=>({kind,paid,level:1,branch:-1,cd:0});
const cost=t=>[0,400,800,1500,3000][t.level];
const sale=t=>Math.floor(t.paid*7/10);
const support=t=>t.kind===3||t.kind===4;
const radius=t=>towers[t.kind][2]+(t.level-1)*6+(support(t)&&t.branch===1?52:0);
const boost=t=>[0,25,32,40,50,60][t.level]+(t.branch===0?18:0);
const power=t=>Math.round([0,10,18,32,55,100][t.level]*[1,.9,2,0,0,2.4][t.kind]*(t.branch===0?1.55:1));
const period=t=>[4,6,6,0,0,5][t.kind]-(t.branch===1?2:0);
const waveNo=()=>d().count+(d().wave?0:1);
const active=()=>!!d()?.wave;
const danger=()=>!!d()&&(d().hp<=35||active()&&d().wave.units.some(e=>e.pos>length*.80||e.kind===4&&e.pos>length*.5));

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
  if(g.day===state.day||state.career.paid===state.day)return;
  g.day=state.day;g.dayWave=0;g.income=g.spent=g.leaks=g.wins=g.kills=0;
  g.hp=100;g.wave=null;g.partial=state.min>0;
  if(g.partial){
    // Migration mid-shift never simulates past waves.
    g.dayWave=times.filter(t=>t<=state.min).length;
    g.count+=g.dayWave;
  }
  credit(1000);
  event('Компания выделила 1 000 ₽ на смену.'+(state.day===2||state.day===3?' Открыты ещё две площадки.':''),'ok')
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
  const cycle=Math.floor((n-1)/5);
  const number=Math.min(24,[7,5,10,12,8][kind]+cycle);
  const types=Array.from({length:number},(_,i)=>kind===4?(i%2?3:0):kind===3?(i%3?3:0):kind===2?(i%3?2:0):kind===1?(i%2?1:0):0);
  if(kind===4)types.splice(Math.floor(number/2),0,4);
  return types
}
function start(){
  const g=d();
  if(!g||g.wave||g.dayWave>=5||state.min>=480)return;
  const n=++g.count,types=plan(n);
  g.dayWave++;
  const scale=(1+Math.min(3.8,(n-1)*.075))*(1+Math.floor((n-1)/5)*.37);
  g.wave={n,clock:0,escaped:0,hits:0,freeze:0,shield:0,used:[],fx:[],units:types.map((kind,i)=>{
    const hp=Math.round(foes[kind][2]*scale);
    return {kind,hp,max:hp,pos:0,prev:0,delay:Math.floor(i*76/types.length),id:i}
  })};
  for(const t of g.slots)if(t)t.cd=0;
  event('Волна '+n+' · '+foes[(n-1)%5][0]+(n%5===0?' · босс на линии!':''));tell(g.note);
}
function inZone(i,e){return dist(pads[i],point(e.pos))<=radius(d().slots[i])}
function amp(i){
  let amount=0;
  d().slots.forEach((t,k)=>{if(t?.kind===4&&k!==i&&dist(pads[i],pads[k])<=radius(t))amount=Math.max(amount,boost(t))});
  return amount
}
function effect(w,e,color,source=-1,ring=0){
  w.fx.push({source,at:point(e.pos),color,ring,time:w.clock});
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
  g.hp=Math.max(0,g.hp-(e.kind===4?40:10));
  if(w.escaped===1||e.kind===4){
    const type=['offlines2','offlines3','offlines6','offlines4','restorefile'][e.kind];
    const notes=['Портал взял отгул. Заявления на отгул тоже оформляются на портале.','На сетевом диске пропало всё, кроме надежды.','Почта ушла в отпуск без автоответчика.','Принтер отказался участвовать в происходящем.','Смету требуют вернуть из вчерашнего дня. Желательно вместе с курсом валют.'];
    const created=addTicket(type);
    const q=created?state.queue.at(-1):state.queue.find(x=>x.id===type);
    if(q)q.wave=w.n;
    event('Прорыв · '+(q?'№'+q.n+' · ':'')+notes[e.kind],'bad');tell(g.note);
    changeStress(4)
  }
  if(g.hp===0){
    changeStress(10);g.hp=100;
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
  g.wave=null;
  const amount=reward+(w.boss?1500:0);
  event('Волна '+w.n+(w.escaped?' · прорывов '+w.escaped:' отражена')+(w.boss?' · босс побеждён':'')+(amount?' · +'+money(amount):''),w.escaped?'bad':'ok');
  tell(g.note);
  if(g.autoBuild){
    const i=g.slots.map((_,i)=>i).filter(i=>{const t=g.slots[i];return t&&t.level<5&&t.level!==2&&cost(t)<=available()-900})
      .sort((a,b)=>cost(g.slots[a])-cost(g.slots[b]))[0];
    if(i!=null)upgrade(i)
  }
}
function step(){
  const g=d(),w=g.wave;
  const live=w.units.filter(e=>e.delay<=w.clock);
  if(g.auto){
    if(live.some(e=>e.pos>length*.52))skillUse(0);
    if(live.some(e=>e.pos>length*.81))skillUse(1)
  }
  g.slots.forEach((t,i)=>{
    if(!t||support(t))return;
    if(t.cd>0)t.cd--;
    if(t.cd)return;
    const targets=live.filter(e=>e.hp>0&&inZone(i,e)).sort((a,b)=>b.pos-a.pos);
    const e=t.kind===2?targets.find(e=>e.kind===1)||targets[0]:targets[0];
    if(!e)return;
    effect(w,e,towers[t.kind][3],i,t.kind===1?76:0);t.cd=period(t);
    const damage=Math.round(power(t)*(1+amp(i)/100));
    const affected=t.kind===1?live.filter(a=>a.hp>0&&dist(point(a.pos),point(e.pos))<=76):[e];
    for(const a of affected){
      a.hp-=damage*(a.kind===1&&t.kind===2?2:1);
      if(a.hp<=0){
        g.kills++;w.hits++;effect(w,a,foes[a.kind][1],-1,17);
        if(a.kind===4){credit(1500);w.boss=true;event('Босс повержен · +1 500 ₽','ok')}
      }
    }
  });
  for(const e of live){
    if(e.hp<=0||w.freeze>0)continue;
    let slow=0;
    g.slots.forEach((t,i)=>{if(t?.kind===3&&inZone(i,e))slow=Math.max(slow,Math.min(48,boost(t)*.77))});
    e.pos+=foes[e.kind][3]*(1-slow/100)/4;
    if(e.pos>=length){breach(w,e);e.hp=0}
  }
  w.units=w.units.filter(e=>e.hp>0);
  if(w.freeze>0)w.freeze--;
  w.clock++;
  if(!w.units.length)finish()
}
function minute(){
  const g=d();if(!g)return false;
  if(!g.wave&&g.dayWave<5&&state.min===times[g.dayWave]){start();lastTick=performance.now();return true}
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
  const text=(s,x,y,color,size=12)=>{c.fillStyle=color;c.textAlign='center';c.font='600 '+size+'px Rubik, sans-serif';c.fillText(s,x,y)};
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
  if(!bg){
    const sky=c.createLinearGradient(0,0,0,400);sky.addColorStop(0,'#2d2857');sky.addColorStop(.55,'#1a2348');sky.addColorStop(1,'#111831');
    rect(0,0,768,400,sky);
    glow(175,10,245,'#7457ea36');glow(728,360,245,'#33aeb038');
    for(let i=8;i<768;i+=20)for(let j=8;j<400;j+=20)rect(i,j,2,2,'#7988ba39');
    let seed=217;
    const rnd=n=>{seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)};
    for(let i=0;i<93;i++){
      const x=8*rnd(96),y=8*rnd(50),l=8*(rnd(7)+2),a=i%2?1:-1;
      line([[x,y],[x+l,y],[x+l+16,y+16*a],[x+l+52,y+16*a]],'#525d913c',2);
      rect(x-2,y-2,5,5,'#54679759');rect(x+l+50,y+16*a-2,5,5,'#6f80b351')
    }
    for(const [x,y] of [[43,317],[694,331],[386,360],[262,30],[48,36],[519,64],[714,147],[155,267],[618,365]]){
      for(let j=0;j<5;j++){
        rect(x+j*7-14,y-20,3,40,'#59618b');rect(x-21,y+j*7-14,42,3,'#59618b')
      }
      rect(x-17,y-17,34,34,'#0e1128');rect(x-15,y-15,30,30,'#38416c');rect(x-12,y-12,24,24,'#1a2042');
      rect(x-9,y-9,5,4,'#586192');for(let j=0;j<3;j++)rect(x-8,y+j*4,16,2,'#374066')
    }
    c.lineJoin='round';
    for(const [size,col] of [[46,'#101427'],[40,'#3f5886'],[36,'#283861'],[32,'#172043'],[26,'#293559']])line(path,col,size);
    c.setLineDash([6,8]);line(path,'#7c97c575',2);c.setLineDash([]);
    for(let k=60;k<length-40;k+=86){
      const [x,y]=point(k),[xx,yy]=point(k+3);
      c.save();c.translate(x,y);c.rotate(Math.atan2(yy-y,xx-x));line([[-4,-6],[2,0],[-4,6]],'#758dbd',3);c.restore()
    }
    bg=document.createElement('canvas');bg.width=768;bg.height=400;bg.getContext('2d').drawImage(canvas,0,0)
  }else c.drawImage(bg,0,0);
  const trail=w?(w.freeze?'#60e8fd':'#ff868b'):'#a28dff';
  for(let k=(time*40)%94;k<length;k+=94){
    const [x,y]=point(k);rect(x-2,y-2,4,4,trail)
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
  glow(724,226,79,safe+'55');
  rect(699,187,51,82,'#0a0f25');rect(702,190,45,75,'#60729a');rect(706,194,37,68,'#283658');
  for(let i=0;i<4;i++){
    const y=197+16*i;rect(708,y,33,13,'#0e1731');rect(711,y+3,17,3,'#586ba0');rect(711,y+8,12,2,'#586ba0');
    rect(733,y+4,5,5,(Math.floor(time*3)+i)%4?safe:'#507089')
  }
  rect(701,265,47,3,safe);text('Серверы',724,287,'#c7f8ff',13);
  if(w?.shield)circle(724,227,49,'#87ffe6',4);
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
    if(i===slot){glow(x,y,59,'#a793ff62');oct(35+Math.sin(time*4),1,'#fff3b1')}
    oct(31,4,'#0a1026');oct(30,0,i===slot?'#f8cb73':col);oct(28,0,'#171b3c');oct(23,0,t?'#323b67':'#303963');
    if(locked){
      rect(x-6,y-9,12,11,col);rect(x-3,y-6,6,6,'#303963');rect(x-9,y-2,18,12,col);rect(x-1,y+1,3,6,'#303963');
      text('День '+unlocked(i),x,y+47,'#b3bde2')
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
      let [x,y]=point(e.prev+(e.pos-e.prev)*a);
      const boss=e.kind===4,color=w.freeze?'#80efff':foes[e.kind][1],z=boss?4:3;
      y+=Math.sin(time*5+e.id)*2;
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
    rect(255,10,258,35,'#130f26ee');
    text('Шифровальщик · '+Math.ceil(100*boss.hp/boss.max)+'%',384,27,'#ffd9ee',14);
    rect(263,33,242,5,'#563554');rect(263,33,242*boss.hp/boss.max,5,'#ff57a3')
  }
  if(g.hp<=35){c.strokeStyle='#ff5a78';c.lineWidth=7;c.strokeRect(0,0,768,400)}
}
function animation(){
  const canvas=$('#perimeter');
  if(!canvas||tab!=='security')return;
  const now=performance.now();
  if(!document.hidden&&(!freezeArt||painted!==canvas))draw(canvas,now);
  painted=canvas
}
setInterval(animation,50);
const button=(code,label,style='',off=false)=>'<button data-do="td:'+code+'" class="'+style+'" '+(off?'disabled':'')+'>'+label+'</button>';
function buildView(){
  const g=d(),t=g.slots[slot];
  const title='<div class="tdCap"><b>Площадка '+two(slot+1)+'</b>'+button('help',ic('help',18),'tdIcon')+'</div>';
  if(state.day<unlocked(slot))return title+'<div class="tdBox"><h3>Участок закрыт</h3><p>Здесь можно строить с начала дня '+unlocked(slot)+'. Выбери площадку со знаком «+».</p></div>';
  if(!t)return title+'<div class="tdShop">'+towers.map(([name,price,r,color,info],k)=>
    button('build-'+k,icons[k]+'<span><b>'+name+'</b><small>'+info+'</small></span><strong>'+money(price)+'</strong>','tdItem',price>available())).join('')+'</div>'+
    '<p class="tdFoot">Выбери башню для строительства. Серым отмечены покупки, на которые пока не хватает денег.</p>';
  const type=towers[t.kind],price=cost(t),refund=sale(t),names=support(t)?['Мощность','Радиус']:branches;
  const boostText=t.kind===3?'Замедление '+Math.min(48,Math.round(boost(t)*.77))+'%':'Усиление +'+boost(t)+'%';
  const stats=support(t)?boostText:'Урон '+Math.round(power(t)*(1+amp(slot)/100))+' · выстрелов в мин '+(4/period(t)).toLocaleString('ru-RU',{maximumFractionDigits:1});
  let actions='';
  if(t.level===2)actions='<b>Специализация на уровне III</b>'+names.map((n,k)=>button('up-'+k,n+' · '+money(price),'action primary',price>available())).join('')+'<small>'+(support(t)?'Мощность усилит эффект, радиус добавит 52 ед. к зоне действия.':'Мощность даёт +55% урона. Скорость сокращает интервал на полминуты.')+' Выбор действует до продажи.</small>';
  else if(price)actions=button('up','Улучшить · '+money(price),'action primary',price>available());
  else actions='<b>Максимальный уровень</b>';
  return title+'<div class="tdBox"><div class="tdTower">'+icons[t.kind]+'<h3>'+type[0]+'</h3></div><div class="tdPips">'+[1,2,3,4,5].map(x=>'<i class="'+(x<=t.level?'lit':'')+'"></i>').join('')+'</div>'+
    '<p>Уровень '+t.level+'/5'+(t.branch>=0?' · '+names[t.branch]:'')+'</p><p>'+type[4]+'</p><b>'+stats+'</b><small>'+(t.kind===5?'Дальность · вся карта':'Радиус · '+radius(t))+(amp(slot)&&!support(t)?' · анализатор +'+amp(slot)+'%':'')+'</small>'+
    actions+(price>available()?'<small>Не хватает '+money(price-available())+'</small>':'')+button('sell','Продать за '+money(refund),'action')+'</div>'
}
function view(){
  const g=d(),w=g.wave,n=waveNo(),waiting=g.dayWave<5&&!w;
  const headline=w?'Волна '+n+' · '+foes[(n-1)%5][0]:waiting?'Волна '+n+' в '+clock(times[g.dayWave]):'Смена под защитой';
  const info=w?'Осталось '+w.units.length+' · прорывов '+w.escaped:waiting?'Дальше · '+foes[(n-1)%5][0]:'Без прорывов · '+g.wins+' из 5';
  const status=w?(w.freeze?'Стоп · '+Math.ceil(w.freeze/4)+' мин':w.shield?'Щит · '+w.shield:'Идёт атака'):'Оборона';
  const action=waiting?button('start',ic('play',16)+'Вызвать волну','tdGo'):w?button('play',ic(speed?'pause':'play',16)+(speed?'Пауза':'Продолжить'),'tdGo'):button('help','Правила','tdGo');
  const mode=button('auto',g.auto?'Автотактика вкл.':'Автотактика выкл.','tdToggle'+(g.auto?' enabled':''));
  const tactics=['Стоп · 6 мин','Щит · 3 пакета'].map((a,k)=>button('skill-'+k,ic(k?'shield':'pause',16)+(w?.used.includes(k)?'Использовано':a),'tdSkill',!w||w.used.includes(k))).join('');
  return '<section class="td"><div class="tdTop"><h2>'+ic('shield',24)+'Кибероборона</h2><div class="tdHealth">Защита <meter max="100" value="'+g.hp+'"></meter>'+g.hp+'%</div><b>'+careerIcon()+'Отдел · '+money(available())+'</b>'+button('help','Как играть','improve')+'</div>'+
  '<div class="tdGrid"><div><div class="frame tdBoard"><div class="tdHead"><div><b>'+headline+'</b><small>'+info+'</small></div><span class="'+(w?'tdAlert':'')+'">'+status+'</span>'+action+'</div>'+
  '<div class="tdField"><canvas width="768" height="400" id="perimeter" aria-label="Маршрут пакетов от интернета к серверам"></canvas>'+
  pads.map(([x,y],i)=>'<button class="tdPad" aria-label="Площадка '+(i+1)+' · '+(g.slots[i]?towers[g.slots[i].kind][0]:unlocked(i)>state.day?'закрыта':'свободна')+'" aria-pressed="'+(slot===i)+'" style="left:'+x/7.68+'%;top:'+y/4+'%" data-do="td:pad-'+i+'"></button>').join('')+
  '</div><div class="tdTools">'+tactics+mode+'</div></div><div class="tdNews">'+ic('log',17)+'<span>'+g.note+'</span></div></div>'+
  '<aside class="frame tdSide">'+buildView()+'</aside></div>'+
  '<div class="frame tdBottom"><div><b>Смена '+state.day+' · отражено '+g.wins+'/5</b><small>Пакетов уничтожено · '+g.kills+' · прорывов '+g.leaks+' · доходы +'+money(g.income)+' · расходы −'+money(g.spent)+'</small></div>'+
  button('factory',g.factory?'Автоулучшение · '+(g.autoBuild?'вкл.':'выкл.'):'Автоулучшение · 1 500 ₽','improve'+(g.autoBuild?' enabled':''),!g.factory&&available()<1500)+'</div></section>'
}
function help(){
  modal('Кибероборона','<p>Пять волн за смену. Каждая пятая с боссом. Оборона идёт по игровым часам даже на других вкладках. Нажми «Вызвать волну», чтобы начать раньше. На паузе можно строить.</p>'+
    '<h3>Выбери площадку «+»</h3><p>Башни стреляют сами. На третьем уровне выбери специализацию. Зоны анализаторов не складываются. Продажа возвращает 70% вложений. Первый Firewall бесплатный. Во второй и третий дни откроются ещё по две площадки.</p>'+
    '<h3>Противники</h3><p>Красные DDoS идут толпой. Фиолетовые вирусы живучие, жёлтый спам быстрый, оранжевые боты идут группами. Розовый босс снимает 40% защиты. Обычный прорыв снимает 10%. При нуле защита перезапускается, стресс растёт на 10.</p>'+
    '<h3>Тактика</h3><p>Один раз за волну можно остановить пакеты на 6 минут и поглотить три прорыва щитом. Автотактика применяет способности ближе к серверам. Если пропустить волну кнопкой «Дальше», бой всё равно рассчитывается.</p>'+
    '<h3>Бюджет отдела</h3><p>Каждое утро компания выделяет 1 000 ₽. За волну без прорыва дают 150–500 ₽, за победу над боссом ещё 1 500 ₽. За пять чистых волн +750 ₽. Каждую пятую смену +3 000 ₽. Личные деньги и зарезервированные ставки не расходуются.</p>'+
    '<p>Автоулучшение покупается один раз. После волны оно улучшит одну башню, оставит минимум 900 ₽ и не выберет специализацию за тебя.</p>'+btn('close','К обороне','action primary'))
}
function action(arg){
  const [cmd,num]=arg.split('-'),k=+num,g=d(),t=g.slots[slot];
  if(cmd==='help'){help();return}
  if(state.min>=540)return;
  if(cmd==='pad'){slot=k;hover=-1}
  if(cmd==='build'&&!t&&unlocked(slot)<=state.day&&towers[k]&&debit(towers[k][1])){
    g.slots[slot]=baseTower(k,towers[k][1]);hover=-1;
    event(towers[k][0]+' · площадка '+two(slot+1)+' · −'+money(towers[k][1]))
  }
  if(cmd==='up')upgrade(slot,k);
  if(cmd==='sell'&&t){
    modal('Продать башню?','<p>'+towers[t.kind][0]+' · в отдел вернётся '+money(sale(t))+'. Площадка освободится.</p>'+button('confirm','Продать','action primary')+btn('close','Отмена','action'));return
  }
  if(cmd==='confirm'&&t&&dlg.open){
    dlg.close();const refund=sale(t);state.career.fund+=refund;g.income+=refund;g.slots[slot]=null;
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
  if(cmd==='pad'&&innerWidth<760)$('.tdSide')?.scrollIntoView({block:'nearest'})
}
document.addEventListener('pointerover',e=>{
  if(tab!=='security')return;
  const code=e.target.closest('.tdItem')?.dataset.do;
  hover=code?Number(code.split('-')[1]):-1
});
return {init,minute,addEvent,settle,receipt,view,animation,active,danger,action}
})();
