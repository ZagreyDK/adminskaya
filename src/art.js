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
    out+='<ellipse cx="'+x+'" cy="22.4" rx="1.45" ry="1.95" stroke="none" fill="#302439"/><ellipse cx="'+(x+(x<20?-2:2))+'" cy="26.4" rx="2.6" ry="1.25" fill="#db5657" fill-opacity=".4" stroke="none"/>';
    out+=shape('M'+(x-2)+' 18q2 -1.2 4 0','none',hair);
    if(glasses)out+='<rect x="'+(x-5)+'" y="19.6" width="10" height="6.5" rx="2.7" fill="#aeeeff" fill-opacity=".14"/>'
  }
  if(glasses)out+=shape('M20 22H22M8 21H10M32 21H34');
  if(!long&&i%3===1)out+=shape('M10 26Q14 31 18 29H24Q30 30 32 26Q30 34 21 34Q12 34 10 26',hair,'none');
  out+=shape('M19 28q2 '+(i%2===0?2.3:1.6)+' 4 0','none','#863f47',1.25)+'</svg>';
  faceCache.set(i,out);return out
}

// All dimensions are illustration units. Both canvases render at 5x for crisp lines.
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
  // Pale reflections and the warm tint of dusk.
  rect(86,0,167,55,'rgba(87,46,115,'+(.34*phase)+')');
  line('M88 0H120L102 54H88ZM124 0H130L112 55H106ZM198 0H212L194 55H180Z','#ffffea26');
  at(77+(t*.19)%201,15+2*Math.sin(t/24),0,()=>{
    line('M0 0L-1 -2L2 -.5H5L2 -4L4 -4L8 -.5Q12 -.5 12 0Q12 1 7 1L4 3H2L4 1Z','#4a6395');
    rect(-22,0,19,.4,'#fff7dd88')
  },.52);
  c.restore()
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

function deskScreen(c,x,y,chart,t,stress){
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
        let x=14+(i%3)*1.6,w=4+i*7%8;
        rect(x,8+i*2.7,w,1.05,[lilac,warn,'#ffb380'][i%3],.3);
        rect(x+w+1.5,8+i*2.7,4+i*3%11,1.05,'#7687ca',.3)
      }
      if(t%8<5)rect(32,26.5,1.2,2,mint)
    }
    line('M3 2H17L8 30H3Z','#cdcaff0b');light(26,18,35,warn+'15')
  })
}
function deskCat(c,t){
  const {line,rect,oval,gradient,at}=deskPen(c);
  const dark='#793645',fur='#fe9c42',stripe='#db5834',cream='#fff0c1';
  oval(278,70.5,23,2,'#612d455d');
  at(276,69+Math.sin(t*.23)*.5,0,()=>{
    line('M-8 -2 Q-6 -19 6 -17 Q22 -16 19 -3Q18 2 4 1Z',gradient(-17,18,'#ffbf57','#fc913a','#e96635'),dark,.85);
    for(let x of [-1,3,7])at(x+2,-16.3,-.25,()=>line('M-1 0Q-1 6 1 7L1.4 0Z',stripe));
    line('M-6 0Q-3 -8 3 -6C10 -3 13 -9 14 -6Q16 0 7 0Z',cream);
    at(20,-8,.14*Math.sin(t*.12),()=>{
      line('M-7 -6Q5 -4 1 4Q-1 11 -16 9Q-19 6 -14 5Q2 5 -7 -1',fur,dark,.8);
      line('M-7 5L-9 10L-6 10L-5 5M-2 4L-3 9L0 7L0 3Z',stripe);
      line('M-12 5Q-16 4 -17 7Q-17 10 -12 9Z',cream)
    })
  });
  at(267,62,0,()=>{
    line('M-9 -4L-8 -12Q-7 -14 -2 -8H3Q9 -14 9 -10L10 -3Q15 7 1 8Q-12 9 -10 -2Z',fur,dark,.85);
    line('M-8 -5L-7 -10L-4 -7ZM5 -7L8 -10V-5Z','#f77258');
    line('M-3 -7L-2 -3L-1 -8H1L2 -3L3 -7Z',stripe);
    line('M-9 3Q-4 -1 0 1Q5 -1 10 3Q8 8 0 7Q-6 7 -9 3Z',cream);
    line('M-7 -1Q-5 1 -3 -1M3 -1Q5 1 7 -1M-1.6 3Q0 4 0 2Q0 4 1.6 3',null,dark,.85);
    line('M-1.5 1L0 2.5L1.5 1Z',dark);
    line('M-6 2L-13 1M-6 3L-12 4M7 2L13 1M7 3L12 4',null,dark,.47)
  });
  for(let i=0;i<2;i++)oval(262+i*12,69.8,3.9,1.9,cream,dark,.6);
  for(let i=0;i<2;i++){
    let a=(t/32+i*.5)%1;
    c.globalAlpha=Math.sin(a*Math.PI)*.86;
    at(265+a*4,45-a*10,-.1,()=>line('M0 0H3L0 3H3',null,'#714966',.9),.7+.6*a)
  }
  c.globalAlpha=1
}
function deskAdmin(c,t,stress){
  const {line,oval,rect,gradient,at,light}=deskPen(c);
  const bright='#b390ff',mint='#68ffce',band=gear(2)?mint:bright;
  // Hoodie, extended right forearm and chair.
  line('M132 84Q128 62 146 55L167 54Q180 56 184 69Q184 73 195 73Q198 77 194 83Z',gradient(55,28,bright,'#6f53c6','#4c3988'),ink,1.25);
  line('M139 60Q134 70 136 80M171 62Q178 66 179 78M175 66L171 69M180 76L185 75',null,'#553688',1);
  line('M136 64Q143 52 149 53L165 52L176 62L171 70Q155 61 141 70Z','#9671e5','#442963',.9);
  line('M137 64Q153 55 174 61',null,'#d7c3ff',1.25);
  at(156+Math.sin(t*.11)*.45,42+Math.sin(t*.2)*.55,Math.sin(t*.086)*.032,()=>{
    line('M-7 10L-7 16Q2 21 9 15V10Z','#ed956d','#57384a',1);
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
    if(stress>55)at(25,-3+Math.sin(t*.6),.2,()=>{
      line('M0 0C-8 11 7 10 0 0','#5fd8ed',ink,.65);
      oval(-.6,4,.8,1.1,'#fff')
    })
  });
  rect(135,67,40,25,gradient(67,14,'#8577ba','#38305f'),5,ink,1.3);
  rect(137,69,36,19,'#403765',3,'#a390cd',.6);
  rect(139,70.5,32,14,gradient(70,13,'#655394','#403163'),2);
  line('M142 71V82M169 71V82',null,'#8975bb',.6)
}

