const key='adminskaya-v04';
let state,tab='tickets',speed=0,frame=0,canSave=true,noticeTimer;
const init=()=>({events:[],away:[],burst:null,awards:[],day:1,min:0,stress:18,solved:0,total:0,miss:0,rests:0,job:null,scripted:true,next:12,queue:[],history:[],sel:1,num:0,deck:[],cool:0,lastWho:6});
const pick=xs=>xs[Math.floor(Math.random()*xs.length)];
const clock=m=>String(9+Math.floor(m/60)).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0');
const days=['Пн','Вт','Ср','Чт','Пт'];
const open=()=>state.queue.find(x=>x.n===state.sel);
const plural=(n,a,b,c)=>n%100>=11&&n%100<15?c:n%10===1?a:n%10>=2&&n%10<=4?b:c;
function tell(s){$('#toast').textContent=s;$('#toast').className='show';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#toast').className='',3500)}
function log(title,body='',type='info'){
state.history.unshift({title,body,type,day:state.day,time:clock(state.min)});
state.history.length=Math.min(150,state.history.length);
}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{if(canSave)tell('Автосохранение недоступно в этом браузере');canSave=false}}
function fresh(){
state=init();cli=newCli();results=[];src='s0';dst='s2';log('Первая смена','Ты один за весь ИТ-отдел. Разбери очередь до 18:00. Время можно поставить на паузу.');
addTicket('usb',3);addTicket('dns',0);addTicket('share',2);focus='s0';branch=0;state.sel=1;tab='tickets';save()
}
function addTicket(id,i){
if(state.queue.some(q=>q.id===id&&(i===undefined||same(q,id,i))))return false;
if(i===undefined){
const ids=people.map((_,x)=>x).filter(x=>!state.away.includes(x)&&!state.queue.some(q=>q.who===x));
i=pick(ids.filter(x=>x!==state.lastWho))??pick(ids)??pick(people.map((_,x)=>x));state.lastWho=i;
}
const n=++state.num;
const q={id,n,step:0,who:i,age:0,asked:false,checked:false,wrong:[],slot:Math.floor(Math.random()*3),day:state.day,time:clock(state.min)};
if(id==='loop')q.ports=pick([[9,10],[9,11],[10,11]]);
state.queue.push(q);if(!open())state.sel=n;
log('№'+n+' · '+cases[id].title,people[i].name+' — '+cases[id].msg,'new');
return true
}
function generate(){
if(state.scripted){state.scripted=false;addTicket('loop',4);tell('Новая заявка · '+cases.loop.title);return}
const pool=Object.keys(cases).filter(id=>!['share','dns','wreck'].includes(id));
const free=id=>!state.queue.some(q=>q.id===id)&&state.job?.id!==id;
let ids=pool.filter(x=>free(x)&&!state.deck.includes(x));
if(!ids.length){state.deck=[];ids=pool.filter(free)}
if(!ids.length)return;
let priority=state.day===1&&state.next<=65?['driver','printip','paper']:state.day===1&&state.next<=116?['tx','walfull','linux','tls','deploy']:null;
let id=pick(ids.filter(x=>priority?.includes(x)))||pick(ids);state.deck.push(id);addTicket(id);
tell('Новая заявка · '+cases[id].title)
}
function changeStress(d){state.stress=Math.min(100,Math.max(0,state.stress+d));if(state.stress>=100)triggerBurst()}
function pressure(){
const n=state.queue.length,old=state.queue.filter(q=>q.age>=people[q.who].patience).length;
return (n<=1?-.22:n===2?0:.095*(n-2))+.065*old;
}
function advance(amount){
let changed=false;
for(let j=0;j<amount&&state.min<540;j++){
state.min++;let hot=state.stress>=75;changeStress(pressure());if(hot!==(state.stress>=75))changed=true;
for(const q of state.queue){
q.age++;
if(q.age===people[q.who].patience&&!state.away.includes(q.who)){
const p=people[q.who],msg=['Уже можно? А сейчас? А если я постою рядом?','Моя заявка уже достаточно взрослая, чтобы завести собственную заявку.','На всякий случай напомню о своей проблеме.','Перепроверяю каждые пять минут. Всё ещё не работает.','Я пока сам попробую. Где тут у вас настройки?'][q.who%5];
q.reminder=msg;tell(p.name+' · '+msg);log('№'+q.n+' · '+p.name,msg);changed=true
}}
if(state.job)state.job.left--;
if(state.min>=state.next&&state.min<=500){generate();changed=true;state.next=state.min+pick([39,43,48,53])}
if(state.stress>=95&&Math.random()<0.12)triggerBurst();if(state.burst)break;
}
return changed
}
const prizes=[
['Работало же!','Создай новый сбой, пытаясь устранить старый.'],
['Два по цене одного','Закрой сразу две заявки одним решением.'],
['Я знаю, что делаю','Трижды ошибись за одну смену.'],
['Техподдержка на зёрнах','Выпей три чашки кофе за смену.'],
['До последнего бита','Реши заявку при стрессе от 75%.'],
['Золотая мышь','Реши 20 заявок за всё время.']
];
function prize(i){
if(state.awards.includes(i))return '';
state.awards.push(i);log('Достижение «'+prizes[i][0]+'»',prizes[i][1],'ok');
return ' ★ Достижение «'+prizes[i][0]+'»'
}
function act(cmd,index){
const q=open(),s=state;if(s.job)return tell('Сначала заверши текущую работу');if(!q||s.min>=540)return;
const item=cases[q.id],name=people[q.who].name;
if(cmd==='ask'||cmd==='test'){
let ask=cmd==='ask';if(ask&&state.away.includes(q.who))return tell('Сотрудник уже дома. Ответит в следующую смену.');if(q[ask?'asked':'checked'])return;
q[ask?'asked':'checked']=true;
log('№'+q.n+' · '+(ask?name:item.test),ask?item.reply:item.obs);
advance(ask?3:5);if(s.min>=540)speed=0;update();if(s.min===540)summary();return
}
if(labs[q.id]||manualIds.includes(q.id)||q.wrong.includes(index))return;
startJob({kind:'choice',id:q.id,who:q.who,n:q.n,index,label:choices(q)[index][0]},duration('choice'))
}
function duration(id){return (({keys:2,mouse:2,lan:3,usb:4,loop:6,quiet:3,monitor:3,dns:5,wifi:4,time:4,printer:5})[id]||10)+(state.stress>=75?5:0)}
function startJob(j,len){
if(state.job||state.min>=540)return;
state.job={...j,left:len,len};frame=0;mode='main';log('Начата работа · '+j.label,len+' мин');update();
$('#task').scrollIntoView({block:'nearest'})
}
function finishJob(){
const s=state,j=s.job;s.job=null;if(j.cmd==='reboot'&&j.host===cli.remote){writeLine('Соединение с '+hostTitle()+' закрыто при перезапуске. Подключись заново.','dim');cli.remote='';cli.follow=null;cli.cwd='/home/admin'}if(j.kind==='daemon'&&resolveDaemon(j))return;if(j.kind==='op'&&resolveOp(j))return;
if(j.kind==='wire'&&!j.n){
const ok=addTicket(j.id,j.who);
if(ok&&j.id==='dns')addTicket('share',2);recordHost(scope(j.id,j.who),j.label);
let msg=controls[j.id][3];let extra='Новая заявка · '+cases[j.id].title;
s.miss++;changeStress(7);log(j.label,msg+' '+extra,'bad');extra+=prize(0);if(s.miss>=3)extra+=prize(2);
update();outcome('Теперь есть чем заняться',msg,extra,false);return
}
const q=s.queue.find(x=>x.n===j.n);
if(!q){update();return}
const item=cases[q.id],name=people[q.who].name,index=j.kind==='choice'?j.index:q.slot;
let title,body,ok=index===q.slot,extra='';
if(ok){
const affected=x=>same(x,q.id,q.who);recordHost(j.host||scope(q.id,q.who),item.fix||j.label);
const fixed=s.queue.filter(affected);
s.queue=s.queue.filter(x=>!affected(x));s.solved+=fixed.length;s.total+=fixed.length;
const hot=s.stress>=75;changeStress(-8*fixed.length);
title=fixed.length===2?'Две заявки одним махом!':'Заявка №'+q.n+' закрыта';
body=item.why;extra=fixed.length===2?'1С открывается, склад снова видит «Отгрузки».':'«Спасибо, всё работает!» — '+name;
if(!open())s.sel=s.queue[0]?.n||0;if(s.away.includes(q.who))extra='Работа завершена. Сотрудник уже дома, ответит завтра.';if(q.id==='lan'&&loopIn(deptOf(q.who)))extra='Линк восстановлен, но в отделе всё ещё теряются пакеты. Проверь коммутатор.';if(q.id==='loop'&&members(deptOf(q.who)).some(i=>fault('lan',i)))extra='Петля устранена. В отделе остались отключённые линии.';
log(title,(item.fix||j.label)+'. '+body,'ok');if(fixed.length===2)extra+=prize(1);if(hot)extra+=prize(4);if(s.total>=20)extra+=prize(5)
}else{
const [action,joke,follow]=choices(q)[index];s.sel=q.n;q.wrong.push(index);s.miss++;changeStress(7);
title=['План был хороший…','Стало интереснее','Есть нюанс'][s.miss%3];
body=joke;extra=follow&&addTicket(follow)?'Новая заявка · '+cases[follow].title:'Заявка остаётся в очереди. Попробуй другое решение.';
log('№'+q.n+' · '+action,joke+' '+extra,'bad');if(extra.startsWith('Новая'))extra+=prize(0);if(s.miss>=3)extra+=prize(2);
}
if(s.min===540)speed=0;update();outcome(title,body,extra,ok);
}
function choices(q){const a=cases[q.id],opts=[...a.errors];opts.splice(q.slot,0,[a.fix]);return opts}
function rest(){
if(state.job||state.min<state.cool||state.min>=540||state.stress<1)return;
const len=Math.min(10,540-state.min);let before=state.min;advance(len);if(state.burst){update();return}changeStress(-1.6*(state.min-before));state.rests++;state.cool=state.min+40;
const msg=pick(['Кот занял кресло. Теперь у тебя стоячее рабочее место.','Кофе загружен. Система просит печенье.','Десять минут без уведомлений. Кажется, ты слышал птиц.']);
log('Перерыв',msg);tell(msg+(state.rests===3?prize(3):''));update();if(state.min===540)summary()
}
function nextDay(){
const s=state;s.day++;s.away=[];s.min=0;s.next=38;s.cool=s.solved=s.miss=s.rests=0;changeStress(-35);
log('День '+s.day,'Начало новой смены. В очереди со вчерашнего дня — '+s.queue.length+'.');
if(!s.queue.length){if(s.day%3===0&&s.job?.id!=='dns'){addTicket('dns',0);addTicket('share',2)}else generate()}
if(s.queue.length<2)generate();speed=0;tab='tickets';update();
}
function update(){followEvents();save();render();hud();queueBurst()}
function changeSpeed(n){speed=n;frame=0;hud()}
function nextEvent(){
const s=state,candidates=[[540,'Конец дня']];
if(s.job)candidates.unshift([s.min+s.job.left,'Завершение работы']);
if(s.next<=500)candidates.push([s.next,'Новая заявка']);
for(const q of s.queue){
if(state.away.includes(q.who))continue;const left=people[q.who].patience-q.age;
if(left>0)candidates.push([s.min+left,'Напоминание №'+q.n])
}
return candidates.sort((a,b)=>a[0]-b[0])[0]
}
function jump(){
if(state.min>=540)return;
speed=0;frame=0;
const [at]=nextEvent();advance(at-state.min);
if(state.job?.left===0){finishJob();return}
update();if(state.min===540)summary()
}
function tick(){
if(!speed||document.hidden||$('#modal').open||state.min>=540)return;
frame+=speed;
if(frame>=8){frame-=8;let changed=advance(1);if(state.job?.left===0){finishJob();return}if(state.min===540){speed=0;summary()}save();hud();if(changed){followEvents();render()};queueBurst()}
}

