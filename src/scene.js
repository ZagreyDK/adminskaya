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
modal(demo?'Просмотр сцены':'Терпение закончилось · '+state.burst.level+'%','<canvas width="1280" height="570" id="movie" aria-label="' + (language==='en'?'Employee breaks a computer and walks out':'Сотрудник разбивает компьютер и уходит через дверь') + '"></canvas><p id="subtitle">'+name+' · '+pc(who)+'</p>'+btn('endmovie','Пропустить','action primary'),true);
dlg.classList.add('cinema');let canvas=$('#movie'),c=canvas.getContext('2d'),start=performance.now(),req;
const {line,rect,oval,gradient,light,at}=deskPen(c);
const {skin,shade,hair,shine,shirt,long,glasses}=staffColors(who);
const cream='#fff5cf',mint='#7cface',dark='#34304c',brown='#823f4c';
c.scale(5,5);
const clamp=v=>Math.min(1,Math.max(0,v)),ease=v=>clamp(v)**2*(3-2*clamp(v));
const pieces=Array.from({length:42},(_,i)=>({
  x:80+i*27%53,u:Math.sin(i*3.7)*76,v:36+i*31%114,y:i%3===0?43:60,ground:92+Math.round(11*Math.sin(i)),
  size:1+i%3*.45,cl:[dark,'#b495fc',mint,cream,'#f5785e'][i%5]
}));
const room=document.createElement('canvas');
room.width=canvas.width;room.height=canvas.height;
function backdrop(c){
  c.scale(5,5);
  const {line,rect,oval,gradient,light,at}=deskPen(c);
  rect(0,0,256,114,gradient(0,87,'#e38971','#ffcf98','#ed896a'));
  for(let i=0;i<60;i++)rect(i*5,0,.4,82,'#ffeeae34');
  rect(0,77,256,5,brown);rect(0,77,256,1,cream);
  rect(0,82,256,32,gradient(82,32,'#995261','#cf7969'));
  for(let i=0;i<6;i++){
    rect(0,84+i*6,256,.5,'#73354f85');
    for(let j=0;j<7;j++)rect(j*45-(i%2)*18,84+i*6,.45,6,'#73354f85')
  }
  line('M15 56L82 56L137 82L95 99L24 99L50 82Z','#fff2c534');
  rect(8,6,79,52,brown,.9,ink,1);
  c.save();c.translate(-30,9);c.scale(.48,.83);skyline(c,134,state.min);c.restore();
  rect(45,8,2,47,brown);rect(10,29,75,1.5,brown);
  rect(6,54,83,4,'#c37463',.6,brown,.8);rect(6,54,83,1.2,cream);
  deskPlant(c,25,54.3,.91);
  for(let y=5;y<=12;y+=3){
    rect(6,y,83,3,'#ea9972',.5,brown,.6);
    rect(7,y+.4,81,.6,cream)
  }
  // Patch panel, room signs and an analog clock.
  rect(100,9,29,15,brown,.9,ink,.8);rect(101,10,27,13,'#c27455',.5);
  for(let i=0;i<3;i++)at(103+8*i,12,i===1?.06:-.04,()=>{
    rect(0,0,7,9,[cream,'#91eac3','#ffbd6d'][i]);rect(2,2,3,.6,brown);rect(1,4,5,.5,brown);oval(3,0,.8,.8,ink)
  });
  oval(182,19,11,11,'#78344940');
  oval(181,18,11,11,brown,ink);oval(181,18,9.5,9.5,cream);
  for(let j=0;j<12;j++)at(181,18,j*Math.PI/6,()=>rect(-.3,-9,.6,1.4,brown,.3));
  at(181,18,(state.min+540)*Math.PI/360,()=>rect(-.7,-6,1.4,6,ink,.6));
  at(181,18,state.min*Math.PI/30,()=>rect(-.4,-7,.8,8,ink,.3));
  oval(181,18,1,1,'#e5774d');
  rect(202,15,44,70,brown,.9,ink,.8);
  rect(204,17,40,67,gradient(17,70,'#654979','#b195b8','#ffcca0'),.6,ink,.7);
  rect(207,4,34,9,'#288275',1,'#385257',.75);
  c.font='bold 5.1px Rubik, sans-serif';c.fillStyle=cream;c.textAlign='center';c.fillText(localText('ВЫХОД'),219.8,10.4);
  line('M232 8.5H238M235.5 6L238 8.5L235.5 11',null,cream,.95);
  oval(92,93,64,5,'#68335359');
  rect(58,62,81,10,'#b46057',1,ink,.85);
  for(let x of [59,130]){
    rect(x,69,6,24,'#854457',1,ink,.8);
    rect(x+.7,70,2,21,'#c26e5f')
  }
  rect(54,63,89,6,'#d7845d',.8,ink,.8);
  rect(55,63.5,87,1.6,cream);
  rect(73,52,5,11,'#5b547e',.6,ink,.7);rect(65,61,24,2.4,'#8e86b9',.6,ink,.7);
  rect(29,60,23,34,'#695985',1,ink,1);
  rect(30,61,21,32,'#2c2747',1);
  rect(32,64,17,27,'#347367',1);
  rect(34,66,8,7,'#252441',1);
  for(let j=0;j<3;j++)rect(33,76+j*4,15,2,'#26233e');
  deskPlant(c,189,86,1.27,true);
  light(57,20,63,'#fff2a14e')
}
backdrop(room.getContext('2d'));
function monitor(t,smash){
  rect(-22,-14,44,28,'#8d7dc0',1.8,ink,1.1);
  rect(-20,-12,40,23,gradient(-12,23,'#232442','#45466c'),1.2,ink,.7);
  rect(15,12,4,.65,smash?'#ed7660':mint,.32);
  if(smash){
    line('M-16 -12L-7 -4L-8 1L4 2L8 10M4 2L8 -3L15 -4L19 -10M4 2L13 5M-8 1L-14 3L-15 9M-7 -4L-1 -9',null,'#b5bad7',.75)
  }else{
    for(let i=0;i<6;i++){
      rect(-17,-9+i*3,5+i*7%13,1.4,[mint,'#896ec8','#ed777c'][i%3],.6);
      rect(2,-9+i*3,5+i*3%11,1.4,'#9494de',.6)
    }
    if(t>.68){
      rect(-16,-9,32,17,'#d85152',1.5,'#ffb0a7',.65);
      c.font='bold 6px Rubik, sans-serif';c.textAlign='center';c.fillStyle=cream;c.fillText('ERROR',0,1.5);
      light(0,0,36,'#ff4a4666')
    }
  }
}
function hardware(t,b){
  const hit=b>=0;
  if(!hit){
    rect(30,61,21,32,'#847dad',1,ink,.6);
    for(let i=0;i<4;i++)rect(33,64+i*5,15,3,dark,.55);
    rect(34,88,5,1.4,mint,.7);
    at(77,44,0,()=>monitor(t,false));
    rect(103,59,32,4,'#53527f',1,ink);
    for(let j=0;j<8;j++)rect(105+j*3.6,59,3,1.8,cream,.4)
  }else{
    // A ballistic arc and two progressively smaller bounces.
    const dt=Math.min(.59,b),bounce=Math.max(0,b-.59);
    const fall=-28*dt+167*dt*dt;
    const dy=bounce<.24?167*bounce*(bounce-.24):bounce<.34?167*(bounce-.24)*(bounce-.34):0;
    at(29,93,-1.34*ease(b*2.7),()=>rect(-1,-30,3,30,'#9785c2',.8,ink));
    rect(105,60,11,3,'#69589b',.5,ink);rect(123,60,8,3,'#8879bd',.5,ink);
    at(77-44*dt-11*Math.min(bounce,.27),44+fall+dy,-3.18*dt/.59-.1*Math.sin(bounce*28)*Math.max(0,1-4*bounce),()=>monitor(t,true));
    for(const a of pieces){
      let impact=(a.v+Math.sqrt(a.v*a.v+1000*(a.ground-a.y)))/500;
      let s=Math.min(b,impact),extra=Math.min(.18,Math.max(0,b-impact)),y=a.y-a.v*s+250*s*s+250*extra*(extra-.18);
      at(a.x+a.u*(s+extra*.41),y,s*10,()=>rect(-a.size,-.8,2*a.size,1.6,a.cl,.3,ink,.42))
    }
    if(b<.28){
      c.globalAlpha=1-b/.28;
      light(109,55,50,'#fff77aef');
      for(let j=0;j<13;j++)at(109,55,j*2*Math.PI/13,()=>{
        let h=8+b*72;
        line('M'+h+' -1.5L'+(h+15+j%3*3)+' 0L'+h+' 1.5Z',j%2?'#fff9d1':'#ffb943')
      });
      c.globalAlpha=1
    }
  }
}
function person(t,b,go){
  const walk=go>0,step=Math.sin(go*29)*Math.min(1,go*18);
  const raise=ease((t-.97)*1.8),slam=ease((b+.19)/.19),recover=ease((b-.16)*2.1);
  const reach=slam*(1-recover),wind=raise*(1-slam),x=153+78*go,y=57-Math.abs(step)*1.35;
  c.save();
  c.globalAlpha=1-ease((go-.84)*7.5);
  oval(x,94-go*8,13,2.4,'#53274455');
  c.translate(x,y-8*go);c.scale(walk?1:-1,1);
  function stroke(x,y,u,v,size,color){
    const d='M'+x+' '+y+'L'+u+' '+v;
    line(d,null,ink,size+1.6);line(d,null,color,size)
  }
  for(const s of [-1,1]){
    let stride=walk?step*s*9:s*5,knee=walk?Math.max(0,s*Math.cos(go*29))*5:0;
    let footY=35-knee+Math.abs(step)*1.35;
    stroke(s*4,11,stride,footY,6.6,s<0?'#42375c':'#574777');
    rect(stride-3.9,footY-3,11,5,dark,1.9,ink,.85);
    rect(stride-3.4,footY+.4,10.3,1.3,cream,.5)
  }
  at(0,12,reach*.71-wind*.16,()=>{
    const sway=walk?step*9:4;
    stroke(5,-16,10-sway*.6,2,6,shirt);
    oval(10-sway*.6,1,3.8,4,shade,ink);
    rect(-10,-19,20,20,shirt,4,ink,1.1);
    line('M-8 -16L-6 -5L-9 -4L-9 -1H7V-4L1 -3Z','#33265437');
    rect(-9,-2,18.5,2.4,'#343553',.6);
    rect(2,-2.2,5,2.3,'#ecba63',.5);
    line('M-4 -19L4 -11L8 -18Z',cream);
    rect(-3,-23,8,7,shade,2,ink,.7);
    at(0,-29,-reach*.35+Math.sin(t*6)*.03,()=>{
      if(long)line('M-11 -5Q-17 1 -14 14Q-9 20 -3 13L0 3Z',hair,ink,.8);
      rect(-10,-12,22,22,skin,8,ink,1.1);
      oval(11,2,2.3,1.9,skin,ink,.7);
      line('M-10 4Q-4 9 10 7Q5 13 -7 9Z',shade);
      line('M-10 4Q-15 1 -13 -8L-16 -9L-11 -10Q-9 -17 -2 -15L0 -17L4 -14Q11 -15 12 -11L15 -11Q16 -5 11 -4L10 -7Q7 -3 3 -2L5 -6L-2 -3L-5 2Z',hair,ink,.9);
      line('M-9 -9Q-6 -13 -2 -12M2 -12L5 -11',null,shine,1.5);
      oval(-6,2,2.5,2.7,skin,ink,.7);
      if(glasses)rect(1,-2,9,6,'#a5e1f037',2,ink,.8);
      if(b>=0&&b<.34)line('M4 0L6 2L4 3',null,ink,1.1);
      else oval(6,1,1.15,1.6,ink);
      oval(4,4,2,1.1,'#da625d66');
      line('M3 -3L8 -1.6',null,hair,1.4);
      if(wind>.15)oval(9,6,2,2.1,'#8e3b50',ink,.65);
      else line('M6 7Q9 5 10 6',null,brown,.8)
    })
  });
  const shoulderX=reach*11-wind*3,shoulderY=-3+reach*5;
  let handX=walk?11*step:14+wind+reach*26-recover*12,handY=walk?12:2-wind*36+reach*2+10*recover;
  const elbowX=walk?handX*.45:(handX+shoulderX)*.5-5*wind;
  const elbowY=walk?5:(handY+shoulderY)*.5+5;
  stroke(shoulderX,shoulderY,elbowX,elbowY,7,shirt);
  stroke(elbowX,elbowY,handX,handY,6,shirt);
  line('M'+shoulderX+' '+shoulderY+'L'+elbowX+' '+elbowY,null,shirt,6.2);
  oval(handX,handY,4.2,4.4,skin,ink,.9);
  oval(handX-1,handY-2,1.7,1.4,'#ffe8c9');
  if(wind>.1){
    line('M-16 -30L-25 -33M-14 -36L-18 -43M-18 -24L-25 -22',null,'#fb5146',1.8);
    light(-22,-29,12,'#fc7c4c57')
  }
  c.restore()
}
function drawMovie(t,b,go){
  c.save();
  if(b>=0&&b<.31){
    const decay=(1-b/.31);
    c.translate(2.5*Math.cos(b*80)*decay,2*Math.sin(b*95)*decay)
  }
  rect(-4,-4,264,122,'#d08163');c.drawImage(room,0,0,256,114);
  const open=ease((go-.45)*4)*(1-ease((go-.9)*10));
  if(open)light(222,76,45,'#ffe69f72');
  c.save();c.translate(204,17);c.scale(1-open*.94,1);
  rect(0,0,40,67,gradient(0,67,'#c5765d','#9d5153'),.9,ink,.85);
  rect(5,6,30,20,gradient(6,20,'#fff3c4','#d5806a'),.9,brown,1);
  line('M8 23L13 8H21L16 23Z','#fff2c051');
  rect(5,31,30,31,'#96494e',.9,brown,.8);
  rect(6,33,28,28,'#b36352',.8);
  oval(34,39,2.4,2.4,'#e8a451',ink,.7);rect(29,38,6,1.7,cream,.7,ink,.5);
  c.restore();
  hardware(t,b);
  if(go<1)person(t,b,go);
  // One runaway Escape key bounces past the employee as the caption changes.
  if(b>=.08){
    const flight=Math.min(1.38,b);
    const y=59-113*flight+102*flight**2;
    const ground=(113+Math.sqrt(113**2+4*102*38))/204;
    const bounce=Math.max(0,b-ground);
    const altitude=b<ground?y:97+(bounce<.42?102*bounce*(bounce-.42):0);
    at(86+68*flight,altitude,Math.PI*2*flight/1.38-.12,()=>{
      rect(-6,-4,12,8,'#6a558a',1,ink,.8);
      rect(-6,-5,12,7,'#fff3d4',1,ink,.77);
      c.font='bold 4.5px Rubik, sans-serif';c.fillStyle=ink;c.textAlign='center';c.fillText('Esc',0,.12)
    })
  }
  if(b>0){
    // Residual smoke escapes the now-open computer.
    for(let i=0;i<6;i++){
      const progress=(b*.54+i/6)%1;
      at(38+Math.sin(i+progress*4)*3-progress*4,63-progress*28,0,()=>{
        c.globalAlpha=ease(b*1.6)*(1-progress)*.49;
        oval(0,0,1.4+5*progress,1.3+4*progress,'#7c6482')
      })
    }
  }
  c.restore()
}


let stage=-1;
function animate(now){
const t=(now-start)/1000,hit=1.95,b=t-hit,go=Math.max(0,Math.min(1,(t-3.25)/2.3));
let phase=t<.95?0:t<hit?1:t<3.25?2:t<5.55?3:4;
if(stage!==phase){
stage=phase;
$('#subtitle').textContent=localText([name+' · '+pc(who)+' · «Ещё один зависон, и я домой».','«ВСЁ. ХВАТИТ».','Диагностика завершена. Корпус теперь открывается с любой стороны.','«Заявку с телефона оформлю».',demo?'Так выглядит срыв. В режиме просмотра техника цела.':name+' дома до завтра. '+pc(who)+' придётся заменить.'][phase]);
if(playing&&phase===2){let at=audio.currentTime;for(let i=0;i<14;i++)tone(100+77*i,at+.013*i,.29,.066,'triangle',.004,40+i*21)}
}
drawMovie(t,b,go);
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
if(freezeArt||deskMotion.matches)animate(start+5800);else req=requestAnimationFrame(animate)
}