function paint(t,min,stress){
  if(t>0&&document.body.classList.contains('onmap'))return;
  const c=$('#office').getContext('2d',{alpha:false});
  c.setTransform(5,0,0,5,0,0);
  const {line,oval,rect,gradient,at,light}=deskPen(c);
  const mint='#5ff0d0',cream='#ffefc4';
  deskRoom(c,t,min);
  // Warm desktop.
  rect(44,64,318,19,gradient(64,18,'#ae595e','#ea996c','#894050'),0,'#432847',1);
  rect(45,65,315,11,gradient(65,13,'#ed8758','#ffca8d'));
  for(let i=0;i<48;i++)rect(45+i*27%304,65+(i*4.3)%10,6+(i*9)%31,.32,i%3?'#ae505752':'#fff7c87a');
  rect(44,76,320,1.7,cream);rect(44,78,319,.6,'#874754');
  deskPlant(c,63,69,1.14,true);
  deskScreen(c,104,30,false,t,stress);
  deskScreen(c,161,29,true,t,stress);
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
  // Coffee.
  at(87,69,0,()=>{
    oval(0,0,10,1.6,'#78344973');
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
  rect(189,71,16,4,ink,1.6);rect(193,71,7,2,'#766ba7',1);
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
  deskCat(c,t);deskAdmin(c,t,stress);
  // Soft daylight and dust drifting through the window.
  light(115,22,44,'#fff4bd49');
  for(let i=0;i<25;i++){
    const x=62+(i*67+t*.14)%240,y=(i*17.81+8*Math.sin(i+t*.03)+82)%82;
    oval(x,y,.42,.42,'#fff4c6a9')
  }
  if(min>330){
    rect(0,0,360,82,'rgba(77,40,130,'+Math.min(.2,(min-330)*.001)+')');
    light(198,45,34,'#849cfd3d');light(125,45,30,'#a883ff38');light(279,58,50,'#ffa35d33')
  }
}
