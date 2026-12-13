const paths={shield:'M12 2 3 6v6q0 6 9 10 9-4 9-10V6ZM8 12l3 3 5-6',career:'M8 3h8v4a4 4 0 0 1-8 0V3zM8 5H4v2q0 4 5 4M16 5h4v2q0 4-5 4M12 12v6M7 21h10l-2-3H9z',terminal:'M3 4h18v16H3zM7 9l3 3-3 3m6 0h4',diag:'M2 12h5l3-9 4 18 3-9h5',
pc:'M2 4h20v13H2zM12 17v4m-5 0h10',
jump:'M5 5v14l10-7zM19 5v14',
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
paths.room=paths.server;
paths.security=paths.shield;
paths.mailbox=paths.group='M2 5h20v14H2z M2 5l10 8L22 5';
const labels={tickets:'Заявки',users:'Сотрудники',network:'Карта сети',room:'Серверная',diag:'Диагностика',terminal:'Терминал',log:'Журнал',career:'Карьера',security:'Безопасность',group:'Группа'};
function inboxTime(q){
  const left=deadline(q)-q.age;
  return '<small data-due="'+q.n+'" class="'+(left<=10?'tight':'')+'">'+ic('clock',13)+(left<0?'−':'')+Math.abs(left)+' мин</small>'
}
function inboxRow(q){
  const p=people[q.who],major=noc.major(q)||q.id==='rack';
  const blocked=!major&&(noc.unavailable(q)||dc.unavailable(q)||mailBlocked(q.id,tenant(q)));
  const owner=ownerOf(q),mine=state.job?.n===q.n||state.job?.noc===q.n||owner===-1;
  const assigned=major||mine?'Твоя':owner!=null?firstName(owner):'Свободна';
  const status=blocked?'Блокировка':assigned;
  const company=countSites()>1?labelSite(tenant(q)):'';
  const priority=cases[q.id].prio;
  const tags=company+(q.training?'<span class="practice">Учения</span>':'');
  const flag=major?'escalated':blocked?'blocked':'';
  return btn('sel:'+q.n,ava(q.who)+
    '<span class="subject"><strong>'+ticketTitle(q)+'</strong><span class="sender">'+tags+'<b dir="auto">'+p.name+'</b></span></span>'+
    '<span class="end"><span class="ticketStatus">'+(blocked?ic('pause',12):mine||major||owner!=null?ic('users',13):'')+status+'</span>'+
    '<span class="ticketTiming"><span class="badge p'+priority+'">'+['Низкий','Средний','Срочно'][priority]+'</span>'+inboxTime(q)+'</span></span>',
    'ticket '+flag+(state.sel===q.n?' active':''))
}
const printer=()=>state.queue.filter(q=>state.filterSite<0||tenant(q)===state.filterSite).map(inboxRow).join('');
function nextLabel(){
  const [at,event]=nextEvent();
  return event+' · '+clock(at)
}
function showHint(q){
  const net=noc.unavailable(q),rack=dc.unavailable(q),mail=mailBlocked(q.id);
  const hint=net?cases[noc.major(q)?q.id:'uplink'].hint:rack?cases.rack.hint:mail?mailWait:cases[q.id].hint;
  const clue=net?'Какие узлы затронуты? Сравни симптомы и время появления ошибок.':
    rack?'Какие сервисы пропали одновременно? Что их объединяет?':
    mail?'На каком этапе прерывается отправка? Проверь доступность сервиса.':
    q.id==='restorefile'?'Какая версия нужна сотруднику? Вспомни, что нельзя потерять.':
    labs[q.id]?'Что изменилось перед сбоем? Поищи первое необычное событие в журналах.':
    manualIds.includes(q.id)?'Сравни рабочее место с соседним. Какие подключения отличаются?':
    'Это случилось только у одного сотрудника? Уточни детали и сравни их с результатами проверки.';
  modal('Подсказка','<p>'+clue+'</p><details class="hintPlan"><summary>Подробнее</summary><p>'+hint+'</p></details>'+btn('close','Вернуться к заявке','action primary'))
}
function logEntry(e){
  const routine=e.type==='info'&&(e.title.includes(' в работе')||e.title.includes(' на смене')||e.title==='Начата работа');
  const icon=e.type==='bad'?'warn':e.type==='new'?'tickets':e.type==='ok'?'check':routine?'clock':'log';
  return '<div class="entry '+e.type+(routine?' routine':'')+'"><small>День '+e.day+' · '+e.time+'</small>'+
    '<span class="logIcon">'+ic(icon,15)+'</span><div><b>'+e.title+'</b>'+(e.body?'<p>'+e.body+'</p>':'')+'</div></div>'
}
paths.warn='M12 3 2 21H22ZM12 10v4m0 3h.01';
let mode='main',filter='',after='',freezeArt=false;
function details(){
const q=open();if(!q&&state.job)return '<div class="blank"><h2>Работа ещё идёт</h2>'+btn('skip',nextLabel(),'action primary')+'</div>';if(!q)return '<div class="blank">'+ic('check',48)+'<h2>Очередь пуста</h2><p>Кот разрешает перемотать время.</p>'+btn('skip',nextLabel(),'primary')+'</div>';
const a=cases[q.id],p=people[q.who],slow=state.stress>=75;
let s='<div class="detailTitle"><h2><span>№'+String(q.n).padStart(3,'0')+'</span> '+ ticketTitle(q)+'</h2>'+btn('hint',ic('bulb',17)+'Подсказка','hint')+'</div>'+
'<div class="quote"><div class="person">'+ava(q.who)+'<div><b dir="auto">'+p.name+'</b><small>'+p.role+' · '+p.dept+'</small></div></div>'+complaint(q)+'</div>';
s+='<div class="requestInfo">'+deadlineText(q)+(q.training?'<span class="practice">Учения</span>':'')+(countSites()>1?labelSite(tenant(q)):'')+(jobMinutes(0,q)?'<small class="remote">Подключение к филиалу +'+jobMinutes(0,q)+' мин</small>':'')+'</div>';if(q.id==='restorefile')s+='<div class="report note">FS-01 · Смета.xlsx · восстановить отдельно, сохранить текущий файл</div>';if(q.wave)s+='<div class="report warn">'+ic('shield')+'Прорыв · волна '+q.wave+'</div>';if(state.away.includes(q.who))s+='<div class="report">Сотрудник дома до завтра</div>';if(q.reminder)s+='<div class="report warn">'+q.reminder+'</div>';
if(noc.unavailable(q))return s+noc.detail(q);
if(dc.unavailable(q)){const k=q.id==='rack'?q.node:labs[q.id]?+labTarget(q).slice(1):a.sys;return s+'<div class="report note">'+nodes[k][0]+' · хост недоступен. Проверь питание и охлаждение.</div>'+btn('dc:loc-'+k,ic('server')+'В серверную · '+dc.location('s'+k),'action primary')}
if(mailBlocked(q.id))return s+'<div class="report note">Клиент не может подключиться к MAIL. Статус доставки пока неизвестен.</div>'+btn('node:s6','Проверить MAIL','action primary');
if(q.asked)s+='<div class="report">'+ic('chat',17)+'<span dir="auto">'+replyOf(q)+'</span></div>';
if(q.checked)s+='<div class="report note">'+ic('glass',17)+'<span>'+a.obs+'</span></div>';
s+='<div class="fromticket">'+btn('node:p'+q.who,ic('pc',16)+pc(q.who)+' · Рабочее место','link')+
btn('frompc:'+q.who,ic('diag',16)+'Диагностика','link')+'</div>';
s+=dispatchBar(q);if(state.job)return s+'<div class="report note">'+ic('clock',16)+'Идёт работа. Можно осматривать сеть или перейти к следующему событию.</div>'+btn('skip',ic('jump',16)+nextLabel(),'action primary');
if(slow)s+='<div id="slow" class="report warn">Высокий стресс · +5 мин на решение</div>';
if(mode==='fix'){
s+='<div class="caption">'+btn('back',ic('back',16)+'Назад','plain')+'<b>Выбери решение</b></div>';
choices(q).forEach(([f],i)=>{s+=q.wrong.includes(i)?'<div class="failed">'+ic('close',17)+f+' · не помогло</div>':btn('fix:'+i,ic('tool',17)+f+mins(jobMinutes(duration('choice'),q)),'action')});
}else{
s+='<div class="caption"><b>Твои действия</b></div>';
s+='<div class="triage">';
if(!q.asked&&!state.away.includes(q.who))s+=btn('ask',ic('chat')+'Уточнить у сотрудника'+mins(askTime()),'action');
if(!q.checked&&!labs[q.id])s+=btn('test',ic('glass')+a.test+mins(testTime()),'action');
s+='</div>';
if(manualIds.includes(q.id)||labs[q.id])s+=btn('tab:network',ic('network')+'Открыть карту сети'+ic('arrow',17),'action primary');
else s+=btn('choose',ic('tool')+'Выбрать решение'+ic('arrow',17),'action primary')
}
return s
}
// Rebuilding the workspace should not reset the player's reading position.
const nodeMenus=new Map();
let displayedSite=-1,displayedTab='',displayedNode='',displayedState,displayedResult,displayedFilter;
function rememberUI(){
  if(displayedState!==state){nodeMenus.clear();displayedTab=''}
  const el=document.activeElement,wasShell=el?.id==='cmdline';
  const menu=$('details.operations');
  if(menu&&displayedState===state)nodeMenus.set(displayedNode,menu.open);
  const scroll=[];
  for(const key of ['nav','.list','.opScroll','.cityScroll','#resultset','#samples','.picker']){
    const box=$(key);
    if(!box||key!=='nav'&&(tab!==displayedTab||displayedSite!==site()&&tab!=='tickets'))continue;
    if(key==='.list'&&displayedFilter!==state.filterSite)continue;
    if(key==='#resultset'&&displayedResult!==results[0])continue;
    scroll.push([key,box.scrollLeft,box.scrollTop])
  }
  let target='';
  if(el&&tab===displayedTab&&displayedSite===site()&&$('#workspace').contains(el)){
    if(el.id)target='#'+CSS.escape(el.id);
    else if(el.dataset.do)target='[data-do="'+CSS.escape(el.dataset.do)+'"]';
    else if(el.matches('details.operations > summary'))target='details.operations > summary'
  }else if(el&&$('nav').contains(el)&&el.dataset.do)target='nav [data-do="'+CSS.escape(el.dataset.do)+'"]';
  return {scroll,target,caret:wasShell?[el.selectionStart,el.selectionEnd]:null}
}
function restoreUI(view){
  const node=site()+':'+focus,menu=$('details.operations');
  if(menu&&nodeMenus.has(node))menu.open=nodeMenus.get(node);
  for(const [key,x,y] of view.scroll){const box=$(key);if(box){box.scrollLeft=x;box.scrollTop=y}}
  if(tab!==displayedTab){
    const button=$('nav .chosen'),nav=$('nav');
    if(button&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft+=button.getBoundingClientRect().left-nav.getBoundingClientRect().left-(nav.clientWidth-button.offsetWidth)/2
  }
  const picker=$('.picker'),chosen=$('.picker .primary');
  if(picker&&chosen&&(displayedSite!==site()||displayedFilter!==state.filterSite||tab!==displayedTab)){
    const chip=chosen.getBoundingClientRect(),box=picker.getBoundingClientRect();
    if(chip.right>box.right||chip.left<box.left)picker.scrollLeft+=chip.left-box.left-(box.width-chip.width)/2
  }
  const el=view.target&&$(view.target);
  if(el){el.focus({preventScroll:true});if(view.caret)el.setSelectionRange(...view.caret)}
  displayedState=state;displayedTab=tab;displayedFilter=state.filterSite;displayedSite=site();displayedNode=node;displayedResult=results[0]
}
function render(){
selectQueue();const view=rememberUI();document.body.classList.toggle('prep',!!state.prep);
document.body.classList.toggle('onmap',['room','network','diag','terminal','security','group'].includes(tab));
$('nav').innerHTML=localHTML(Object.entries(labels).map(([k,v])=>btn('tab:'+k,ic(k)+v+(k==='group'&&state.letters?.[countSites()]?'<em class="newMail">✉</em>':k==='tickets'?'<em>'+state.queue.length+'</em>':k==='network'&&noc.warn()?'<em class="tdPing">!</em>':k==='room'&&dc.warn()?'<em class="tdPing">!</em>':k==='security'&&defense.active()?'<em class="tdPing">!</em>':k==='career'?'<em>Ур. '+state.career.level+(state.career.points?' ↑':'')+'</em>':''),tab===k?'chosen':'')).join(''));
let h='';
if(tab==='tickets'){
h='<div class="desk"><div class="list"><div class="listCap"><h2>'+(countSites()>1&&state.filterSite===-1?'Общий ящик':'Входящие')+'</h2>'+btn('catalog','＋ Учебная заявка','catalog')+'</div>'+(printer()||'<p class="muted">Новых заявок нет</p>')+'</div><article class="frame">'+details()+'</article></div>';
}
if(tab==='users'){
h='<section class="frame sheet"><div class="listCap"><h2>Сотрудники · '+firm().size+'</h2><select aria-label="Отдел" id="filter">'+['Все отделы',...siteDepts[site()]].map(x=>'<option value="'+x+'" '+(x===filter?'selected':'')+'>'+x+'</option>').join('')+'</select></div><div class="grid">'+people.map((p,i)=>{
if(companyOf(i)!==site())return '';
if(filter&&filter!=='Все отделы'&&p.dept!==filter)return '';
const q=state.queue.find(x=>x.who===i);
return '<div class="card"><div class="person">'+ava(i)+'<div><b>'+p.name+'</b><small>'+p.role+' · '+p.dept+'</small></div></div><div class="sub">'+(state.away.includes(i)?'Ушёл домой':p.trait)+' · ИТ '+p.level+'/5</div>'+btn('node:p'+i,ic('pc',15)+pc(i),'link')+(q?btn('sel:'+q.n,'№'+q.n+' · '+ticketTitle(q),'link'):'')+'</div>'
}).join('')+'</div></section>'
}
if(tab==='group')h=groupView();if(tab==='security')h=defense.view();if(tab==='career')h=careerView();if(tab==='terminal')h=consoleView();if(tab==='room')h=dc.view();if(tab==='network')h=noc.view();if(tab==='diag')h=diagView();
if(tab==='log')h='<section class="frame sheet shiftLog"><div class="listCap"><h2>Журнал смены</h2>'+btn('awards','★ Достижения · '+state.awards.length+'/'+prizes.length,'hint')+'</div>'+state.history.map(logEntry).join('')+'</section>';
$('#workspace').innerHTML=localHTML(picker()+h);
if(tab==='group')drawCards();
if(tab==='security')defense.animation();
if(tab==='terminal')mountShell();
restoreUI(view);motion.refresh()
}
function musicLabel(){$('#music').innerHTML=localHTML(ic('music')+'<span>'+(playing?songs[track].title:'Музыка')+'</span>'+(playing?'<i>♫</i>':''))}
function hud(){
for(const el of document.querySelectorAll('[data-due]')){const q=ticketByNo(+el.dataset.due);if(q)el.outerHTML=localHTML(inboxTime(q))}
if($('#unitTime')&&state.job)$('#unitTime').textContent=localText((state.job.action==='start'?'Запуск':'Перезапуск')+' · ещё '+state.job.left+' мин');
const timer=$('.timeLeft');if(timer&&open())timer.outerHTML=localHTML(deadlineText(open()));
let s=state,v=Math.floor(s.stress),p=pressure(),n=s.queue.length;
$('#time').textContent=localText(clock(s.min));
const toggle=$('[data-do="td:play"]');if(toggle)toggle.innerHTML=localHTML(ic(speed?'pause':'play',16)+(speed?'Пауза':'Продолжить'));
const [at,event]=nextEvent(),j=s.job;
const skip=$('article [data-do="skip"]');if(skip)skip.innerHTML=localHTML((j?ic('jump',16):'')+event+' · '+clock(at));
$('#meter').dataset.risk=v<45?'cool':v<75?'warm':'hot';
$('#jump').innerHTML=localHTML(ic('jump',16)+'<span>Дальше</span> '+clock(at));
$('#jump').title=localText(event+' · '+clock(at)+' (N)');
$('#jump').setAttribute('aria-label',localText('Перейти к событию · '+event+' '+clock(at)));
const finish=j?s.min+j.left:0;
$('#task').innerHTML=localHTML(j?'<section class="workbar"><div><b>'+ic('tool',17)+(j.n?'№'+j.n+' · ':'')+j.label+'</b><small>Осталось '+j.left+' мин · Финиш '+(finish>540?'завтра в '+clock(finish-540):'в '+clock(finish))+'</small><progress value="'+(j.len-j.left)+'" max="'+j.len+'"></progress></div>'+btn('skip',ic('jump',16)+event+' · '+clock(at),'primary')+'</section>':'');

$('#cal').innerHTML=localHTML('<span class="today">'+ic('sun',21)+calendar().weekday+' · '+calendar().date.slice(0,5)+'</span><span class="dayNo">Смена '+s.day+'</span><span class="mapStress" title="Стресс админа">'+ic('heart',15)+v+'%</span>');
$('#cal').title=localText(calendar().full+' · '+calendar().date+' · день '+calendar().number);
$('#speeds').innerHTML=localHTML([0,1,2,4].map((x,i)=>btn('speed:'+x,x<2?ic(x?'play':'pause',16):'×'+x,x===speed?'on':'',['Пауза (пробел)','Играть (пробел)','Вдвое быстрее','Вчетверо быстрее'][i])).join(''));

$('#percent').textContent=localText(v+'%');
$('#mood').innerHTML=localHTML(ic('heart',21));
$('#meter').style.setProperty('--color',v<45?'#5ad6ae':v<75?'#ffbf57':'#ff776c');
$('#meter').style.setProperty('--level',v+'%');
$('#trend').textContent=localText((v<25?'Всё спокойно':v<50?'Рабочий ритм':v<75?'Пора передохнуть':v<95?'Руки дрожат':'Риск срыва 12%/мин')+' · '+(p>0?'+'+(Math.round(p*100)/10).toFixed(1).replace('.',',')+'% за 10 мин':p<0?'стресс снижается':'стресс стабилен'));
let wait=s.cool-s.min;
$('#coffee').disabled=!!s.job||wait>0||s.stress<1||s.min>=540;
$('#coffee').innerHTML=localHTML(ic('coffee',18)+(wait>0?'Перерыв через '+wait+' мин':'Выпить кофе')+(wait>0?'':mins(Math.min(10,540-s.min))));
$('#coffee').title=localText('Снижает стресс на '+mugBenefit()+' пунктов за 10 минут. Пока ты отдыхаешь, очередь живёт своей жизнью.');
$('#score').innerHTML=(localHTML(['room','network','diag','terminal','security'].includes(tab)?ic('heart',17)+'Стресс <b>'+v+'%</b>':ic('check',17)+'Решено за день <b>'+s.solved+'</b>'));syncAudio();
}
const dlg=$('#modal');
function modal(title,html,lock=false){
dlg.innerHTML=localHTML('<div class="detailTitle"><h2>'+title+'</h2>'+(lock?'':btn('close',ic('close'),'square','Закрыть'))+'</div>'+html);
dlg.dataset.locked=lock?'1':'0';if(!dlg.open)dlg.showModal()
}
function outcome(title,body,extra,ok){
mode='main';if(tab==='terminal'){writeLine(clock(state.min)+'  '+title+'\n'+body+'\n'+extra,ok?'echo':'warnout');render();focusInput();if(state.min===540)summary();return}render();
modal(title,'<div class="result '+(ok?'win':'oops')+'">'+body+'</div><p>'+extra.replaceAll(' ★','<br>★').replace(/\+\d+ XP/g,'<b class="earnedXP">$&</b>')+'</p>'+btn('close',state.min===540?'Итоги дня':tab==='network'?'К карте':tab==='diag'?'К диагностике':ok?'К очереди':'Попробовать ещё','action primary')+(state.min<540?btn('afterskip',ic('jump',16)+nextLabel(),'action') :''))
}
function summary(){
speed=0;hud();const s=state;
modal('Смена '+s.day+' · '+calendar().full,receipt()+'<div class="result win">'+(s.queue.length===0?'В 18:00 все ушли домой. Даже проблемы.':s.queue.length<=3?'Вечер прошёл тихо. Из-под двери иногда просовывают заявки.':'Заявки решили остаться в офисе. Встретят тебя у входа в следующую смену.')+'</div><p>Решено за смену — '+s.solved+'<br>Неудачных решений — '+s.miss+'<br>Перерывов — '+s.rests+'<br>Стресс к вечеру — '+Math.floor(s.stress)+'%</p>'+(s.job?'<p>Работа «'+s.job.label+'» продолжится завтра. Осталось '+s.job.left+' мин.</p>':'')+'<p>Следующая смена · '+calendar(s.day+1).weekday+' '+calendar(s.day+1).date+'<br>В очереди · '+s.queue.length+' '+plural(s.queue.length,'заявка','заявки','заявок')+'. За отдых стресс снизится на 35 пунктов.</p>'+'<div class="shiftChoice">'+btn('next','Начать следующую смену','action primary')+btn('nextCareer','Управление отделом перед сменой','action')+'</div>',true)
}
function help(){
modal('Как играть','<p>Начни с офиса на 30 человек. На уровнях 7 и 14 проверь письма в «Группе». Можно подписать контракт сразу или отложить его до найма команды. Выбери заявку, чтобы открыть соответствующую сеть. При смене сети учебная сессия SSH завершается. Смена идёт с 09:00 до 18:00. Постарайся разобрать очередь до вечера.</p><h3>Время</h3><p>Нажми ▶ или пробел. На обычной скорости минута идёт две секунды. После выбора решения начнётся работа. Нажми «Дальше» или N, чтобы перейти к ближайшей заявке, напоминанию, завершению работы или концу дня. Кнопка снова поставит время на паузу. Опрос, проверка и кофе тратят время сразу. При открытом диалоге часы стоят.</p><h3>Карта сети</h3><p>Открой ПК из заявки или выбери коммутатор отдела и нужный компьютер на карте. Проверь устройства и порты. Действия меняют состояние сети. Отключишь исправное устройство — получишь новую заявку. Физические действия, например подключение кабеля, доступны на карте.</p><h3>Серверная</h3><p>Серверная компании работает в фоне со следующей смены или сразу после первого посещения. Следи за питанием и температурой стоек.</p><h3>Терминал</h3><p>Команда hosts показывает игровые адреса. Открой SSH по имени или IP. Службы доступны через systemctl, журналы через journalctl. Набери ops для операций текущего узла. wait завершит работу, hint подскажет следующий шаг. Все команды исполняет сама игра.</p><h3>Расследования</h3><p>Карта не показывает аварии. В «Диагностике» сравни пинг по IP и имени, прочитай логи нескольких узлов. На карте открой «Обслуживание» на нужном сервере или ПК. После каждой операции перечитывай логи. Подсказка в карточке содержит план ремонта. Дополнительные сценарии доступны через «＋ Учебная заявка».</p><h3>Заявки</h3><p>Уточни детали, проверь сервис и выбери решение. Иногда у разных проблем общая причина. Ошибки могут вызвать новые сбои. Подсказка всегда бесплатна.</p><h3>Карьера</h3><p>Общий ремонт закрывает все готовые заявки на том же узле. Каждый уровень повышает оклад. В конце дня получишь зарплату и премию. В «Карьере» прокачивай навыки, обустраивай стол и нанимай помощников. Найм идёт с личного счёта. Премии за их работу и расходы на зарплаты учитываются в бюджете отдела. <h3>Команда</h3>В «Карьера → Команда» настрой автоподбор для каждого помощника. Нажми «Поручить» в заявке, чтобы выбрать исполнителя. Занятый помощник выполнит поручение после текущей работы. «Взять себе» защищает заявку от автоподбора. При смене исполнителя текущий этап начинается заново. Готовые этапы сохраняются.</p><h3>Безопасность</h3><p>За смену проходит пять волн. Пока идут часы, защита работает и на других вкладках. Построй башни на свободных площадках и следи за бюджетом в «Безопасности».</p><h3>Стресс</h3><p>Нагрузка растёт с уровнем до 25-го. Срочные заявки и прорывы ускоряют рост стресса. Подробности в «Карьере». Напоминания от заждавшихся коллег ускоряют рост. При 75% ремонт займёт на 5 минут дольше. С ростом уровня закрытие заявки снимает меньше стресса, ошибка добавляет 7. При стрессе 95–99% каждую игровую минуту есть 12% риска срыва. При 100% срыв неизбежен. Кофе без улучшений снимает 16 за 10 минут, очередь в это время растёт как обычно.</p>'+btn('close','Понятно','action primary'))
}
function settings(){modal('Настройки',languagePicker()+'<p>'+(canSave?'Версия 1.5. Игра автоматически сохраняется в этом браузере. При переносе файла сохранение может остаться на старом месте.':'Браузер запретил автосохранение. Игра доступна до закрытия страницы.')+'</p><p>Все данные вымышлены. Игра работает без подключения к сети.</p>'+btn('art',freezeArt?'Включить анимацию':'Выключить анимацию','action')+btn('demo','Посмотреть сцену срыва','action')+btn('reset','Начать заново','action'))}
function closeDialog(){dlg.close();if(state.min>=540&&!state.prep)summary()}
dlg.oncancel=e=>{e.preventDefault();if(dlg.dataset.locked!=='1')closeDialog()};
dlg.onclick=e=>{if(e.target===dlg&&dlg.dataset.locked!=='1'){let R=dlg.getBoundingClientRect();if(e.clientX<R.left||e.clientX>R.right||e.clientY<R.top||e.clientY>R.bottom)closeDialog()}};
document.onchange=e=>{if(e.target.id==='source'){src=e.target.value;render()}if(e.target.id==='dest'){dst=e.target.value;render()}if(e.target.id==='host'&&e.target.value)locate(e.target.value);if(e.target.id==='filter'){filter=e.target.value;render()}};
document.oninput=e=>{if(e.target.id==='volume')loud(e.target.value)};
document.onkeydown=e=>{if(e.target.id==='cmdline')return;if(e.code==='KeyN'&&!e.repeat&&!dlg.open&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.target.tagName!=='SELECT'){e.preventDefault();jump();return}if(e.code==='Space'&&!e.repeat&&!dlg.open&&!['INPUT','SELECT'].includes(e.target.tagName)&&!(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))){e.preventDefault();changeSpeed(speed?0:1)}};
document.onclick=e=>{
let b=e.target.closest('[data-do]');if(!b||b.disabled)return;
let [a,arg]=b.dataset.do.split(':'),n=+arg;
if(a==='lang'){switchLanguage(arg);return}
if(groupAction(a,arg))return;
if(a==='ops'){noc.action(arg);return}
if(a==='dc'){dc.action(arg);return}
if(a==='endmovie'){sceneEnded();return}if(a==='demo'){runScene(3,true);return}if(a==='close')closeDialog();
if(a==='skip')jump();if(a==='afterskip'){dlg.close();jump()}
if(a==='workinfo'){workInfo();return}
if(a==='td'){defense.action(arg);return}
if(crewAction(a,arg))return;
careerAction(a,arg);terminalActions(a,arg);networkAction(a,arg);diagnosticActions(a,arg);audioActions(a,arg);
if(a==='awards')modal('Достижения',prizes.map(([t,d],i)=>'<div class="card prize '+(state.awards.includes(i)?'win':'')+'"><b>'+(state.awards.includes(i)?'★ ':'☆ ')+t+'</b><div class="sub">'+d+'</div></div>').join(''));
if(a==='speed')changeSpeed(n);
if(a==='tab'||a==='sel'){
if(a==='tab'&&arg==='tickets'||a==='sel'&&(tab!=='tickets'||state.filterSite!==tenant(ticketByNo(n))))state.filterSite=-1;
tab=a==='sel'?'tickets':arg;mode='main';hud();
if(a==='sel'){state.sel=n;selectQueue();save()}render();if(a==='tab')window.scrollTo(0,0);if(tab==='terminal')focusInput();
if(a==='sel'&&innerWidth>=760)$('.ticket.active')?.scrollIntoView({block:'nearest'});if(a==='sel'&&innerWidth<760)$('article').scrollIntoView({block:'start'})
}
if(a==='choose'||a==='back'){mode=a==='choose'?'fix':'main';render()}
if(['ask','test','fix'].includes(a))act(a,n);
if(a==='hint'&&open())showHint(open());
if(a==='help')help();if(a==='settings')settings();
if(a==='art'){freezeArt=!freezeArt;motion.settings();settings()}
if(a==='rest')rest();
if(a==='music')musicPanel();

if(a==='nextCareer'){dlg.close();mode='main';state.prep=true;tab='career';careerPane='staff';update();window.scrollTo(0,0)}if(a==='next'){dlg.close();mode='main';nextDay()}
if(a==='reset')modal('Начать заново?','<p>Текущая смена и весь прогресс будут потеряны.</p>'+btn('close','Продолжить игру','action primary')+btn('fresh','Сбросить прогресс','action'));
if(a==='fresh'){noc.nodes();dlg.close();speed=0;mode='main';fresh();update()}
};
for(let x of ['help','settings'])$('[data-do='+x+']').innerHTML=localHTML(ic(x,21));
try{state=JSON.parse(localStorage.getItem(key)??localStorage.getItem('adminskaya-v12')??localStorage.getItem('adminskaya-v11')??localStorage.getItem('adminskaya-v10')??localStorage.getItem('adminskaya-v09')??localStorage.getItem('adminskaya-v08')??localStorage.getItem('adminskaya-v07')??localStorage.getItem("adminskaya-v06")??localStorage.getItem("adminskaya-v05"))}catch{}
if(!state||!Array.isArray(state.queue))fresh();for(const q of state.queue)q.limit??=q.age+deadline(q);state.awards??=[];migrateBudget();initCrew();initGroup();defense.init();
if(location.hash==='#terminal')tab='terminal';state.filterSite=-1;if(state.prep){tab='career';careerPane='staff'}musicLabel();update();if(tab==='terminal')focusInput();if(state.min===540&&!state.prep)summary();
let anim=0;paint(0,state.min,state.stress);
setInterval(()=>{if(!document.hidden&&!freezeArt)paint(++anim,state.min,state.stress)},125);
setInterval(tick,250);
