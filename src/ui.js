const paths={
sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1 M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
pause:'M8 5v14m8-14v14',play:'M6 4v16l13-8Z',music:'M9 17V5l12-3v12M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 14a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2M12 17h.01',
settings:'M4 7h3m4 0h9M4 17h9m4 0h3M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
coffee:'M3 9h15v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5ZM18 10h1a3 3 0 0 1 0 6h-1M6 3v2m5-2v2m5-2v2',
tickets:'M3 5h18v5a2 2 0 1 0 0 4v5H3v-5a2 2 0 1 0 0-4ZM15 5v2m0 4v2m0 4v2',
users:'M15 20v-1a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v1M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 4a3.5 3.5 0 0 1 0 7m2 3q4 1 4 6',
network:'M8 3h8v6H8zM2 15h7v6H2zM15 15h7v6h-7zM12 9v3m-7 3v-3h14v3',
log:'M5 3h14v18H5zM9 8h6m-6 4h6m-6 4h4',
check:'M4 12l5 5L20 6',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
chat:'M4 4h16v13H9l-5 4Z M8 9h8m-8 4h4',glass:'M16 10a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0m-2 5 7 7',
tool:'M13 11a6 6 0 0 1 7-8l-4 4 2 2 4-4a6 6 0 0 1-8 7l-8 9a2 2 0 0 1-3-3l9-8',
bulb:'M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4Zm1 4h4',
close:'M5 5l14 14m0-14L5 19',arrow:'M9 5l7 7-7 7',
heart:'M12 21 3 12A5.5 5.5 0 0 1 12 5a5.5 5.5 0 0 1 9 7Z',
server:'M3 4h18v6H3zM3 14h18v6H3zM7 7h1m-1 10h1',
back:'M19 12H5m7-7-7 7 7 7'};
function ic(x,z=19){return '<svg class="icon '+x+'" width="'+z+'" height="'+z+'" viewBox="0 0 24 24" fill="'+(['play','heart'].includes(x)?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(x==='pause'?4:2)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[x]+'"/></svg>'}
const btn=(a,t,cl='',title='')=>'<button class="'+cl+'" data-do="'+a+'" '+(title?'title="'+title+'" aria-label="'+title+'"':'')+'>'+t+'</button>';
const ava=i=>'<span class="ava av'+i%5+'">'+face(i)+'</span>';
const mins=n=>'<small>'+ic('clock',14)+n+' мин</small>';
const labels={tickets:'Заявки',users:'Сотрудники',network:'Сеть',log:'Журнал'};
const badge=q=>'<span class="badge p'+cases[q.id].prio+'">'+['Низкий','Средний','Срочно'][cases[q.id].prio]+'</span>';
const printer=()=>state.queue.map(q=>{
let p=people[q.who],a=cases[q.id];
return btn('sel:'+q.n,ava(q.who)+'<span class="subject"><strong>'+a.title+'</strong><span>'+p.name+'</span></span><span class="end">'+badge(q)+'<small>'+(q.reminder?'! ':'')+(q.day===state.day?q.time:'День '+q.day)+'</small></span>','ticket'+(state.sel===q.n?' active':''))
}).join('');
let mode='main',filter='',after='',freezeArt=false;
function details(){
const q=open();if(!q)return '<div class="blank">'+ic('check',48)+'<h2>Очередь пуста</h2><p>Кот разрешает перемотать время.</p>'+btn('skip',state.next<=500?'К следующей заявке':'Завершить день','primary')+'</div>';
const a=cases[q.id],p=people[q.who],slow=state.stress>=75;
let s='<div class="detailTitle"><h2><span>№'+String(q.n).padStart(3,'0')+'</span> '+a.title+'</h2>'+btn('hint',ic('bulb',17)+'Подсказка','hint')+'</div>'+
'<div class="quote"><div class="person">'+ava(q.who)+'<div><b>'+p.name+'</b><small>'+p.role+' · '+p.dept+'</small></div></div><p>'+a.msg+'</p></div>';
if(q.reminder)s+='<div class="report warn">'+q.reminder+'</div>';
if(q.asked)s+='<div class="report">'+ic('chat',17)+'<span>'+a.reply+'</span></div>';
if(q.checked)s+='<div class="report note">'+ic('glass',17)+'<span>'+a.obs+'</span></div>';
if(slow)s+='<div id="slow" class="report warn">Высокий стресс · +5 мин на решение</div>';
if(mode==='fix'){
s+='<div class="caption">'+btn('back',ic('back',16)+'Назад','plain')+'<b>Выбери решение</b></div>';
choices(q).forEach(([f],i)=>{s+=q.wrong.includes(i)?'<div class="failed">'+ic('close',17)+f+' · не помогло</div>':btn('fix:'+i,ic('tool',17)+f+mins(slow?15:10),'action')});
}else{
s+='<div class="caption"><b>Твои действия</b></div>';
if(!q.asked)s+=btn('ask',ic('chat')+'Уточнить у сотрудника'+mins(3),'action');
if(!q.checked)s+=btn('test',ic('glass')+a.test+mins(5),'action');
s+=btn('choose',ic('tool')+'Выбрать решение'+ic('arrow',17),'action primary')
}
return s
}
function render(){
$('nav').innerHTML=Object.entries(labels).map(([k,v])=>btn('tab:'+k,ic(k)+v+(k==='tickets'?'<em>'+state.queue.length+'</em>':''),tab===k?'chosen':'')).join('');
let h='';const savedScroll=$('.list')?.scrollTop||0;
if(tab==='tickets'){
h='<div class="desk"><div class="list"><div class="listCap"><h2>Входящие</h2><span>'+state.queue.length+' '+plural(state.queue.length,'заявка','заявки','заявок')+'</span></div>'+(printer()||'<p class="muted">Новых заявок нет</p>')+'</div><article class="frame">'+details()+'</article></div>';
}
if(tab==='users'){
h='<section class="frame sheet"><div class="listCap"><h2>Сотрудники · 30</h2><select aria-label="Отдел" id="filter">'+['Все отделы',...new Set(people.map(p=>p.dept))].map(x=>'<option '+(x===filter?'selected':'')+'>'+x+'</option>').join('')+'</select></div><div class="grid">'+people.map((p,i)=>{
if(filter&&filter!=='Все отделы'&&p.dept!==filter)return '';
const q=state.queue.find(x=>x.who===i);
return '<div class="card"><div class="person">'+ava(i)+'<div><b>'+p.name+'</b><small>'+p.role+' · '+p.dept+'</small></div></div><div class="sub">'+p.trait+' · ИТ '+p.level+'/5</div>'+(q?btn('sel:'+q.n,'№'+q.n+' · '+cases[q.id].title,'link'):'')+'</div>'
}).join('')+'</div></section>'
}
if(tab==='network'){
h='<section class="frame sheet"><h2>Сеть компании</h2><p class="muted">Состояние сервисов по открытым заявкам. Проведи проверку в заявке, чтобы увидеть результат здесь.</p><div class="grid">'+nodes.map(([code,name,desc],i)=>{
const qs=state.queue.filter(q=>cases[q.id].sys===i),known=qs.find(q=>q.checked);
return '<div class="card"><div class="person">'+ic('server')+'<b>'+code+'</b><span class="led '+(qs.length?(known?'red':'amber'):'')+'"></span></div><h3>'+name+'</h3><div class="sub">'+desc+'</div>'+(known?'<p>'+cases[known.id].obs+'</p>':'')+qs.map(q=>btn('sel:'+q.n,'№'+q.n+' · '+cases[q.id].title,'link')).join('')+'</div>'}).join('')+'</div></section>'
}
if(tab==='log')h='<section class="frame sheet"><div class="listCap"><h2>Журнал смены</h2>'+btn('awards','★ Достижения · '+state.awards.length+'/'+prizes.length,'hint')+'</div>'+state.history.map(e=>'<div class="entry '+e.type+'"><small>День '+e.day+' · '+e.time+'</small><div><b>'+e.title+'</b><p>'+e.body+'</p></div></div>').join('')+'</section>';
$('#workspace').innerHTML=h;if($('.list'))$('.list').scrollTop=savedScroll;
}
function musicLabel(){$('#music').innerHTML=ic('music')+'<span>'+(playing?songs[track].title:'Музыка')+'</span>'+(playing?'<i>♫</i>':'')}
function hud(){
let s=state,v=Math.floor(s.stress),p=pressure(),n=s.queue.length;
$('#time').textContent=clock(s.min);
$('#cal').innerHTML=ic('sun',21)+'День '+s.day+' · '+days[(s.day-1)%5];
$('#speeds').innerHTML=[0,1,2,4].map((x,i)=>btn('speed:'+x,x<2?ic(x?'play':'pause',16):'×'+x,x===speed?'on':'',['Пауза (пробел)','Играть (пробел)','Вдвое быстрее','Вчетверо быстрее'][i])).join('');
$('#percent').textContent=v+'%';
$('#mood').innerHTML=ic('heart',21);
$('#meter').style.setProperty('--color',v<45?'#5ad6ae':v<75?'#ffbf57':'#ff776c');
$('#meter').style.setProperty('--level',v+'%');
$('#trend').textContent=(v<25?'Всё спокойно':v<50?'Рабочий ритм':v<75?'Пора передохнуть':'Руки дрожат')+' · '+(p>0?'+'+(Math.round(p*100)/10).toFixed(1).replace('.',',')+'% за 10 мин':p<0?'стресс снижается':'стресс стабилен');
let wait=s.cool-s.min;
$('#coffee').disabled=wait>0||s.stress<1||s.min>=540;
$('#coffee').innerHTML=ic('coffee',18)+(wait>0?'Перерыв через '+wait+' мин':'Выпить кофе')+(wait>0?'':mins(Math.min(10,540-s.min)));
$('#coffee').title='Снижает стресс на 16 пунктов за 10 минут. Пока ты отдыхаешь, очередь живёт своей жизнью.';
$('#score').innerHTML=ic('check',17)+'Решено за день <b>'+s.solved+'</b>';
}
const dlg=$('#modal');
function modal(title,html,lock=false){
dlg.innerHTML='<div class="detailTitle"><h2>'+title+'</h2>'+(lock?'':btn('close',ic('close'),'square','Закрыть'))+'</div>'+html;
dlg.dataset.locked=lock?'1':'0';if(!dlg.open)dlg.showModal()
}
function outcome(title,body,extra,ok){
mode='main';render();
modal(title,'<div class="result '+(ok?'win':'oops')+'">'+body+'</div><p>'+extra.replaceAll(' ★','<br>★')+'</p>'+btn('close',state.min===540?'Итоги дня':ok?'К очереди':'Попробовать ещё','action primary'))
}
function summary(){
speed=0;hud();const s=state;
modal('Итоги дня '+s.day,'<div class="result win">'+(s.queue.length===0?'В 18:00 все ушли домой. Даже проблемы.':s.queue.length<=3?'Вечер прошёл тихо. Из-под двери иногда просовывают заявки.':'Заявки решили переночевать в офисе. Завтра встретят тебя у входа.')+'</div><p>Решено за смену — '+s.solved+'<br>Неудачных решений — '+s.miss+'<br>Перерывов — '+s.rests+'<br>Стресс к вечеру — '+Math.round(s.stress)+'%</p><p>На завтра перейдёт '+s.queue.length+' '+plural(s.queue.length,'заявка','заявки','заявок')+'. За ночь стресс снизится на 35 пунктов.</p>'+btn('next','Начать следующий день','action primary'),true)
}
function musicPanel(){
modal('Музыка',songs.map((s,i)=>btn('song:'+i,ic(playing&&i===track?'pause':'play',16)+s.title+'<small>'+s.style+'</small>','action'+(playing&&i===track?' selected':''))).join('')+'<label>Громкость <input id="volume" type="range" min="0" max="100" value="'+volume+'"><span id="vol">'+volume+'%</span></label>')
}
function help(){
modal('Как играть','<p>Ты единственный админ в компании из 30 человек. Смена идёт с 09:00 до 18:00. Постарайся разобрать очередь до вечера.</p><h3>Время</h3><p>Нажми ▶ или пробел. На обычной скорости минута идёт две секунды. На паузе время тратят только твои действия. При открытом диалоге часы стоят.</p><h3>Заявки</h3><p>Уточни детали, проверь сервис и выбери решение. Иногда у разных проблем общая причина. Ошибки могут вызвать новые сбои. Подсказка всегда бесплатна.</p><h3>Стресс</h3><p>С третьей заявки стресс растёт. Напоминания от заждавшихся коллег ускоряют рост. При 75% ремонт займёт 15 минут вместо 10. Успех снимает 8 пунктов за заявку, ошибка добавляет 7. Кофе снимает 16 за 10 минут, очередь в это время растёт как обычно.</p>'+btn('close','Понятно','action primary'))
}
function settings(){modal('Настройки','<p>'+(canSave?'Игра автоматически сохраняется в этом браузере. При переносе файла сохранение может остаться на старом месте.':'Браузер запретил автосохранение. Игра доступна до закрытия страницы.')+'</p><p>Все данные вымышлены. Игра работает без подключения к сети.</p>'+btn('art',freezeArt?'Включить анимацию':'Выключить анимацию','action')+btn('reset','Начать заново','action'))}
function closeDialog(){dlg.close();if(state.min>=540)summary()}
dlg.oncancel=e=>{e.preventDefault();if(dlg.dataset.locked!=='1')closeDialog()};
dlg.onclick=e=>{if(e.target===dlg&&dlg.dataset.locked!=='1'){let R=dlg.getBoundingClientRect();if(e.clientX<R.left||e.clientX>R.right||e.clientY<R.top||e.clientY>R.bottom)closeDialog()}};
document.onchange=e=>{if(e.target.id==='filter'){filter=e.target.value;render()}};
document.oninput=e=>{if(e.target.id==='volume')loud(e.target.value)};
document.onkeydown=e=>{if(e.code==='Space'&&!e.repeat&&!dlg.open&&!['INPUT','SELECT'].includes(e.target.tagName)&&!(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))){e.preventDefault();changeSpeed(speed?0:1)}};
document.onclick=e=>{
let b=e.target.closest('[data-do]');if(!b||b.disabled)return;
let [a,arg]=b.dataset.do.split(':'),n=+arg;
if(a==='close')closeDialog();
if(a==='skip'&&!state.queue.length){speed=0;advance((state.next<=500?state.next:540)-state.min);update();if(state.min===540)summary()}
if(a==='awards')modal('Достижения',prizes.map(([t,d],i)=>'<div class="card prize '+(state.awards.includes(i)?'win':'')+'"><b>'+(state.awards.includes(i)?'★ ':'☆ ')+t+'</b><div class="sub">'+d+'</div></div>').join(''));
if(a==='speed')changeSpeed(n);
if(a==='tab'||a==='sel'){
tab=a==='sel'?'tickets':arg;mode='main';
if(a==='sel'){state.sel=n;save()}render();
if(a==='sel'&&innerWidth>=760)$('.ticket.active')?.scrollIntoView({block:'nearest'});if(a==='sel'&&innerWidth<760)$('article').scrollIntoView({block:'start'})
}
if(a==='choose'||a==='back'){mode=a==='choose'?'fix':'main';render()}
if(['ask','test','fix'].includes(a))act(a,n);
if(a==='hint')modal('Подсказка','<p>'+cases[open().id].hint+'</p>'+btn('close','Вернуться к заявке','action primary'));
if(a==='help')help();if(a==='settings')settings();
if(a==='art'){freezeArt=!freezeArt;settings()}
if(a==='rest')rest();
if(a==='music')musicPanel();
if(a==='song'){if(n===track&&playing)toggleMusic();else chooseSong(n);musicPanel()}
if(a==='next'){dlg.close();mode='main';nextDay()}
if(a==='reset')modal('Начать заново?','<p>Текущая смена и весь прогресс будут потеряны.</p>'+btn('close','Продолжить игру','action primary')+btn('fresh','Сбросить прогресс','action'));
if(a==='fresh'){dlg.close();speed=0;mode='main';fresh();update()}
};
for(let x of ['help','settings'])$('[data-do='+x+']').innerHTML=ic(x,21);
try{state=JSON.parse(localStorage.getItem(key))}catch{}
if(!state||!Array.isArray(state.queue))fresh();state.awards??=[];
musicLabel();update();if(state.min===540)summary();
let anim=0;paint(0,state.min,state.stress);
setInterval(()=>{if(!document.hidden&&!freezeArt)paint(++anim,state.min,state.stress)},125);
setInterval(tick,250);
