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
let k=pos%8,bar=Math.floor(pos/8)%4,ch=s.chords[bar],t=when+(!track&&k%2?.04:0);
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
