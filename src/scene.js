let scenePending=false,sceneEnded=null;
function triggerBurst(){
if(state.burst)return;
const eligible=people.map((_,i)=>i).filter(i=>!state.away.includes(i)&&!fault('wreck',i));
let who=pick(eligible.filter(i=>state.queue.some(q=>q.who===i)))??pick(eligible);
if(who===undefined)who=pick(people.map((_,i)=>i));
state.burst={who,level:Math.floor(state.stress)};speed=0;
}
function queueBurst(){
if(!state.burst||scenePending)return;
scenePending=true;queueMicrotask(()=>{
if(!state.burst){scenePending=false;return}
const previous=dlg.open?{html:dlg.innerHTML,lock:dlg.dataset.locked}:null;
runScene(state.burst.who,false,previous)
})
}
function runScene(who,demo=false,previous=null){
const name=people[who].name;
modal(demo?'Просмотр сцены':'Терпение закончилось · '+state.burst.level+'%','<canvas width="256" height="114" id="movie" aria-label="Сотрудник разбивает компьютер и уходит через дверь"></canvas><p id="subtitle">'+name+' · '+pc(who)+'</p>'+btn('endmovie','Пропустить','action primary'),true);
dlg.classList.add('cinema');let canvas=$('#movie'),c=canvas.getContext('2d'),start=performance.now(),req;
const dark='#262340',brown='#884955',light='#fcdbad',lilac='#a793ed',wall='#ffbd90',floor='#8f596a';
const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(Math.round(x),Math.round(y),w,h)};
const box=(x,y,w,h,t)=>{rect(x,y,w,h,dark);rect(x+1,y+1,w-2,h-2,t)};
const limb=(x,y,X,Y,size,col)=>{const count=Math.ceil(Math.hypot(X-x,Y-y));for(let j=0;j<=count;j++)rect(x+(X-x)*j/count-size/2,y+(Y-y)*j/count-size/2,size,size,col)};
let pieces=Array.from({length:42},(_,i)=>({x:82+(i*29%59),u:Math.sin(i*3.7)*69,v:32+i*31%95,y:i%3===0?43:60,cl:[dark,lilac,'#9bfcda',light,'#f5785e'][i%5]}));
let stage=-1;
function animate(now){
const t=(now-start)/1000,hit=1.95,b=t-hit,go=Math.max(0,Math.min(1,(t-3.25)/2.3)),smash=b>=0;
let phase=t<.95?0:t<hit?1:t<3.25?2:t<5.55?3:4;
if(stage!==phase){
stage=phase;
$('#subtitle').textContent=localText([name+' · '+pc(who)+' · «Ещё один зависон, и я домой».','«ВСЁ. ХВАТИТ».','Диагностика завершена. Корпус теперь открывается с любой стороны.','«Заявку с телефона оформлю».',demo?'Так выглядит срыв. В режиме просмотра техника цела.':name+' дома до завтра. '+pc(who)+' придётся заменить.'][phase]);
if(playing&&phase===2){let at=audio.currentTime;for(let i=0;i<14;i++)tone(100+77*i,at+.013*i,.29,.066,'triangle',.004,40+i*21)}
}
c.save();if(b>=0&&b<.3)c.translate(Math.round(3*Math.cos(88*b)),Math.round(2*Math.sin(91*b)));
rect(-5,-5,266,124,wall);rect(-5,78,266,4,brown);rect(-5,82,266,40,floor);
for(let i=0;i<4;i++){rect(0,85+i*9,256,1,brown);for(let j=0;j<5;j++)rect((i%2)*28+j*54,85+i*9,1,9,brown)}
box(11,7,67,53,brown);box(14,10,61,46,'#83cbef');
for(let i=0;i<6;i++){let h=9+i*19%24;rect(15+i*10,55-h,9,h,'#7c85be');for(let y=53-h;y<53;y+=5)rect(17+i*10,y,3,2,light)}
rect(43,10,2,45,brown);rect(14,32,61,2,brown);box(9,56,71,4,light);
box(109,10,38,19,light);rect(113,14,30,3,'#b77d87');rect(113,21,17,3,brown);
box(207,16,38,74,dark);box(209,18,34,71,'#58456c');let dw=phase===3?Math.max(3,Math.floor(34*(1-Math.max(0,go-.52)*4))):34;
box(209,18,dw,71,'#b66f61');if(dw>12){box(213,24,dw-8,20,light);rect(205+dw,57,3,3,dark)}
box(208,3,36,11,'#278566');c.font='bold 7px monospace';c.fillStyle='#fffded';c.fillText(localText('ВЫХОД'),215,11);
rect(53,91,104,4,'#653e56');box(56,64,100,6,'#cb7455');box(62,70,6,23,'#ae6059');box(146,70,6,23,'#ae6059');
box(35,65,21,30,smash?'#59506b':'#7d74a4');for(let i=0;i<4;i++)rect(39,70+i*5,12,2,dark);rect(39,90,3,2,smash?'#f97074':'#82edb7');if(smash){box(34,68,19,25,dark);box(36,71,16,20,'#418075');for(let i=0;i<4;i++)rect(38,73+i*4,11,2,dark);c.save();c.translate(34,91);c.rotate(-Math.min(1.47,b*5));box(-5,-21,6,26,lilac);c.restore()}
if(!smash){
box(83,51,8,13,'#7672a3');box(75,61,25,3,lilac);box(65,29,44,28,lilac);box(68,32,38,21,'#373957');
for(let i=0;i<4;i++)rect(72,35+i*4,7+(i*8)%19,2,i===3?'#fb7467':'#6efbd5');
if(t>.7){rect(70,34,34,17,'#bd484a');c.fillStyle='white';c.fillText('ERROR',76,45)}
box(110,60,30,4,'#9c94c1');for(let j=0;j<6;j++)rect(112+j*4,61,3,1,light)
}else{
c.save();let ratio=Math.min(1,b*2.7);c.translate(86-25*ratio,43+Math.round(210*ratio)-Math.round(162*ratio));c.rotate(ratio*3.22);box(-21,-10,42,21,lilac);box(-18,-8,36,17,'#443451');limb(-12,-7,4,3,1,light);limb(3,3,15,-9,1,light);limb(3,3,7,8,1,light);c.restore();
box(108,60,10,4,lilac);box(120,58,8,6,lilac);
for(let a of pieces){let dt=Math.min(.99,b),py=a.y-a.v*dt+225*dt*dt,ground=92+Math.round(8*Math.sin(a.x));rect(a.x+a.u*Math.min(dt,(a.v+Math.sqrt(a.v*a.v+900*(ground-a.y)))/450),Math.min(ground,py),3,2,a.cl)}
if(b<.22){for(let j=0;j<9;j++){let v=j*2*Math.PI/9;limb(116,56,116+Math.cos(v)*29,56+Math.sin(v)*31,3,'#ffec8c')}}
}
if(phase!==4){
let walk=phase===3,face=walk?1:-1,step=walk?Math.sin(go*32):0;
let x=160+go*66,y=59-2*Math.abs(step),sleeve=['#7b63cf','#3880b8','#398577','#b45861'][who%4];
let up=Math.max(0,Math.min(1,(t-1)*2.1)),slam=Math.max(0,Math.min(1,(b+.18)/.18)),recover=Math.max(0,Math.min(1,(b-.22)*2.5)),lean=slam*(1-recover);
let shoulder=x-12*lean;
for(let side of [-1,1]){let foot=x+side*(5+step*8);limb(x+side*4,y+12,foot,91-Math.max(0,side*step*6),6,dark);rect(foot-4,90-Math.max(0,side*step*6),10,4,dark)}
limb(x,y+12,shoulder,y-4,18,dark);limb(x,y+11,shoulder,y-4,15,sleeve);
let headX=shoulder-10,headY=y-25+lean*5;box(headX,headY,20,19,light);
rect(headX-1,headY-3,22,8,brown);rect(headX+(face<0?14:0),headY+3,6,6,brown);
rect(headX+(face<0?4:13),headY+7,2,3,dark);rect(headX+(face<0?2:13),headY+13,5,1,dark);
let handX=shoulder-19+up*23-slam*48+recover*32,handY=y-1-37*up+slam*39+recover*11;
if(walk){handX=x+12*step;handY=y+13}
let elbowX=(handX+shoulder)/2+4,elbowY=(y+handY)/2+4;
limb(shoulder,y-3,elbowX,elbowY,8,dark);limb(elbowX,elbowY,handX,handY,7,dark);limb(shoulder,y-3,elbowX,elbowY,6,sleeve);limb(elbowX,elbowY,handX,handY,5,sleeve);box(handX-4,handY-4,9,9,light)
}
c.restore();
if(phase<4)req=requestAnimationFrame(animate);else dlg.querySelector('[data-do="endmovie"]').textContent=localText('Продолжить')
}
sceneEnded=()=>{
cancelAnimationFrame(req);dlg.classList.remove('cinema');dlg.close();sceneEnded=null;
if(!demo){
const level=state.burst.level;state.burst=null;scenePending=false;state.away.push(who);state.stress=55;
addTicket('wreck',who);log('Срыв · '+pc(who),name+' дома до следующей смены. Стресс '+level+'% → 55%.','bad');update()
}
if(previous&&previous.lock!=='1'){dlg.innerHTML=previous.html;dlg.dataset.locked=previous.lock;dlg.showModal()}
else if(state.min===540)summary()
};
if(freezeArt)animate(start+5800);else req=requestAnimationFrame(animate)
}

