const $=q=>document.querySelector(q);
const ink='#262441';
function sprite(rows,pal,scale=3){
let out='';
rows.forEach((row,y)=>[...row].forEach((a,x)=>{if(pal[a])out+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+pal[a]+'"/>'}));
return '<svg aria-hidden="true" width="'+rows[0].length*scale+'" height="'+rows.length*scale+'" viewBox="0 0 '+rows[0].length+' '+rows.length+'" shape-rendering="crispEdges">'+out+'</svg>';
}
$('#logo').innerHTML='<svg aria-hidden="true" width="46" height="40" viewBox="0 0 46 40" stroke="#262441" stroke-width="2.5" stroke-linejoin="round"><path fill="#9e8bed" d="M18 28H28L30 37H16Z"/><rect x="2" y="2" width="42" height="30" rx="6" fill="#ad9aff"/><rect x="6" y="6" width="34" height="21" rx="4" fill="#413978"/><path d="M16 12v3m14-3v3m-12 5q5 4 10 0" fill="none" stroke="#72ffce" stroke-linecap="round"/><path d="M12 37h22" stroke-linecap="round"/><path d="M8 4h13" stroke="#e9ddff" stroke-width="1.5"/></svg>';

function staffColors(i){
  const [hair,shine]=[['#763738','#b95d3d'],['#332638','#5e3d58'],['#583830','#9a5945'],['#923a27','#ee8045'],['#352d47','#63557c'],['#553147','#934776'],['#654c47','#c5a491']][i%7];
  const [skin,shade]=[['#ffd1a3','#eb946d'],['#fdb589','#d67c62'],['#ffe1bc','#ed9c79'],['#ffd19d','#e88858'],['#fbbb8d','#e48967'],['#c97e57','#9a5041']][i%6];
  return {hair,shine,skin,shade,shirt:['#8253de','#3b77b0','#23886f','#d95461','#e58042'][i%5],
    long:people[i]?.woman??[0,3,5,7,9,10,14,15,17,20,22,25,26,28].includes(i),glasses:i%4===0||i===5}
}
const faceCache=new Map();
function face(i){
  if(faceCache.has(i))return faceCache.get(i);
  const {hair,shine,skin,shade,shirt,long,glasses}=staffColors(i);
  const fringe=long?['M5 22Q1 3 21 3Q40 3 37 23L32 20Q27 18 23 10Q18 17 10 18L7 24Z','M6 22Q1 7 11 5Q15 1 24 3Q40 5 35 23L32 17L31 12L27 17L26 12L22 16H11L9 22Z'][i%2]:
    ['M6 22Q2 14 7 8Q3 3 13 5Q22 1 31 4L29 6L37 5L35 11Q39 16 34 22L31 16L30 11Q23 19 13 16L10 15L8 22Z','M6 22Q0 14 6 11Q3 5 11 6Q14 1 20 4Q27 -1 31 5Q39 4 36 11Q39 15 34 22L31 15L28 13Q23 17 19 13Q14 17 10 14L8 22Z','M6 22Q3 8 11 6L10 3L17 4Q26 0 33 4L30 7L36 8L34 11L35 21L31 17L29 12L20 16L22 13L10 17L8 22Z'][i%3];
  let out='<svg aria-hidden="true" viewBox="0 0 42 42" stroke="#332841" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.3">';
  const shape=(d,fill='none',s,w)=>'<path d="'+d+'" fill="'+fill+'"'+(s?' stroke="'+s+'"':'')+(w?' stroke-width="'+w+'"':'')+'/>';
  if(long){
    if(i%3===0)out+='<circle cx="30" cy="8" r="7" fill="'+hair+'"/>';
    out+=shape('M5 15Q4 6 20 4Q38 5 37 16L38 27Q38 40 22 38Q1 40 4 27Z',hair)+shape('M7 22Q5 29 9 32M34 20Q37 27 33 31','none',shine,2)
  }
  out+=shape('M5 44Q5 34 17 33H25Q37 34 37 44',shirt)+shape('M17 29V34Q21 39 25 34V29Z',shade)+shape('M17 33L21 37L15 39L12 34M25 33L21 37L27 39L30 34','#fff7eb','none');
  out+=shape('M8 20C2 18 4 27 9 26Q12 33 21 33Q31 33 33 26C39 26 39 18 34 20V16Q34 7 21 7Q8 7 8 16Z',skin);
  out+=shape(fringe,hair)+shape('M10 10Q16 5 22 7M26 7L28 8','none',shine,2.4);
  for(const x of [15,27]){
    out+='<ellipse class="blink" cx="'+x+'" cy="22.4" rx="1.45" ry="1.95" stroke="none" fill="#302439"/><ellipse cx="'+(x+(x<20?-2:2))+'" cy="26.4" rx="2.6" ry="1.25" fill="#db5657" fill-opacity=".4" stroke="none"/>';
    out+='<g class="brow'+(x===15?'L':'R')+'">'+shape('M'+(x-2)+' 18q2 -1.2 4 0','none',hair)+'</g>';
    if(glasses)out+='<rect x="'+(x-5)+'" y="19.6" width="10" height="6.5" rx="2.7" fill="#aeeeff" fill-opacity=".14"/>'
  }
  if(glasses)out+=shape('M20 22H22M8 21H10M32 21H34');
  if(!long&&i%3===1)out+=shape('M10 26Q14 31 18 29H24Q30 30 32 26Q30 34 21 34Q12 34 10 26',hair,'none');

  out+='<g class="grin">'+shape('M19 28q2 '+(i%2===0?2.3:1.6)+' 4 0','none','#863f47',1.25)+'</g>'+
    '<g class="gasp"><ellipse cx="21" cy="28.4" rx="1.85" ry="1.9" fill="#893e4d" stroke="none"/>'+
    shape('M36 13Q30 24 36 23Q42 22 36 13Z','#88e0ff','#453552',1)+'</g></svg>';

  faceCache.set(i,out);return out
}

