const songs=[
{title:'Тихий офис',style:'Лоу-фай',bpm:78,wave:'sine',chords:[[50,57,60,65,69],[43,55,59,64,69],[48,55,59,64,67],[45,55,60,64,67]],tune:[76,-1,74,72,-1,69,-1,-1,71,74,-1,76,79,-1,76,-1,74,-1,71,67,-1,-1,64,-1,69,72,76,-1,71,-1,69,-1]},
{title:'Пакеты в пути',style:'Чиптюн',bpm:126,wave:'square',chords:[[45,57,60,64,69],[41,53,57,60,65],[48,55,60,64,67],[43,55,59,62,67]],tune:[69,72,76,-1,79,76,72,76,77,-1,72,69,72,69,65,67,67,72,76,79,84,-1,83,79,74,71,67,71,74,76,74,71]},
{title:'После шести',style:'Эмбиент',bpm:62,wave:'triangle',chords:[[41,53,60,64,69],[40,52,59,62,67],[38,50,57,60,65],[36,48,55,59,64]],tune:[81,-1,-1,79,-1,-1,76,-1,-1,-1,71,-1,74,-1,-1,-1,72,-1,-1,69,-1,65,-1,-1,67,-1,-1,-1,64,-1,-1,-1]}
];
let audio,bus,musicTimer,pos,when,playing=false,track=0,volume=32;
function tone(f,start,dur,gain,wave,attack=.02,bend=0){
let a=audio.createOscillator(),v=audio.createGain();a.type=wave;a.frequency.value=f;
if(bend){a.frequency.setValueAtTime(f,start);a.frequency.exponentialRampToValueAtTime(bend,start+dur*.7)}
v.gain.setValueAtTime(.0001,start);v.gain.linearRampToValueAtTime(gain,start+attack);v.gain.exponentialRampToValueAtTime(.0001,start+dur);a.connect(v);v.connect(bus);a.start(start);a.stop(start+dur+.02)
}
function schedule(){
let s=songs[track],step=30/s.bpm,chip=track===1,air=track===2;
if(when<audio.currentTime)when=audio.currentTime+.02;
while(when<audio.currentTime+.3){
if(track>=3){dread(when,pos,step);pos++;when+=step;continue}let k=pos%8,bar=Math.floor(pos/8)%4,ch=s.chords[bar],t=when+(!track&&k%2?.04:0);
function note(n,d,g,w='sine',at=.015,delay=0){tone(440*2**((n-69)/12),t+delay,d*step,g,w,at)}
if(k===0||k===4&&!air)note(ch[0]-(chip?0:12),air?12:4,.36,chip?'triangle':'sine',.04);
if(!chip&&(!k||k===5&&!air))ch.slice(1).forEach((n,j)=>note(n,air?15:5,.093,'sine',air?.5:.045,j*.027));
if(chip)note(ch[1+k%4],1.3,.082,'triangle');
let melody=s.tune[pos%32];if(melody>0&&pos%128<96){
if(pos%64>=32&&k===0)melody+=12;
note(melody,air?8:chip?1.55:3,chip?.044:.13,s.wave,air?.19:.014);note(melody,3,.038,'sine',.04,step*1.5)}
if(!air){if(k===0||k===4||chip&&k===6)tone(134,t,.21,.33,'sine',.003,42);
if(k%2===1)tone(6200,t,.038,.019,'triangle',.003,4200);
if(k===2||k===6)for(let f of [190,344,831,1275,2360])tone(f,t,.115,.038,'triangle',.004,f*.73)}
pos++;when+=step
}}
function toggleMusic(){
if(playing){clearInterval(musicTimer);bus.gain.setTargetAtTime(0,audio.currentTime,.018);playing=false}
else{try{audio??=new AudioContext();audio.resume();bus=audio.createGain();bus.gain.value=volume/100;bus.connect(audio.destination);pos=0;when=audio.currentTime+.06;schedule();musicTimer=setInterval(schedule,90);playing=true}catch{tell('Браузер не смог включить звук')}}
musicLabel()
}
function chooseSong(i){if(playing)toggleMusic();track=i;toggleMusic()}
function loud(n){volume=+n;if(playing)bus.gain.setTargetAtTime(volume/100,audio.currentTime,.015);$('#vol').textContent=n+'%'}
songs.push({title:'Час пик',style:'Тёмный синт',bpm:94},{title:'Красная зона',style:'Тревога',bpm:136});
let autoAudio=true,started=false;
function stressTrack(v){return v>=95?4:v>=75?3:v>=45?1:v>=20?0:2}
function syncAudio(){
if(!started||!autoAudio)return;
let n=defense.danger()?4:stressTrack(state.stress);if(n!==track||!playing)chooseSong(n)
}
function prime(){
if(started)return;started=true;syncAudio()
}
document.addEventListener('click',prime,{capture:true});
document.addEventListener('keydown',prime,{capture:true});
function dread(t,b,step){
const critical=track===4,base=[55,55,58.27,51.91][Math.floor(b/16)%4];
if(b%8===0){
tone(base,t,step*14,.32,'triangle',.38,base*.972);
tone(2.01*base,t,step*13,.16,'sine',.42,base*1.94);
tone(1.48*base,t,step*14,.14,'sine',.33,base*1.5)
}
if(!(b%4)){
tone(108,t,.31,.4,'sine',.008,38);
tone(94,t+.18,.245,.31,'sine',.012,42);
tone(base/2,t,.68,.18,'triangle',.015)
}
if(!(b%2)||critical)tone(base*(b%8===7?2.12:2),t,step*.94,.098,'triangle',.009);
if(b%8===4||critical&&b%4===2)tone(critical?790:438,t,step*3,.052,'sine',.055,critical?723:411);
if(b%16===0){tone(critical?354:277,t,step*15,.051,'triangle',.95,critical?443:294);tone(critical?359:283,t,step*14,.029,'triangle',.94,critical?453:290)}
if(critical&&b%2)tone(1950,t,.054,.02,'triangle',.005,590)
}
function musicPanel(){
modal('Музыка',btn('autoplay',ic('heart',16)+'По уровню стресса'+(autoAudio?' · включено':''),'action'+(autoAudio?' selected':''))+'<p class="sub">При критическом прорыве включается «Красная зона». Выбери трек для ручного режима.</p>'+songs.map((s,i)=>btn('song:'+i,ic(playing&&i===track?'pause':'play',16)+s.title+'<small>'+s.style+'</small>','action'+(playing&&i===track?' selected':''))).join('')+'<label>Громкость <input id="volume" type="range" min="0" max="100" value="'+volume+'"><span id="vol">'+volume+'%</span></label>'+btn('hush',playing?'Выключить музыку':'Включить музыку','action'))
}
function audioActions(a,arg){
if(!['song','hush','autoplay'].includes(a))return;
if(a==='song'){autoAudio=false;if(+arg===track&&playing)toggleMusic();else chooseSong(+arg)}
if(a==='hush'){autoAudio=false;toggleMusic()}
if(a==='autoplay'){autoAudio=true;syncAudio()}
musicPanel()
}

