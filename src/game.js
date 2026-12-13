const key='adminskaya-v13';
let state,tab='tickets',speed=0,frame=0,canSave=true,noticeTimer;
const init=()=>({contracts:[contract()],site:0,filterSite:-1,letters:{},career:newCareer(),events:[],away:[],burst:null,awards:[],day:1,min:0,stress:18,solved:0,total:0,miss:0,rests:0,job:null,scripted:true,next:12,queue:[],history:[],sel:1,num:0,deck:[],cool:0,lastWho:6});
const pick=xs=>xs[Math.floor(Math.random()*xs.length)];
const clock=m=>String(9+Math.floor(m/60)).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0');
const days=['Пн','Вт','Ср','Чт','Пт'];
const open=()=>state.queue.find(x=>x.n===state.sel);
const plural=(n,a,b,c)=>n%100>=11&&n%100<15?c:n%10===1?a:n%10>=2&&n%10<=4?b:c;
function tell(s){$('#toast').textContent=localText(s);$('#toast').className='show';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#toast').className='',3500)}
function log(title,body='',type='info'){
state.history.unshift({title,body,type,day:state.day,time:clock(state.min)});
state.history.length=Math.min(150,state.history.length);
}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{if(canSave)tell('Автосохранение недоступно в этом браузере');canSave=false}}
function fresh(){
state=init();initGroup();defense.init();careerPane='skills';cli=newCli();results=[];src='s0';dst='s2';log('Первая смена','Ты один за весь ИТ-отдел. Разбери очередь до 18:00. Время можно поставить на паузу.');
addTicket('usb',3);addTicket('dns',0);addTicket('share',2);focus='s0';branch=0;state.sel=1;tab='tickets';save()
}
function addTicket(id,i,node,training=false){
if(i!==undefined&&companyOf(i)!==site())return atSite(companyOf(i),()=>addTicket(id,i,node,training));
if(!allowed(id)||localQueue().some(q=>q.id===id&&(id==='rack'?q.node===node:i===undefined||same(q,id,i))))return false;
if(i===undefined){
const ids=idsHere().filter(x=>!state.away.includes(x)&&!state.queue.some(q=>q.who===x));
i=pick(ids.filter(x=>x!==state.lastWho))??pick(ids)??pick(idsHere());state.lastWho=i;
}
const n=++state.num;
const q={id,n,step:0,who:i,age:0,asked:false,checked:false,wrong:[],slot:Math.floor(Math.random()*3),day:state.day,time:clock(state.min)};
if(id==='rack')q.node=node;
if(id==='loop')q.ports=site()?[13,14]:pick([[9,10],[9,11],[10,11]]);
if(training)q.training=true;
q.limit=deadline(q);writeStory(q);state.queue.push(q);if(!open())state.sel=n;
log('№'+n+' · '+ticketTitle(q),people[i].name+' — '+messageOf(q),'new');
return true
}
function generate(){
if(state.scripted){state.scripted=false;addTicket('loop',4);tell('Новая заявка · '+cases.loop.title);return}
if(moreReports())return;
const pool=regularCases().filter(id=>allowed(id)&&!['share','dns','wreck'].includes(id));
const free=id=>!mailBlocked(id)&&!localQueue().some(q=>q.id===id)&&!(state.job?.site===site()&&state.job.id===id);
let ids=pool.filter(x=>free(x)&&!state.deck.includes(x));
if(!ids.length){state.deck=[];ids=pool.filter(free)}
if(!ids.length)return;
let priority=state.day===1&&state.next<=65?['driver','printip','paper']:state.day===1&&state.next<=116?['tx','walfull','linux','tls','deploy']:null;
if(site()&&Math.random()<.25)priority=specialKeys().map(n=>'offlines'+n);
if(!priority&&intensity()>0&&Math.random()<.52*intensity())priority=Object.keys(labs);
let id=pick(ids.filter(x=>priority?.includes(x)))||pick(ids);state.deck.push(id);
if(addTicket(id)&&cases[id].prio===2)changeStress(urgentStress()/countSites());
tell('Новая заявка · '+cases[id].title)
}
function recordMistake(q){state.miss++;if(q?.training)state.practiceErrors=(state.practiceErrors||0)+1}
function changeStress(d){state.stress=Math.min(100,Math.max(0,state.stress+d));if(state.stress>=100)triggerBurst()}
// Ease in the workload of supervising a growing team before the level cap.
function coordinationRate(){
  const ramp=Math.max(0,1-Math.abs(loadLevel()-21)/4);
  return .087*intensity()+.035*ramp
}
function pressure(){
const tickets=countSites()===1?state.queue:state.queue.filter(q=>activeFor(q)<0);
const n=tickets.length,old=tickets.filter(q=>q.age>=people[q.who].patience).length;
const heat=intensity(),urgent=tickets.filter(q=>cases[q.id].prio===2).length;
// Once a second site joins, separate the unassigned backlog from staff coordination.
const active=state.queue.length-tickets.length;
const rate=(n===0&&active?-.05:n<=1?-.22:n===2?0:.095*(n-2))+active*coordinationRate()+.065*old+
 heat*(Math.min(1,n)*(.39-.14*heat)+urgent*.13+Math.min(4,n)*.045+(defense.active()?.14:0)+old*.03);return rate<=0?rate:rate*(1-.1*skill(4))*(gear(2)?.85:1);
}
function advance(amount,jumping=false){
let changed=false;
for(let j=0;j<amount&&state.min<540;j++){
state.min++;let hot=state.stress>=75;changeStress(pressure());if(hot!==(state.stress>=75))changed=true;
for(const q of state.queue){
q.age++;
if(q.age===people[q.who].patience&&!state.away.includes(q.who)){
const p=people[q.who],msg=followUp(q);
q.reminder=msg;tell(p.name+' · '+msg);log('№'+q.n+' · '+p.name,msg);changed=true
}}
if(state.job)state.job.left--;
const shortBefore=jumping&&state.career.staff.filter(w=>w.warned).length;
if(staffMinute())changed=true;
// A repair completed at the deadline is still on time.
if(state.job?.left!==0&&workMinute())changed=true;
if(defense.minute())changed=true;
if(dc.minute())changed=true;
if(noc.minute())changed=true;
if(state.min>=state.next&&state.min<=500){arrival();changed=true;state.next=state.min+groupInterval(pick([39,43,48,53]))}
if(state.stress>=95&&Math.random()<0.12)triggerBurst();if(state.burst||jumping&&state.career.staff.filter(w=>w.warned).length>shortBefore)break;
}
return changed
}
const prizes=[
['Работало же!','Создай новый сбой, пытаясь устранить старый.'],
['Два по цене одного','Закрой две или больше заявок одним решением.'],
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
if(noc.unavailable(q))return tell('Проверь инфраструктуру.');
if(dc.unavailable(q))return tell('Сначала восстанови доступ к хосту.');
if(mailBlocked(q.id))return tell(mailWait);
const item=cases[q.id],name=people[q.who].name;
if(cmd==='ask'||cmd==='test'){
let ask=cmd==='ask';if(ask&&state.away.includes(q.who))return tell('Сотрудник уже дома. Ответит в следующую смену.');if(q[ask?'asked':'checked'])return;
q[ask?'asked':'checked']=true;
log('№'+q.n+' · '+(ask?name:item.test),ask?replyOf(q):item.obs);
advance(ask?askTime():testTime());if(s.min>=540)speed=0;update();if(s.min===540)summary();return
}
if(labs[q.id]||manualIds.includes(q.id)||q.wrong.includes(index))return;
startJob({kind:'choice',id:q.id,who:q.who,n:q.n,index,label:choices(q)[index][0]},duration('choice'))
}
function duration(id){return Math.max(1,(({keys:2,mouse:2,lan:3,usb:4,loop:6,quiet:3,monitor:3,dns:5,wifi:4,time:4,printer:5})[id]||10)-(id==='choice'?2*skill(1):gear(3)?1:0))+(state.stress>=75?5:0)}
function repairHost(q,step=q?.step){
  if(!q||!cases[q.id]||q.id==='cycle')return '';
  return labs[q.id]&&labs[q.id].steps[step]?labTarget(q,step):scope(q.id,q.who)
}
function jobMinutes(base,q,host){
  const node=q?.id==='cycle'?'':host??repairHost(q);
  return dc.timeFor(base,node,q?tenant(q):site())+(q&&!q.connected&&!q.step&&!noc.major(q)?[0,10,8][tenant(q)]:0)
}
function startJob(j,len){
if(state.job||state.min>=540)return;
const q=ticketByNo(j.n);
len=jobMinutes(len,q||j.connection,j.host);
if(q||j.connection)(q||j.connection).connected=true;
delete j.connection;
if(countSites()>1)j.label=firm().tag+' · '+j.label;
state.job={...j,site:site(),left:len,len};releaseStaff();frame=0;mode='main';log('Начата работа · '+j.label,len+' мин');update();
$('#task').scrollIntoView({block:'nearest'})
}
function remoteCost(){return [0,10,8][site()]}
function finishJob(){
if(state.job.site!=null&&state.job.site!==site())switchSite(state.job.site);
const s=state,j=s.job;s.job=null;if(j.cmd==='reboot'&&j.host===cli.remote){writeLine('Соединение с '+hostTitle()+' закрыто при перезапуске. Подключись заново.','dim');cli.remote='';cli.follow=null;cli.cwd='/root'}
const base=s.queue.find(x=>x.n===j.n);
if(j.kind==='review'){noc.complete(j);return}
if(noc.down(j.host)||noc.unavailable(base)||dc.blocked(j.host)||dc.unavailable(base)){log(j.label,'Хост отключён','bad');tell('Работа прервана. Проверь серверную.');update();if(s.min===540)summary();return}
if(j.kind==='daemon'&&j.action==='restart')j.restored=noc.restarted(j.host);
if(j.kind==='daemon'&&j.action==='stop'){resolveDaemon(j);return}
if((j.kind==='daemon'||j.kind==='op')&&processBatch(j,base))return;
if(j.kind==='daemon'){resolveDaemon(j);return}
if(j.kind==='op'){resolveOp(j);return}
if(j.kind==='wire'&&!j.n){
const ok=incidentFromMistake(j.id,j.who);
if(ok&&j.id==='dns')incidentFromMistake('share',firm().start+2);recordHost(scope(j.id,j.who),j.label);
let msg=controls[j.id][3];let extra='Новая заявка · '+cases[j.id].title;
s.miss++;changeStress(7);log(j.label,msg+' '+extra,'bad');extra+=prize(0);if(s.miss>=3)extra+=prize(2);
update();outcome('Теперь есть чем заняться',msg,extra,false);return
}
const q=s.queue.find(x=>x.n===j.n);
if(!q){update();return}
const item=cases[q.id],name=people[q.who].name,index=j.kind==='choice'?j.index:q.slot;
let title,body,ok=index===q.slot,extra='';
if(ok){processBatch(j,q);return}else{
const [action,joke,follow]=choices(q)[index];s.sel=q.n;q.wrong.push(index);recordMistake(q);changeStress(7);
title=['План был хороший…','Стало интереснее','Есть нюанс'][s.miss%3];
body=joke;extra=follow&&incidentFromMistake(follow,undefined,q.training)?'Новая заявка · '+cases[follow].title:'Заявка остаётся в очереди. Попробуй другое решение.';
log('№'+q.n+' · '+action,joke+' '+extra,'bad');if(extra.startsWith('Новая'))extra+=prize(0);if(s.miss>=3)extra+=prize(2);
}
if(s.min===540)speed=0;update();outcome(title,body,extra,ok);
}
function choices(q){const a=cases[q.id],opts=[...a.errors];opts.splice(q.slot,0,[a.fix]);return opts}
function rest(){
if(state.job||state.min<state.cool||state.min>=540||state.stress<1)return;
const len=Math.min(10,540-state.min);let before=state.min;advance(len);if(state.burst){update();return}changeStress(-mugBenefit()/10*(state.min-before));state.rests++;state.cool=state.min+(gear(0)?25:40);
const msg=pick(['Кот занял кресло. Теперь у тебя стоячее рабочее место.','Кофе загружен. Система просит печенье.','Десять минут без уведомлений. Кажется, ты слышал птиц.']);
log('Перерыв',msg);tell(msg+(state.rests===3?prize(3):''));update();if(state.min===540)summary()
}
function nextDay(){
const s=state;nextPayroll();s.day++;s.away=[];s.min=0;dc.newDay();noc.newDay();s.next=groupInterval(38);
s.setup=0;s.prep=false;s.filterSite=-1;
for(const x of s.contracts)Object.assign(x,{solved:0,late:0,leaks:0,from:0});
switchSite(0);s.late=0;s.practiceErrors=0;s.cool=s.solved=s.miss=s.rests=0;defense.init();changeStress(-35);
log('День '+s.day,'Начало новой смены. В очереди со вчерашнего дня — '+s.queue.length+'.');
if(!s.queue.length){if(s.day%3===0&&s.job?.id!=='dns'){addTicket('dns',0);addTicket('share',2)}else arrival()}
if(s.queue.length<2)arrival();speed=0;tab='tickets';update();
}
function update(){if(state.job?.left!==0)workMinute();selectQueue();followEvents();save();render();hud();queueBurst()}
function changeSpeed(n){if(state.prep)return;speed=n;frame=0;hud()}
function nextEvent(){
const s=state,candidates=[[540,'Конец дня']];
if(s.job)candidates.unshift([s.min+s.job.left,'Завершение работы']);
if(s.next<=500)candidates.push([s.next,'Новая заявка']);
for(const q of s.queue){
if(!q.overdue&&deadline(q)>q.age)candidates.push([s.min+deadline(q),'Срок №'+q.n]);
if(state.away.includes(q.who))continue;const left=people[q.who].patience-q.age;
if(left>0)candidates.push([s.min+left,'Напоминание №'+q.n])
}
noc.next(candidates);dc.next(candidates);defense.addEvent(candidates);staffEvent(candidates);return candidates.sort((a,b)=>a[0]-b[0])[0]
}
function jump(){
if(state.min>=540)return;
speed=0;frame=0;
const [at]=nextEvent();advance(at-state.min,true);
if(state.job?.left===0){finishJob();return}
update();if(state.min===540)summary()
}
function tick(){
if(!speed||dc.drag()||document.hidden||$('#modal').open||state.min>=540)return;
frame+=speed;
if(frame>=8){frame-=8;let changed=advance(1);if(state.job?.left===0){finishJob();return}if(state.min===540){speed=0;summary()}save();hud();if(changed){followEvents();render()};queueBurst()}
}