// Illustration units, scaled to the visible area and the device pixel density.
function deskPen(c){
  c.lineCap=c.lineJoin='round';
  function draw(p,f,s,w){
    if(f){c.fillStyle=f;c.fill(p)}
    if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
  }
  function line(d,f=null,s=null,w=.7){draw(new Path2D(d),f,s,w)}
  function oval(x,y,rx,ry,f,s,w=.7,rot=0){const p=new Path2D();p.ellipse(x,y,rx,ry,rot,0,Math.PI*2);draw(p,f,s,w)}
  function rect(x,y,a,b,f,r=0,s=null,w=.7){
    if(!r&&!s){c.fillStyle=f;c.fillRect(x,y,a,b);return}
    const p=new Path2D();p.roundRect(x,y,a,b,r);draw(p,f,s,w)
  }
  function gradient(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
  }
  function light(x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    rect(x-r,y-r,2*r,2*r,g)
  }
  function at(x,y,angle,fn,scale=1){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);fn();c.restore()
  }
  return {line,oval,rect,gradient,light,at}
}
function deskPlant(c,x,y,scale,leafy=false){
  const {line,oval,rect,gradient,at}=deskPen(c);
  at(x,y,0,()=>{
    for(let i=0;i<9;i++){
      at(0,-9,-1.2+i*.29,()=>{
        let h=6+(i*5)%8;
        c.scale(1,h/10);
        line('M0 1Q-6 -5 0 -12Q6 -4 0 1Z',i%2?'#55b583':'#31877a','#28465a',.55);
        line('M0 0Q-1 -5 0 -10',null,i%2?'#b8ee83':'#64c893',.65)
      },leafy?1.12:1)
    }
    line('M-6.7 -9H6.7L5 -1Q4 1 -4 0L-5 -1Z',gradient(-9,9,'#ffb37b','#fff5c3','#f39967'),'#643a48');
    rect(-7,-10,14,2.7,'#ffdf9a',1,'#60384a');
    line('M-4 -6L-3.3 -2',null,'#fff6d8',1.5)
  },scale)
}

function skyline(c,t,min){
  const {line,oval,rect,gradient,light,at}=deskPen(c);
  let seed=987;const random=n=>(seed=seed*16807%2147483647)%n;
  const phase=Math.min(1,Math.max(0,(min-315)/225)),transition=(a,b)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*phase)).join(',')+')';
  c.save();c.beginPath();c.rect(87,0,165,55);c.clip();
  rect(86,-1,167,59,gradient(0,55,transition([91,170,237],[85,65,161]),transition([161,226,250],[235,133,168]),'#ffdfa3'));
  const sx=106+min*.219,sy=16+Math.pow(min/540,3)*21;
  light(sx,sy,33,'#fff2a1dc');oval(sx,sy,6.5,6.5,'#fff9d8');
  for(let i=0;i<8;i++){
    let x=40+(i*86+t*(i%2?.052:.025))%222;
    at(x,6+random(18),0,()=>{
      line('M-16 0Q-15 -2 -10 -2Q-8 -7 -3 -5C0 -13 8 -11 10 -5Q15 -6 16 -2Q24 -2 23 0Z',phase>.5?'#ffdeadad':'#fffde8cb');
      rect(-13,1,16,.6,'#ffe9b8cb',.3)
    },.46+random(60)/100)
  }
  for(let k=0;k<3;k++){
    const pal=[['#c2d7ea','#a0bde0','#98b6d5'],['#95b8de','#738fc2','#6e91bd'],['#807fb4','#5b628e','#565986']][k];
    for(let x=84;x<255;){
      const y=18+random(15)+k*10,w=8+random(14);
      rect(x,y,w,56-y,pal[0]);rect(x+w*.68,y,w*.32,56-y,pal[1]);rect(x,y,w,.7,'#ffecbc');
      if(w>12){
        rect(x+2,y-2,w*.5,2,pal[1]);rect(x+5,y-3-random(6),.5,7,pal[1])
      }
      for(let j=y+2;j<54;j+=3.5)for(let l=x+1;l<x+w-3;l+=3)rect(l,j,1.7,1.7,random(12)<1+phase*6?'#ffe09f':pal[2]);
      x+=w+random(3)
    }
  }
  deskWeather(c,t,min,phase);
  // Pale reflections and the warm tint of dusk.
  rect(86,0,167,55,'rgba(87,46,115,'+(.34*phase)+')');
  line('M88 0H120L102 54H88ZM124 0H130L112 55H106ZM198 0H212L194 55H180Z','#ffffea26');
  at(77+(t*.19)%201,15+2*Math.sin(t/24),0,()=>{
    line('M0 0L-1 -2L2 -.5H5L2 -4L4 -4L8 -.5Q12 -.5 12 0Q12 1 7 1L4 3H2L4 1Z','#4a6395');
    rect(-22,0,19,.4,'#fff7dd88')
  },.52);
  c.restore()
}
// The tramway behind the office is intentionally low-contrast, so foreground activity reads first.
function deskWeather(c,t,min,phase){
  const {oval,rect,line,at,light}=deskPen(c);
  const day=state.day,month=Math.floor((day+Math.floor((day-1)/5)*2)/30)%12;
  const storm=day%5===2||day%7===4||day%9===6,snow=storm&&[0,1,11].includes(month)&&day%7!==4;
  const rain=storm&&!snow;
  c.save();c.translate(0,-2);
  rect(86,28,165,1.9,'#496396');
  rect(86,28,165,.4,'#c7dafa');
  for(let x=91;x<248;x+=27){
    rect(x,29,1.7,20,'#66749e');
    line('M'+x+' 28v-6h2',null,'#62698d',.54);
    oval(x+2,22,.95,.48,'#fff2b0');
    if(phase>.45||rain)light(x+2,22,4,'#ffb54575')
  }
  for(let j=0;j<4;j++)at(71+(j*46+t*[1,.69,.79,.69][j])%192,26,0,()=>{
    if(j===0){
      rect(-6,-2,13,4,'#d76866',.8);
      rect(-5.4,-1.5,11.8,1.7,'#ffe9b8',.5);
      for(let x=-3;x<=3;x+=3)rect(x,-1.6,.6,2,'#d76866')
    }else{
      rect(-2,-.8,4,2,['','#6c579e','#e47b68','#6985ad'][j],1);
      rect(-1,-.4,2,.8,'#f8e6bf',.4);
      rect(-3,.3,6.6,1.45,['','#6c579e','#e47b68','#6985ad'][j],.5)
    }
    const w=j?2:5;
    for(const x of [-w,w])oval(x,1.85,.61,.61,'#444672');
    rect(w+.6,.7,.9,.6,'#fff8cd');
    rect(-w-1,.8,.8,.57,'#ff7b82');
    if(rain||phase>.52)line('M'+(w+1)+' .7l7 -.4v1.7l-7 -.7Z','#ffed9588')
  });
  c.restore();
  if(!storm){
    if(phase>.69)for(let j=0;j<19;j++)oval(91+j*37%155,10+j*19%14,.3+.2*Math.cos(j+t*.16),.45,'#fffde6c9');
    return
  }
  rect(86,0,166,55,rain?'#393b704b':'#dceaff47');
  if(rain){
    for(let i=0;i<95;i++){
      const progress=(t*(2+i%4*.48)+i*7.7)%63;
      let x=88+i*71%174-progress*.24;
      line('M'+x+' '+progress+'l-1 4',null,'#efffffba',.44)
    }
    for(let i=0;i<25;i++){
      let x=89+i*43%164,y=5+(i*13+(i%3===0?t*.15:0))%40;
      oval(x,y,.49,.79,'#eeffffad','#6381ad61',.31)
    }
  }else{
    for(let i=0;i<52;i++){
      let speed=.39+i%4*.22,y=(i*17.27+t*speed)%56;
      oval(88+i*71%166+Math.sin(y*.16+i)*3,y,speed*.87,speed*.9,'#fffefeef')
    }
    for(let x=88;x<252;x+=4)oval(x,26,3,.32,'#f0fcffad')
  }
}

const deskMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const officeLive={day:null,rests:0,num:null,mail:-80,sip:-80,typing:-80,lastStill:'',still:false};
function deskEase(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function deskPulse(x,from,up,down,to){
  return deskEase((x-from)/(up-from))*(1-deskEase((x-down)/(to-down)))
}
function deskNote(c,t){
  const {at,rect,line,light,oval}=deskPen(c);
  let progress=t-officeLive.mail;
  let amount=deskPulse(progress,-1,3,22,26);
  if(!amount||!state.queue.length)return;
  at(198,46+7*(1-amount),0,()=>{
    c.globalAlpha=amount;
    light(0,1,26,'#86ffe54d');
    rect(-14,-7,27,15,'#2b215485',2);
    rect(-14,-8,27,15,'#edeaff',2,'#6855ad',.7);
    rect(-12,-5.5,11,9.5,'#7864da',1);
    line('M-11 -4L-6.5 0L-2 -4',null,'#fff',1.1);
    for(let i=0;i<3;i++)rect(1,-4+i*3,9-(i===2?3:0),1.2,i?'#a195cb':'#6956b3',.5);
    oval(11,-7,3.8,3.8,'#f55971','#fff',.69);
    line('M11 -9V-7M11 -5V-5',null,'#fff',1.07)
  },.8+.2*amount)
}
function deskRoom(c,t,min){
  const {line,oval,rect,gradient,light,at}=deskPen(c);
  const wood='#84434e',shadow='#512e4b46',cream='#fff0c1',mint='#65f9cc';
  rect(0,0,360,82,gradient(0,70,'#f49b79','#ffd4a0','#f8937a'));
  for(let i=0;i<90;i++)rect(i*4,0,.4,70,'#ffeeae2d');
  // Window and thin slatted blind.
  rect(82,-3,173,63,wood,1,ink,1.1);skyline(c,t,min);
  for(const x of [83,133,195,249]){
    rect(x,-1,4,56,'#67405c',.4,'#3b2b4a',.65);
    rect(x+.7,-1,1.1,56,'#e19879')
  }
  rect(87,0,162,9,'#3e2e5540');
  for(let y=-1;y<7;y+=3){
    rect(81,y,174,2.4,'#dc8972',.5,'#573556',.65);
    rect(82,y+.1,172,.6,cream)
  }
  for(let x of [97,237])rect(x,0,.6,8,'#926272');
  rect(81,54,175,5,'#bd6463',.8,'#512f47',.8);rect(81.5,54.5,174,1.8,cream,.5);
  line('M256 0H275L351 62H294Z M285 0H296L360 54V61Z','#fff2c94a');
  line('M82 0L42 26V43L82 16Z','#ffeea646');
  // Server rack with disk bays, grilles and status lights.
  rect(0,2,47,82,shadow,2);
  rect(-4,1,48,84,'#73679c',1.8,ink,1.4);rect(0,1.8,42,1.2,'#b4b1e6');
  rect(-4,4,45,79,ink,1);
  for(let i=0;i<8;i++){
    const y=5+i*9.5;
    rect(-1,y,41,8.6,gradient(y,8.6,'#7876a9','#454870','#423665'),.8);
    rect(0,y+.6,39,.45,'#a59ec9');
    for(let j=0;j<4;j++){
      rect(j*5.5+.5,y+2,5,5,'#20203e',.6);
      rect(j*5.5+1.3,y+3,1.2,3,'#544873',.25)
    }
    for(let j=0;j<3;j++){
      let color=(Math.floor(t/(3+j))+i*3+j)%7===0?'#364165':j===2?'#ffbd73':mint;
      rect(25+j*5,y+3.4,3,1.9,color,.45);
      if(color[1]!=='3')light(26+j*5,y+4.4,5,color+'49')
    }
    oval(42.4,y+4,.48,.48,'#49395a')
  }
  // Clock follows the shift, including minute hand motion.
  oval(64,20,11,11,shadow);oval(63,18,11,11,'#664061',ink,.85);oval(63,18,9.3,9.3,cream);
  for(let i=0;i<12;i++)at(63,18,i*Math.PI/6,()=>rect(-.35,-8.6,.7,i%3?.9:1.55,wood,.25));
  at(63,18,(min+540)*Math.PI/360,()=>rect(-.65,-5.7,1.3,7,ink,.5));
  at(63,18,min*Math.PI/30,()=>rect(-.45,-7.3,.9,8,ink,.4));
  oval(63,18,1,1,'#ff7063');
  for(let i=0;i<3;i++)at(51+10*i,34+i%2*4,(i-1)*.08,()=>{
    rect(.7,1,9,8,shadow);rect(0,0,9,8,[cream,'#87dfc6','#ffe162'][i]);
    rect(3,-.6,3,1.2,'#fffbe6aa');rect(1.3,2,6,.45,wood);rect(1.3,3.8,4,.45,wood)
  });
  // Shelf, books and trailing vine.
  rect(267,24,88,4,shadow,.5);
  rect(265,21,89,4,'#b85c52',.8,'#573048',.8);rect(265.5,21.5,88,1,cream,.5);
  for(let i=0;i<10;i++){
    let x=286+i*5.5,h=12+i*7%6;
    at(x,20.8,i>=8?.27:0,()=>{
      rect(0,-h,5.4,h,['#806ccc','#f06856','#68c9ab','#fdb854','#527aac'][i%5],.45,'#573852',.52);
      rect(1,-h+1.5,3.3,2,cream,.3);
      rect(1,-3,3.4,.65,cream,.3);rect(1,-5,3.4,.65,cream,.3)
    })
  }
  deskPlant(c,275,20.5,.84);
  for(let i=0;i<3;i++){
    at(269+i*5,18,0,()=>{
      for(let j=0;j<(i===1?10:6);j++){
        let dx=Math.sin(j*.77)*2;
        line('M'+dx+' '+(j*2.7)+'L'+(Math.sin((j+1)*.77)*2)+' '+(j*2.7+2.7),null,'#3d6c53',.65);
        oval(dx+(j%2?1.6:-1.6),j*2.7,1.4,2.45,j%2?'#4baf74':'#287c66','#315745',.42,j%2?-.7:.7)
      }
    })
  }
  // Framed print.
  at(294,29,-.035,()=>{
    rect(1.3,1,25,22,shadow,1);rect(0,0,25,22,wood,1,ink,.8);rect(1.5,1.5,22,19,cream);
    rect(3,3,19,14,gradient(3,14,'#6358a2','#fa9b96'));
    oval(16.5,8,3.1,3.1,'#ffe492');
    line('M3 16L7 12L12 15L17 11L22 14V17H3Z','#66507b');
    line('M7 17Q7 13 9 12L8 7L11 9H13L15 7L14 12Q16 13 16 17Z',ink);
    for(let x of [10,13])oval(x,11,.6,.7,mint);
    line('M14 16C19 17 20 14 18 14',null,ink,1);
    rect(9,18.3,7,.54,'#b97262')
  });
  // Floating fairy lights.
  line('M254 4Q276 47 319 34Q352 28 362 40',null,'#674262',.57);
  for(const [x,y] of [[257,9],[261,15],[265,20],[284,33],[290,35],[324,33],[335,32],[349,33],[358,38]]){
    light(x,y+1,7,'#ffe56b85');oval(x,y+1,1.25,1.7,'#fff6b8','#d38161',.3)
  }
}

function deskScreen(c,x,y,chart,t,stress,off=0,active=false){
  const {line,rect,oval,gradient,at,light}=deskPen(c);
  const mint='#5ff0d0',lilac='#b298fc',warn=stress>=75?'#ff7b78':mint;
  at(x,y,0,()=>{
    rect(23,30,7,9,'#514471',.6,ink,.8);rect(16,37,22,2,'#766ba2',.6,ink,.8);
    rect(0,0,54,33,gradient(0,33,'#9185bd','#635787'),1.8,ink,1.1);
    rect(1,.7,52,.6,'#cec1f2',.2);
    rect(1.7,1.8,50.6,28.8,gradient(1,29,'#252745','#353765'),1,ink,.6);
    rect(2.5,2.4,49,3.8,'#494c77',.6);
    for(let i=0;i<3;i++)oval(5+i*2.35,4.2,.7,.7,['#ff8b89','#ffc878',mint][i]);
    rect(46,31.5,3,.65,mint,.32);

    if(off>=1){
      rect(2,2,50,28,'#22223b',1);
      rect(46,31.5,3,.65,'#fe846c',.32);
      line('M3 2H17L8 30H3Z','#cdcaff09');
      return
    }
    if(chart){
      for(let j=0;j<4;j++)rect(5,9+j*3,44,.3,'#454e79');
      let path='M5 18';
      for(let j=0;j<24;j++)path+=' L'+(5+1.9*j)+' '+(13+2.6*Math.sin(j*.8+t*.09)+1.5*Math.sin(j*3.7));
      line(path,null,warn,.75);
      line(path+'V19H5Z',warn+'24');
      for(let j=0;j<11;j++){const h=2+5*Math.abs(Math.sin(j*.8+t*.05));rect(7+j*2.6,28-h,1.9,h,lilac,.3)}
      oval(42,24.5,3.3,3.3,'#282d52',warn,1.45);
      rect(42,20,4,4,'#32355f')
    }else{
      rect(4,7,8,22,'#36395d',.5);
      for(let i=0;i<8;i++){
        rect(5,8+i*2.7,5,.9,'#7479ae',.3);
        let step=i+(active?Math.floor(t/2):0);
        let x=14+(step%3)*1.6,w=4+step*7%8;
        rect(x,8+i*2.7,w,1.05,[lilac,warn,'#ffb380'][i%3],.3);
        rect(x+w+1.5,8+i*2.7,4+step*3%11,1.05,'#7687ca',.3)
      }
      if(t%8<5)rect(32,26.5,1.2,2,mint)
    }
    line('M3 2H17L8 30H3Z','#cdcaff0b');light(26,18,35,warn+'15');
    if(off){
      rect(2,2,50,28,'rgba(24,22,51,'+off+')',1);
      const h=12*(1-off);
      rect(4,16-h,45,h*2,'#befff777',1)
    }
  })
}
function deskCat(c,t,quiet,ending){
  const {line,oval,gradient,at,light}=deskPen(c);
  const dark='#793645',fur='#fe9c42',stripe='#db5834',cream='#fff0c1';
  const loop=ending?0:t%203;
  const wake=deskPulse(loop,35,43,150,160);
  const stretch=deskPulse(loop,48,55,60,67);
  const stand=deskPulse(loop,50,60,143,153);
  const away=deskPulse(loop,66,92,115,142);
  const walk=deskPulse(loop,66,70,89,93)+deskPulse(loop,115,118,138,142);
  const idle=quiet?deskPulse(loop,92,97,110,115):0;
  const stride=loop*.79;
  // Paws plant alternately. The body settles before the tail and ears.
  const bodyX=276-away*61;
  const bob=Math.abs(Math.sin(stride))*.8*walk;
  const bodyY=69+Math.sin(t*.23)*.5-stand*9-bob+away*4;
  const headX=bodyX-9-5*stand-5*stretch;
  const headY=62-7*wake-5*stand+11*stretch+away*4-bob+idle*Math.sin(t*.51);
  oval(bodyX+1,70.5+away*4,24,2.1,'#612d455d');
  if(stand>.01)for(let i=0;i<4;i++){
    const front=i<2;
    const footX=bodyX+(front?-9:9)+(i%2?3:-2);
    const phase=stride+Math.PI*(i%2)+Number(front)*1.6;
    let x=footX+(front?-13*stretch:0)+walk*4*Math.sin(phase),
      y=69+away*4-2*walk*Math.max(0,Math.cos(phase));
    const leg='M'+footX+' '+(bodyY-4)+'Q'+footX+' '+(y-2)+' '+x+' '+y;
    line(leg,null,dark,5.6);line(leg,null,i%2?fur:'#dd713a',4.2);
    oval(x-.5,y,3.8,1.9,cream,dark,.72)
  }
  at(bodyX,bodyY,stretch*-.29,()=>{
    if(stand>.02){
      const f=deskEase(stand*1.35);
      const tx=19+(11+Math.sin(t*.19)*4)*f,ty=-3-21*f;
      const tail='M14 -5Q26 -3 '+tx+' '+ty;
      line(tail,null,dark,6.1);line(tail,null,fur,4.7);
      if(f>.4){
        for(let i=0;i<2;i++){
          let k=.67+i*.13;line('M'+(14*(1-k)**2+52*(1-k)*k+tx*k*k-2)+' '+(-5*(1-k)**2-6*k*(1-k)+ty*k*k)+'l4 1',null,stripe,1.7)
        }
        line('M'+tx+' '+ty+'q0 -6 -4 -6',null,dark,6.1);
        line('M'+tx+' '+ty+'q0 -6 -4 -6',null,cream,4.7)
      }
    }
    line('M-8 -2 Q-6 -19 6 -17 Q22 -16 19 -3Q18 2 4 1Z',gradient(-17,18,'#ffbf57','#fc913a','#e96635'),dark,.85);
    for(let x of [-1,3,7])at(x+2,-16.3,-.25,()=>line('M-1 0Q-1 6 1 7L1.4 0Z',stripe));
    line('M-6 0Q-3 -8 3 -6C10 -3 13 -9 14 -6Q16 0 7 0Z',cream);
    if(stand<1)at(20,-8,.14*Math.sin(t*.12)+stand*.59,()=>{
      c.globalAlpha=1-stand;
      line('M-7 -6Q5 -4 1 4Q-1 11 -16 9Q-19 6 -14 5Q2 5 -7 -1',fur,dark,.8);
      line('M-7 5L-9 10L-6 10L-5 5M-2 4L-3 9L0 7L0 3Z',stripe);
      line('M-12 5Q-16 4 -17 7Q-17 10 -12 9Z',cream)
    })
  });
  const nose=wake*Math.sin(loop*.07)*1.6-2*walk;
  if(wake>.04)oval(headX+4,headY+1,9,5+7*stand*(1-stretch),fur,dark,.69);
  at(headX,headY,.15*wake*Math.sin(loop*.18)+.22*idle,()=>{
    line('M-9 -4L-8 -12Q-7 -14 -2 -8H3Q9 -14 9 -10L10 -3Q15 7 1 8Q-12 9 -10 -2Z',fur,dark,.85);
    line('M-8 -5L-7 -10L-4 -7ZM5 -7L8 -10V-5Z','#f77258');
    line('M-3 -7L-2 -3L-1 -8H1L2 -3L3 -7Z',stripe);
    line('M-9 3Q-4 -1 0 1Q5 -1 10 3Q8 8 0 7Q-6 7 -9 3Z',cream);
    at(nose,0,0,()=>{
      if(wake>.54&&stretch<.35&&idle<.5&&loop%27!==0){
        for(const x of [-4,4]){oval(x,-1,1.3,1.65,dark);oval(x-.4,-1.7,.42,.49,'white')}
      }else line('M-7 -1Q-5 1 -3 -1M3 -1Q5 1 7 -1',null,dark,.85);
      if(stretch>.4)oval(0,4,1.65,1.8,'#e56f5a',dark,.6);
      else line('M-1.6 3Q0 4 0 2Q0 4 1.6 3',null,dark,.77);
      line('M-1.5 1L0 2.5L1.5 1Z',dark);
      line('M-6 2L-13 1M-6 3L-12 4M7 2L13 1M7 3L12 4',null,dark,.47)
    })
  });
  if(stand===0)for(let i=0;i<2;i++)oval(262+i*12,69.8,3.9,1.9,cream,dark,.6);
  if(!wake)for(let i=0;i<2;i++){
    let a=(t/32+i*.5)%1;
    at(265+a*4,45-a*10,-.1,()=>{
      c.globalAlpha=Math.sin(a*Math.PI)*.86;
      line('M0 0H3L0 3H3',null,'#714966',.9)
    },.7+.6*a)
  }
  if(idle>0)at(headX+7,headY-23+Math.cos(t*.43),-.1,()=>{
    light(0,0,11,'#ff6e9188');
    line('M0 3Q-8 -2 -4 -4Q-2 -5 0 -3Q4 -6 5 -2Q5 0 0 3Z','#ff637c','#ffe2d4',.75)
  },idle);
  return idle
}
function deskArm(c,x,y,elbowX,elbowY,hx,hy){
  const {oval,line}=deskPen(c);
  const d='M'+x+' '+y+'Q'+(x+elbowX)/2+' '+elbowY+' '+elbowX+' '+elbowY+'L'+hx+' '+hy;
  line(d,null,ink,10.2);
  line(d,null,'#7351bb',8.1);
  line('M'+elbowX+' '+(elbowY-2)+'L'+(hx-1)+' '+(hy-2),null,'#ad8ff6',1.25);
  oval(hx,hy,4.4,3.8,'#ffc397',ink,.85);
  oval(hx-1,hy-1,2,1.05,'#ffe7c0')
}
function deskProfile(c,t,sip,band){
  const {oval,line,gradient,light}=deskPen(c);
  line('M-16 -2Q-14 -14 3 -14Q17 -13 16 1L10 12Q8 17 -8 16Q-15 15 -14 6Q-20 6 -16 1Z','#ffc291',ink,1.1);
  line('M-14 -5Q-16 -9 -19 -7Q-18 -14 -9 -15L-11 -18L-6 -17Q1 -20 9 -14L13 -15L13 -12Q21 -9 18 -1L21 -2L17 4L17 9L13 7L13 12L9 10L8 13L4 8L-1 6L-5 2L-5 -3Q-10 -1 -11 -6Z',gradient(-18,29,'#9b6169','#603758','#3d2749'),ink,1.1);
  line('M-12 -11Q-9 -14 -5 -12M-2 -14L1 -14M7 -9Q15 -8 15 -4',null,'#c57375',1.8);
  line('M-13 -2Q-10 -4 -8 -2',null,'#663343',1.2);
  if(sip||t%3===0)line('M-13 2q2 2 4 0',null,ink,1.3);
  else oval(-11.4,1.8,1.35,1.85,ink);
  oval(-8.5,6,2.4,1.3,'#ec706894');
  if(sip)oval(-13,10,.89,1.59,'#954256');
  else line('M-14 10Q-12 8 -9 11',null,'#914047',.9);
  line('M5 0Q5 -16 -2 -17',null,ink,6.1);
  line('M5 0Q5 -16 -2 -17',null,'#8664ca',4.2);
  line('M4 -8Q2 -16 -2 -16',null,band,1.2);
  oval(4,4,8,9,'#6a56af',ink,1.3);
  oval(4,4,6,7,'#473676',band,1.1);
  oval(4,4,3,3.8,'#75efcd',ink,.8);
  light(4,5,8,'#7effd740')
}
function deskChair(c){
  const {line,rect,gradient}=deskPen(c);
  rect(135,67,40,25,gradient(67,14,'#8577ba','#38305f'),5,ink,1.3);
  rect(137,69,36,19,'#403765',3,'#a390cd',.6);
  rect(139,70.5,32,14,gradient(70,13,'#655394','#403163'),2);
  line('M142 71V82M169 71V82',null,'#8975bb',.6)
}
function deskExit(c,x,y,t){
  const {line,rect,oval,gradient,light,at}=deskPen(c);
  const swing=8*Math.sin(t*.62);
  at(x,y-2.6*Math.abs(Math.sin(t*.62)),0,()=>{
    deskArm(c,10,9,16,19,19+swing,28);
    line('M-16 47Q-18 25 -15 12Q-12 0 2 0Q15 0 17 20L19 48Z',gradient(1,46,'#c29aff','#845fd2','#59439f'),ink,1.35);
    rect(2,7,10,26,'#362c54',1,ink,.68);
    rect(4,17,11,14,'#87d8cf',1,ink,.95);
    rect(6,19,6,5,'#fff0c1',.56);rect(6,26,6,.83,'#423663');
    line('M-14 3Q-23 4 -19 20L-5 10Z','#9a7fe9',ink,.8);
    deskArm(c,-9,10,-10-swing*.5,22,-7-swing*1.6,32);
    at(0,-11,.05*Math.cos(t*.62),()=>{
      line('M-12 1Q-15 -11 1 -13Q16 -14 15 0Q22 3 15 5Q15 17 4 15Q-10 15 -12 1Z','#fbbc88',ink,1.1);
      line('M-13 9L-19 4L-17 1Q-24 -6 -16 -12L-17 -16L-10 -15Q-4 -21 6 -17L11 -19L11 -16Q17 -15 18 -10L16 -9L19 -7Q13 -4 9 -7Q7 -3 2 -3L1 3L-6 7L-10 11Z',gradient(-18,26,'#995963','#5e3550','#402c4e'),ink,1.15);
      line('M-13 -10Q-8 -15 3 -14M6 -13L9 -12',null,'#ce8070',1.75);
      oval(11,2,1.35,1.85,ink);
      oval(9,6,2.4,1.4,'#de675f80');
      line('M8 -2Q10 -4 12 -3M10 9Q13 11 15 8',null,'#743b4a',.9);
      line('M-4 0Q-4 -16 2 -17',null,ink,5.3);
      line('M-4 0Q-4 -16 2 -17',null,'#b390ff',3.2);
      oval(-4,3,7,8,'#60458f',ink,1.12);oval(-4,3,5.5,6.5,'#493864','#a17df9',1.25);
      oval(-4,3,2.7,3.4,'#6bf4cf',ink,.6);light(-4,3,9,'#94fff357')
    })
  })
}
function deskKeys(c,t,active,stress){
  const {rect,oval,line,light}=deskPen(c);
  const fidget=stress>=75&&t%21<16;
  const dx=active?-6:-1;
  const y=71-(active||fidget?Math.abs(Math.sin(t*1.34))*2.2:0);
  rect(98,69,98,6.5,ink,2);
  for(let i=0;i<34;i++){
    const x=100+5.6*(i%17),dy=70+2.6*Math.floor(i/17);
    const highlight=active&&i===Math.floor(t*13)%34;
    rect(x,dy,4.6,2.1,highlight?'#64f0d7':'#9a86ce',.52);
    if(highlight)light(x+2,dy,7,'#77f8b96c')
  }
  rect(197,70,10,5.5,'#8376b4',2.4,ink,1);
  rect(201,70.5,1.3,1.9,'#7cf7e4',.43);
  if(!active&&!fidget)return;
  oval(199+dx,y,6,3.7,'#f9b37f',ink,.77);
  for(let j=0;j<3;j++){
    const finger=69-1.6*Math.sin(t*1.09+j);
    line('M'+(198+dx+j*2)+' '+y+'V'+finger,null,ink,2.62);
    line('M'+(198+dx+j*2)+' '+y+'V'+finger,null,'#ffd3a2',1.9)
  }
  if(fidget&&y<69.5)line('M206 66L209 64M207 68L210 67',null,'#ffc750',.9)
}
function deskAdmin(c,t,stress,sip=0,scratch=0,reach=0,typing=false){
  const {line,oval,rect,gradient,at,light}=deskPen(c);
  const jitter=stress>=95?Math.sin(t*2.23)*.78:0;
  const bright='#b390ff',mint='#68ffce',band=gear(2)?mint:bright;
  const profile=sip>.45||(stress>=95&&t%41>28);
  const extended=scratch>0||reach>0;
  // The sleeve follows the active hand.
  if(extended){
    line('M132 84Q128 62 146 55L167 54Q180 56 184 69L181 83Z',gradient(55,28,bright,'#6f53c6','#4c3988'),ink,1.25);
    line('M139 60Q134 70 136 80M171 62Q178 66 179 78',null,'#553688',1)
  }else{
  line('M132 84Q128 62 146 55L167 54Q180 56 184 69Q184 73 195 73Q198 77 194 83Z',gradient(55,28,bright,'#6f53c6','#4c3988'),ink,1.25);
  line('M139 60Q134 70 136 80M171 62Q178 66 179 78M175 66L171 69M180 76L185 75',null,'#553688',1);
  }
  line('M136 64Q143 52 149 53L165 52L176 62L171 70Q155 61 141 70Z','#9671e5','#442963',.9);
  line('M137 64Q153 55 174 61',null,'#d7c3ff',1.25);
  at(156+Math.sin(t*.11)*.45+jitter-4*sip+3*scratch,42+Math.sin(t*.2)*.55+2*sip+3*scratch+(typing?.57*Math.sin(t*.93):0),Math.sin(t*.086)*.032+.09*sip+.16*scratch,()=>{
    line('M-7 10L-7 16Q2 21 9 15V10Z','#ed956d','#57384a',1);
    if(profile)deskProfile(c,t,sip,band);
    else{
    line('M-13 3Q-9 16 6 16Q17 15 18 2Q14 -9 0 -12Z','#f8b17c',ink,1);
    // Head silhouette and softly lit locks.
    line('M-16 7Q-23 0 -18 -6L-20 -7L-15 -9L-17 -13L-10 -12Q-6 -19 3 -16L8 -18L7 -15Q19 -14 17 -4L20 -3L17 2L11 6L10 11L7 9L5 14L2 12L-1 15L-4 12L-7 15L-8 12L-13 14L-12 11Z',gradient(-17,32,'#995963','#5e3550','#402c4e'),ink,1.15);
    line('M-17 3Q-15 -4 -10 -5M-14 8Q-11 0 -6 -2M-8 10Q-9 7 -5 5M-2 12Q3 7 0 4M4 10Q8 4 6 1M8 3Q11 -2 9 -7',null,'#402642',.95);
    line('M-14 -7Q-10 -12 -4 -10M-4 -13Q-1 -15 4 -13M5 -12L9 -10M-8 -5L-5 -7',null,'#bf7274',1.6);
    const arc='M-18 2C-22 -25 16 -27 17 2';
    line(arc,null,ink,5.4);line(arc,null,'#7151c4',3.3);line('M-18 -6C-13 -23 10 -22 15 -7',null,band,1.4);
    for(let i of [-1,1])at(i*17,4,-.14*i,()=>{
      rect(-4,-7,8,14,'#5e46a6',3,ink,1.2);rect(-3.2,-6.2,6.4,11.3,band,2.8);
      rect(-2.6,-5.3,5.2,10.5,'#433779',2.4,ink,.7);oval(0,.3,1.5,2.1,mint);
      light(0,.3,6,'#76fbcc59')
    });
    if(gear(2))line('M20 5Q23 11 19 14H16',null,ink,1.35);
    }
    if(stress>=95){
      at(-19,-18,.07*jitter,()=>{
        line('M-3 -5Q-3 -2 -5 -2M-3 3Q-3 0 -5 0M0 -5Q0 -2 2 -2M0 3Q0 0 2 0',null,'#9b3346',2.2);
        line('M-3 -5Q-3 -2 -5 -2M-3 3Q-3 0 -5 0M0 -5Q0 -2 2 -2M0 3Q0 0 2 0',null,'#ffb355',.94)
      })
    }
    if(stress>55)at(25,-3+Math.sin(t*.6),.2,()=>{
      line('M0 0C-8 11 7 10 0 0','#5fd8ed',ink,.65);
      oval(-.6,4,.8,1.1,'#fff')
    })
  });
  if(scratch>0){
    deskArm(c,174,64,185+8*scratch,75-33*scratch,196-26*scratch,72-43*scratch+Math.sin(t*1.52)*2);
    if(scratch>.8)line('M171 19L174 16M174 21L178 18',null,'#ffe9b7',1)
  }else if(reach>0){
    deskArm(c,175,63,184,75-25*reach,193+7*reach+reach*3*Math.sin(t*.61),71-reach*(26+Math.sin(t*.51)));
  }
}

function paint(t,min,stress){
  const scene=officeLive;
  const still=deskMotion.matches||freezeArt;
  document.body.classList.toggle('deskStill',still);
  if(scene.day!==state.day){
    Object.assign(scene,{day:state.day,num:state.num,rests:state.rests,sip:-80,mail:-80,typing:-80})
  }
  if(state.rests>scene.rests)scene.sip=t;
  if(state.num>scene.num)scene.mail=t;
  scene.num=state.num;scene.rests=state.rests;
  if(tab==='terminal')drawTypingPreview(t,still);
  if(t>0&&document.body.classList.contains('onmap'))return;
  const canvas=$('#office');
  if(t>0&&$('#modal').open)return;
  const bounds=canvas.getBoundingClientRect();
  if(t>0&&bounds.bottom<=0)return;
  // Match the cover crop, with a little oversampling to preserve fine outlines.
  const scale=Math.min(5,Math.max(3,Math.ceil(Math.max(bounds.width/360,bounds.height/82)*devicePixelRatio*1.25)));
  if(canvas.width!==360*scale){canvas.width=360*scale;canvas.height=82*scale}
  const stillKey=still&&[scale,min,state.day,Math.floor(stress/10),state.career.items.join(),state.job?.kind].join('-');
  if(still&&stillKey===scene.lastStill)return;
  scene.lastStill=still?stillKey:'';
  drawDesk(canvas,still?0:t,min,stress,min===540?32:0,still)
}
function drawDesk(canvas,t,min,stress,closing=0,still=false){
  const c=canvas.getContext('2d',{alpha:false});
  const end=closing>0,off=deskEase((closing-1)/5),leave=deskEase((closing-7)/23);
  const sipT=t-officeLive.sip;
  const sip=still||end?0:deskPulse(sipT,3,10,19,25);
  const gotCup=still||end?0:deskPulse(sipT,-1,4,24,28);
  const scratch=end||gotCup||stress<50||stress>=75?0:deskPulse(t%67,4,9,23,27);
  const typing=!end&&!gotCup&&!!state.job;
  const quiet=!state.queue.length&&!state.job&&!gotCup&&stress<50;
  const scale=canvas.width/360;
  c.setTransform(scale,0,0,scale,0,0);
  const {line,oval,rect,gradient,at,light}=deskPen(c);
  const mint='#5ff0d0',cream='#ffefc4';
  deskRoom(c,t,min);
  // Warm desktop.
  rect(44,64,318,19,gradient(64,18,'#ae595e','#ea996c','#894050'),0,'#432847',1);
  rect(45,65,315,11,gradient(65,13,'#ed8758','#ffca8d'));
  for(let i=0;i<48;i++)rect(45+i*27%304,65+(i*4.3)%10,6+(i*9)%31,.32,i%3?'#ae505752':'#fff7c87a');
  rect(44,76,320,1.7,cream);rect(44,78,319,.6,'#874754');
  deskPlant(c,63,69,1.14,true);
  deskScreen(c,104,30,false,t,stress,off,typing);
  deskScreen(c,161,29,true,t,stress,off);
  if(!end&&!still)deskNote(c,t);
  oval(231,69,14,2,'#57315c5e');
  rect(220,32,23,37,gradient(32,38,'#8879b6','#443a69'),1.8,ink,1.1);
  rect(222,34,19,32,'#332e55',1,ink,.5);
  for(let j=0;j<2;j++){
    oval(231.5,42+j*14,6,6,'#242549','#8871e8',.8);
    for(let i=0;i<6;i++)at(231.5,42+j*14,t*.38+i*Math.PI/3,()=>oval(1,3,1.1,2.1,'#68629d',null,0,.4));
    oval(231.5,42+j*14,1.7,1.7,mint)
  }
  rect(224,64,5,.9,mint,.45);
  if(gear(3)){rect(223,50,17,7,'#675bb0',1,ink,.8);rect(225,52,6,2,mint);rect(236,52,1,1,cream)}
  // Coffee cup and arm follow the same keyframes.
  const cupX=87+38*sip,cupY=69-4*sip-3*Math.sin(sip*3.14);
  oval(87,69,10,1.6,'#78344973');
  deskKeys(c,t,typing,end?0:stress);
  if(gear(1)){
    rect(244,67,13,3,'#9b6683',1,ink,.8);
    line('M250 67L246 52L256 40',null,ink,2.3);
    oval(246,52,2,2,'#faa95a',ink);
    at(258,41,-.24,()=>{line('M-6 6Q-5 -3 0 -3Q5 -3 7 6Z','#ffb04f',ink,.8);oval(.5,6,6.6,1.1,'#fffdb3')});
    light(259,48,20,'#fff8a0d8')
  }
  for(let j=0;j<4;j++){
    const x=303+j%2*2,y=66-j*4.1;
    rect(x,y,30,4,['#E57059','#7864bd','#5ec8ae','#f3ac66'][j],.7,'#533248',.6);
    rect(x+2,y+.6,27.7,2.8,cream,.35);rect(x+5,y+2,24,.4,'#cd8566')
  }
  deskPlant(c,346,70,1.24,true);

  const pet=deskCat(c,t,quiet,end);
  if(!end||closing<=7){
    const shift=deskEase((closing-4)/4);
    at(-sip*7+pet*3-shift*3,-shift*5+sip,0,()=>deskAdmin(c,t,stress,sip,scratch,pet,typing));
    if(gotCup){
      let reachX=139*(1-gotCup)+(cupX+8)*gotCup;
      deskArm(c,139-7*sip,63,125-9*gotCup+7*sip,74-8*sip,reachX,cupY-6)
    }
  }
  at(cupX,cupY,-.27*sip,()=>{
    if(gear(0)){
      rect(-6,-17,12,17,'#369982',1,ink,.86);
      rect(-7,-18,14,3,cream,1,ink,.75);rect(-4,-14,2,12,mint,.7)
    }else{
      oval(5,-6,5,4.7,cream,ink,.9);oval(6,-6,2.3,2.55,'#ac654e',ink,.5);
      rect(-6,-12,12,12,cream,1.8,ink,.85);oval(0,-11,5.4,1.1,'#654143');
      line('M-3 -7Q-2 -9 0 -7Q3 -9 3 -6L0 -3Q-4 -6 -3 -7Z','#e85c49')
    }
    for(let i=0;i<2;i++)at(i*4-2,-14-i*2,0,()=>{
      const k=2*Math.sin(t*.3+i);
      line('M0 0C'+k+' -4 '+(-k*2)+' -7 0 -11',null,'#fff9dccc',.85)
    })
  });

  deskChair(c);
  if(closing>7&&leave<1)deskExit(c,156+240*leave,43-11*deskEase((closing-7)/4),closing);
  if(end){
    rect(0,0,360,82,'rgba(32,23,70,'+(off*.34)+')');
    light(260,30,42,'#ffb25d4d');
    light(28,40,42,'#83deff30')
  }

  // Soft daylight and dust drifting through the window.
  light(115,22,44,'#fff4bd49');
  for(let i=0;i<25;i++){
    const x=62+(i*67+t*.14)%240,y=(i*17.81+8*Math.sin(i+t*.03)+82)%82;
    oval(x,y,.42,.42,'#fff4c6a9')
  }
  if(!end&&stress>=75){
    const glow=.5+.5*Math.sin(t*.39);
    light(194,47,45,'#ff746639');
    const danger=stress>=95;
    c.globalAlpha=glow*(danger?.85:.6);
    light(45,40,58,'#ff3e4367');
    if(danger)light(275,28,80,'#eb385f4d');
    c.globalAlpha=1
  }
  if(min>330){
    rect(0,0,360,82,'rgba(77,40,130,'+Math.min(.2,(min-330)*.001)+')');
    light(198,45,34,'#849cfd3d');light(125,45,30,'#a883ff38');light(279,58,50,'#ffa35d33')
  }
}
// The office banner is hidden in full-screen tools. A small version follows typing in the terminal.
function drawTypingPreview(t,still){
  const bar=$('.cliBar');
  if(!bar||innerWidth<760||bar.offsetWidth<525)return;
  let canvas=bar.querySelector('canvas');
  const active=!still&&t-officeLive.typing<11;
  if(!canvas){
    canvas=document.createElement('canvas');
    canvas.width=334;canvas.height=148;
    canvas.className='typingPreview';
    canvas.setAttribute('aria-hidden','true');
    bar.querySelector('button').before(canvas)
  }else if(!active&&canvas.dataset.typing==='0')return;
  canvas.dataset.typing=active?'1':'0';
  const c=canvas.getContext('2d',{alpha:false});
  c.setTransform(2.4,0,0,2.4,-210,-47);
  const {rect,gradient,light}=deskPen(c);
  rect(86,18,145,67,gradient(19,63,'#383457','#686195','#393454'));
  rect(86,67,145,14,'#413557');
  deskScreen(c,99,29,false,t,0,0,active);
  deskScreen(c,165,29,false,t+3,0,0,active);
  deskKeys(c,t,active,0);
  deskAdmin(c,t,0,0,0,0,active);
  deskChair(c);
  if(active)light(188,49,32,'#72ffdc41')
}
function deskGoodnight(box){
  const canvas=document.createElement('canvas');
  canvas.width=1080;canvas.height=246;canvas.className='goodnight';
  canvas.setAttribute('aria-hidden','true');
  box.querySelector('.detailTitle').after(canvas);
  box.scrollTop=0;
  const begin=performance.now();
  function draw(){
    if(!canvas.isConnected||!box.open)return;
    const frame=freezeArt||deskMotion.matches?32:1+(performance.now()-begin)/100;
    drawDesk(canvas,frame+15,540,0,frame,true);
    if(frame<32)setTimeout(draw,69)
  }
  draw()
}
function deskMishap(result){
  const canvas=document.createElement('canvas');
  canvas.width=200;canvas.height=168;canvas.className='mishap';
  canvas.setAttribute('aria-hidden','true');
  result.prepend(canvas);
  const c=canvas.getContext('2d');c.scale(4,4);
  const {oval,rect,line,gradient,at,light}=deskPen(c);
  const cream='#fff7dd';
  const begin=performance.now();
  function draw(){
    if(!canvas.isConnected||!$('#modal').open)return;
    const t=freezeArt||deskMotion.matches?1.67:(performance.now()-begin)/1000;
    c.clearRect(0,0,50,42);
    const jump=deskPulse(t,0,.24,.31,.6),shake=Math.cos(t*28)*Math.max(0,1-t);
    oval(24,38,19,2,'#ac61563e');
    at(23+2*shake,27-6*jump,shake*.24,()=>{
      rect(-3,4,6,6,'#a797dc',1,ink,1.22);rect(-9,9,18,2.5,'#c7aff5',1,ink,1.12);
      rect(-15,-13,30,20,gradient(-13,21,'#c9b0ff','#8d6aeb'),2,ink,1.1);
      rect(-13,-11,26,15,'#443159',1,ink,.88);
      rect(9,5,3,.75,'#80ffe8',.5);
      line('M-9 -7l4 4m0 -4l-4 4M5 -7l4 4m0 -4l-4 4',null,'#86ffeb',1.45);
      line('M-3 1q3 -3 6 0',null,'#fdb9a2',1);
      for(let j=0;j<3;j++){
        const s=(t*.7+j/3)%1;
        at(3+Math.sin(j*2.7+t*4)*2,-14-s*9,s,()=>{
          c.globalAlpha=1-s;
          oval(0,0,2+s*2,2+s,'#ac7f84')
        })
      }
    });
    for(let i=0;i<5;i++){
      const angle=Math.PI*1.1+i*.61;
      let r=17+4*Math.sin(i*1.7+t*6);
      at(25+r*Math.cos(angle)*1.25,22+r*Math.sin(angle),angle+t*2,()=>{
        light(0,0,5,'#ffb63190');
        line('M0 -3L1 -1L3 0L1 1L0 3L-1 1L-3 0L-1 -1Z',cream,'#d47d37',.87)
      })
    }
    if(t<1.6)setTimeout(draw,60)
  }
  draw()
}
document.addEventListener('keydown',e=>{if(e.target.id==='cmdline')officeLive.typing=anim});
const watchDesk=new MutationObserver(()=>{
  const box=$('#modal');
  if(!box.open)return;
  document.body.classList.toggle('deskStill',freezeArt||deskMotion.matches);
  if(box.querySelector('.shiftChoice')&&!box.querySelector('.goodnight'))deskGoodnight(box);
  const result=box.querySelector('.result.oops');
  if(result){
    result.querySelector('.mishap')?.remove();
    deskMishap(result)
  }
});
watchDesk.observe($('#modal'),{childList:true});
