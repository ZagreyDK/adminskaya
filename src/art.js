const $=q=>document.querySelector(q);
const ink='#262441';
function sprite(rows,pal,scale=3){
let out='';
rows.forEach((row,y)=>[...row].forEach((a,x)=>{if(pal[a])out+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+pal[a]+'"/>'}));
return '<svg aria-hidden="true" width="'+rows[0].length*scale+'" height="'+rows.length*scale+'" viewBox="0 0 '+rows[0].length+' '+rows.length+'" shape-rendering="crispEdges">'+out+'</svg>';
}
$('#logo').innerHTML=sprite(['..############..','.#+----------+#.','.#-##########-#.','.#-#bbbbbbbb#-#.','.#-#bgbbbgbb#-#.','.#-#bgbbbgbb#-#.','.#-#bbgggbbb#-#.','.#-#bbbbbbbb#-#.','.#-##########-#.','.#---------gg-#.','..############..','......#--#......','....########....'],{'#':ink,'+':'#efeaff','-':'#a489ff',b:'#433973',g:'#71ffd1'},3);
function face(i){
const long=people[i]?.woman??[0,3,5,7,9,10,14,15,17,20,22,25,26,28].includes(i), glasses=i%4===0||i===5;
let h=[['....hhhhhh....','..hhHHHHHhh...','..hHHHHHHHhh..','.hHHhhHHHHHh..','.hHhsshhhHHHh.','.hhhsssssshhh.'],['....hh..hh....','..hhHHhhHhh...','..hHHHHHHHhh..','..hhHHHHHHHh..','..hshhhhhhhh..','..hssssssssh..'],['......hhhhhh..','...hhhHHHHHh..','..hHHHHHHHhh..','..hHhhhhhhh...','..hhhssssshh..','..hssssssssh..']][long?0:1+i%2];
return sprite([...h,glasses?'..h###ss###h..':'..hs#ssss#sh..',glasses?'.ss#s#ss#s#ss.':'.sss#ssss#sss.','..stssssssts..',long?'.hhssskkssshh.':'...ssskksss...',long?'.hHhttsssthhh.':'....ttssst....',long?'.hHhccTttcchh.':'...cccTttcc...', '..cccCcTccCcc.','..cccCccccCcc.'],{s:i%6===5?'#ce8662':'#ffce98',t:i%6===5?'#9c5540':'#ed956e',h:['#74382e','#3a2a3c','#4f3730','#814332','#36304b','#533248','#5b463e'][i%7],H:['#bc6136','#543952','#7f5340','#fa9344','#5b506b','#80486b','#aa9181'][i%7],k:'#8b4140',c:['#8555c5','#3373a0','#468e74','#d85f5e','#d79143'][i%5],C:'#ffe7c0',T:'#fff','#':ink},3)
}
const ctx=$('#office').getContext('2d');
function paint(t,min,stress){
const c=ctx,r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),w,h)},box=(x,y,w,h,col,b=1)=>{r(x,y,w,h,ink);r(x+b,y+b,w-2*b,h-2*b,col)},draw=(x,y,a,p,s=1)=>a.forEach((l,j)=>[...l].forEach((v,i)=>{if(p[v])r(x+i*s,y+j*s,s,s,p[v])}));
let seed=121,rand=n=>(seed=seed*16807%2147483647)%n;
const d='#433558',sh='#765783',cream='#ffdda6',pink='#ed9b87',vio='#a188ea',blue='#6a6eaa',mint='#69f2ce',white='#ffefcb';
r(0,0,360,82,'#eaa18c');r(0,0,360,57,'#ffc397');r(0,1,360,3,'#f9b68e');
for(let i=0;i<130;i++)r(rand(360),rand(56),rand(5)+1,1,'#ffb88f');
// Window, skyline and moving clouds
box(85,-5,163,66,d,2);const eve=min>=380;
for(let i=0;i<54;i++)r(89,i,155,1,(eve?['#a099ed','#dca7ee','#ffafa5','#ffca90','#ffe297']:['#65bfea','#86dafa','#9de5fc','#bceef8','#ffedcd'])[Math.floor(i/11)]);
for(let i=0;i<6;i++){
let x=88+(i*43+Math.floor(t/24))%155,y=6+i%3*7;
for(let j=0;j<5;j++)r(x,y+j*2,Math.min(7+rand(25),244-x),2,white);
}
for(let k=0;k<2;k++)for(let x=89;x<244;){
let w=Math.min(8+rand(15),244-x),y=22+rand(18)+k*9,cl=k?'#7777b5':'#84adc9';
r(x,y,w,54-y,cl);r(x,y,w-3,54-y,k?'#9998cf':'#a3c9df');
if(w>8){r(x+3,y-3,w-7,3,cl);r(x+4,y-8,1,6,cl)}
for(let j=y+2;j<53;j+=4)for(let l=x+2;l<x+w-3;l+=4)r(l,j,2,2,rand(6)?cl:cream);
x+=w}
for(let x of [88,137,191,241]){r(x,0,4,55,d);r(x+1,0,1,55,pink)}
for(let i=0;i<3;i++){r(84,i*4,165,3,d);r(84,i*4,164,1,cream);r(84,i*4+1,164,1,pink)}
box(82,53,169,6,pink);r(83,54,166,2,white);
function plant(x,y,s=1){
draw(x,y,['......dd......','..dd.dggd..d..','.dggddggd.dgd.','.dlggdggddggd.','..dgggdfdggd..','...ddgdfggd...','dd...dffdd.dd.','dggdddfdddgld.','.dgfggfggggd..','..ddffffddd...','....dffd......','..dddddddddd..','..dpppppppdd..','...dwwwwppd...','...dwwwwppd...','...dwwppppd...','....dddddd....'],{d:ink,g:'#55b37e',l:'#a6e878',f:'#247265',p:'#d47762',w:cream},s)}
// shelves
box(266,19,88,5,'#ac615d');r(267,20,86,1,cream);
for(let x=290;x<347;x+=6){let y=rand(7)+2;box(x,y,6,20-y,[vio,'#6adaae','#ea7364',cream][rand(4)]);r(x+1,14,4,2,white)}
plant(270,2);
for(let j=0;j<17;j++){r(270+Math.round(2*Math.sin(j/3)),18+j,1,2,d);if(j%3===0)box(268+rand(5),18+j,4,4,'#47a56e')}
box(286,28,25,24,d);r(288,30,21,20,white);r(290,32,17,14,'#9686d6');
draw(292,34,['..........oo.','...c.c....oo.','..ccccc......','..cwcwc......','...ccc.......','..ccccc...cc.','..ccccc....c.','.ccccccccccc.'],{c:ink,o:cream,w:mint});
for(let i=0;i<3;i++){let x=[59,69,65][i],y=[32,35,43][i];r(x+1,y+1,8,7,'#cc776d');r(x,y,8,7,[white,'#ffec70','#98e4bd'][i]);r(x+1,y+2,5,1,sh);r(x+1,y+4,3,1,sh)}
// clock
r(57,9,20,13,d);r(60,6,14,19,d);r(59,10,16,11,white);r(61,8,12,15,white);
for(let a=0;a<12;a++)r(67+6*Math.cos(a*Math.PI/6),15+6*Math.sin(a*Math.PI/6),1,1,d);
for(let i=0;i<6;i++)for(let a of [(min+540)*Math.PI/360,min*Math.PI/30])r(67+i*Math.sin(a),15-i*Math.cos(a),1,1,ink);
// server racks
box(-4,3,50,82,blue,2);r(0,6,42,76,d);
for(let i=0;i<7;i++){let y=7+i*10;box(-3,y,44,10,'#4e4876');r(0,y+1,39,1,'#8987bf');r(0,y+4,23,4,ink);for(let j=0;j<6;j++)r(j*4,y+4,1,4,sh);for(let j=0;j<3;j++)r(26+j*5,y+5,3,2,(Math.floor(t/4)+i*j)%5?(j===2?cream:mint):'#33606c')}
r(43,67,317,15,ink);r(43,68,317,8,'#da856b');r(43,68,317,2,cream);r(43,76,317,2,'#aa5960');
plant(46,37,2);
function screen(x,y,w,h,k){
box(x+w/2-3,y+h,6,7,d);box(x+w/2-10,67,20,3,d);box(x,y,w,h,blue,2);r(x+3,y+3,w-6,h-6,'#27284e');r(x+w-6,y+h-3,2,1,mint);
for(let i=0;i<10;i++){
if(k){r(x+5,y+5+3*i,4,1,blue);let L=rand(11)+4;r(x+11,y+5+i*3,L,1,[mint,'#de95fe','#ffb67e'][i%3]);r(x+13+L,y+5+i*3,rand(10)+4,1,'#8587e7')}
else {r(x+6,y+6+i*3,7,1,blue);r(x+16+3*i,y+21-rand(11),2,12,[vio,mint][i%2])}}
if(!k){r(x+15,y+22,w-20,12,'#27284e');for(let i=0;i<4;i++)r(x+17,y+23+3*i,rand(16)+7,1,i%2?vio:mint)}
}
screen(104,26,53,39,true);screen(162,25,55,40,false);
box(222,31,24,39,blue,2);box(226,36,16,4,d);r(227,44,4,2,mint);for(let i=0;i<5;i++)r(228+i*2,53,1,11,d);
box(83,58,14,11,ink);box(81,56,12,14,cream);r(83,57,9,2,'#6e3c42');r(83,60,2,8,white);r(86,62,4,3,'#c55956');
for(let i=0;i<8;i++)r(85+Math.round(Math.sin(i+t/3)),47+i,2,1,white);
box(193,71,16,4,d);r(197,71,6,1,blue);
if(gear(0)){box(81,53,13,17,'#3baca0');box(80,52,15,4,white);r(83,56,2,12,mint);r(87,60,3,4,cream)}
if(gear(1)){box(245,64,10,5,d);box(249,45,3,20,blue);box(247,43,12,3,blue);box(254,40,9,7,'#ffb045');box(252,45,13,3,white);r(256,48,5,2,'#fff797')}
if(gear(3)){box(225,50,18,8,'#465079');r(228,53,5,2,mint);r(238,53,2,2,white)}
// admin in headphones
const pal={'#':ink,h:'#573755',H:'#85536b',s:'#f3a472',p:'#7655c9',P:'#af93ff',v:'#433a78',l:'#e1bcff',g:mint};
draw(128,27,[
'.........#########..........',
'.......##PPPPPPPPP##........',
'......#Pp#########pP#.......',
'....##p##HhHhhhHhh##p#......',
'...#hp#HHHHhhhhHhhhh#p#.....',
'...#p#hhhhhhhhhhhhhhh#p#....',
'..#p#hhhhhhhhhhhhhhhhh#p#...',
'..#p#hhh#hhhhhhhhh#hhh#p#...',
'..#p#hhhhh#hhhhhhhhhhh#p#...',
'.####hhhhhhhhhhhh##hhhh###..',
'.#pv#hhhhh#hhhhhhhhhh#vPPl#.',
'.#pv#hhh#hhhhhhhhh#hh#p##P#.',
'.#pv#hhhhh#hhh#hhhhhh#p#gP#.',
'..###h#hhh#h#hhhhhh#h#p##P#.',
'....##h##h###h#hh##ss#pPP#..',
'.....###ss#ss#s##ssss####...',
'....#PP##########sss##......',
'...#PPlPPPPPPPPPP###P#......',
'..#PppPPPPPPPPPPPPPPp##.....',
'.#PpppppppppppppppppppP#....',
'.#ppvppppppppppppppvvppP#...',
'#PpvvvppppppppppppvvvppP#...',
'#ppv################vvppP#..',
'#pv#vvvvvvvvvvvvvvvv#vppP###',
'#pv#vppppppppppppppv#vppppp#',
'#pv#vvvvvvvvvvvvvvvv#vvpppp#',
'#pv#vvvvvvvvvvvvvvvv#vvvppp#',
'#vv#vvvvvvvvvvvvvvvv#vvvvvv#'],pal,2);
if(gear(2)){r(174,49,6,6,'#54e6b9');r(176,51,2,2,ink);r(145,29,18,2,mint);r(180,52,2,8,ink);r(182,59,5,2,d)}
if(stress>55)draw(185,30,['.w.','www','wwb','.b.'],{w:white,b:'#6bdbfb'},2);
// cat and paper trays
for(let i=0;i<4;i++){box(302+i%2*2,65-i*4,31,5,white);r(306,67-i*4,25,1,pink)}
plant(332,36,2);
const lift=Math.floor(t/11)%2;
draw(252,52+lift,[
'..#....#..............','.#o#..#o#.....####....','.#oo##oo#####ooooo#...','.#oObboOooobobobooo#..','#oooooboooooboboooo#..','#w##ww##woooooo###o#..','#wwwwwwwwwoo###oboo#..','.#www#wwwww#ooobooo#..','..#################...'],{'#':ink,o:'#ff9d3b',O:cream,b:'#d86636',w:white},2);
}
