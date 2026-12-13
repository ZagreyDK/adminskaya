function newCareer(){
return {level:1,xp:0,points:0,cash:0,fund:900,teamBonus:0,topUp:0,daily:0,bonus:0,paid:0,slip:null,skills:[0,0,0,0,0,0],items:[],staff:[],delegated:0,groups:0}
}
const money=n=>n.toLocaleString('ru-RU')+' ₽';
const rank=n=>['Стажёр','Младший администратор','Системный администратор','Инженер инфраструктуры','Ведущий инженер','Архитектор ИТ'][[2,4,7,11,16,Infinity].findIndex(x=>n<x)];
const need=n=>Math.min(220,20+20*n);
const skill=i=>state.career.skills[i];
const gear=i=>state.career.items.includes(i);
const basePay=()=>1500+100*(state.career.level-1);
const perkGroups=[
['Поддержка','chat','Разговаривай с людьми и решай типовые задачи.'],
['Инфраструктура','server','Ускоряй обслуживание и учись на сложных сбоях.'],
['Выдержка','heart','Сохраняй спокойствие, когда очередь растёт.']
];
const perks=[
['Диагностика','Проверка из заявки на 1 мин быстрее за ранг.'],
['База знаний','Решение из списка на 2 мин быстрее за ранг.'],
['Автоматизация','Операции из меню обслуживания и ops на 1 мин быстрее за ранг.'],
['Практика','На 15% больше опыта за многошаговый ремонт за ранг.'],
['Хладнокровие','Стресс от очереди растёт на 10% медленнее за ранг.'],
['Кофейный ритуал','За полный перерыв снимаешь ещё 4 пункта стресса за ранг.']
];
const items=[
['Термокружка',950,'Кофе снова доступен через 25 минут вместо 40.','coffee'],
['Настольная лампа',2200,'Уточнение у сотрудника занимает 2 минуты вместо 3.','bulb'],
['Наушники',3900,'Очередь добавляет на 15% меньше стресса.','music'],
['Резервный SSD',5800,'Ремонт через переключатели на карте и управление службами на 1 мин быстрее.','server']
];
const staffList=[['Коля Соколов',1,2,1400,350],['Вера Жукова',5,4,3400,550]];
const routines=['cycle','printer','queue','keys','mouse','quiet','monitor','lan',...deskIds];
const assigned=n=>state.career.staff.findIndex(x=>x.job?.n===n);
const staffBill=()=>state.career.staff.reduce((t,x,i)=>t+(x.worked?staffList[i][4]:0),0);
function available(){
const c=state.career;
return c.paid===state.day?c.fund:c.fund+c.teamBonus-staffBill()
}
const canWork=(x,i)=>x.on&&(x.worked||available()>=staffList[i][4]);
const refillAmount=()=>Math.min(state.career.cash,Math.max(0,900-available()));
function migrateBudget(){
const c=state.career;
if(c.fund!=null)return;
c.fund=900;c.teamBonus=0;c.topUp=0;
c.staff.forEach(x=>{x.closed=0;x.earned=0});
log('Открыт бюджет отдела','Компания выделила 900 ₽. Уже начисленные премии v0.5 остались на личном счёте. Новые премии помощников пойдут отделу.','ok')
}
const mugBenefit=()=>16+skill(5)*4;
const askTime=()=>gear(1)?2:3;
const testTime=()=>5-skill(0);
let careerPane='skills';
function grantXP(fixed,helper=null){
const c=state.career,old=c.level;
let xp=0;
for(const q of fixed){
if(q.self)continue;
const hard=!!labs[q.id];
xp+=helper?8:hard?Math.round((20+labs[q.id].steps.length*10)*(1+.15*skill(3))):20;
const reward=hard?200:100;
if(helper){c.teamBonus+=reward;helper.earned+=reward}
else c.bonus+=reward;
}
if(fixed.length>1)c.groups++;
c.xp+=xp;c.daily+=xp;
while(c.xp>=need(c.level)){
c.xp-=need(c.level);c.level++;
if(c.level<=19)c.points++
}
if(c.level!==old)log('Уровень '+c.level,rank(c.level)+' · оклад '+money(basePay()),'ok');
return (xp?'+'+xp+' XP':'Без награды за исправление своей ошибки')+(c.level!==old?' · Уровень '+c.level+(old<19?'! Навыки доступны в «Карьере».':'!'):'')
}
function payroll(){
const c=state.career;
if(c.paid===state.day)return c.slip;
const base=basePay(),bill=staffBill(),net=base+c.bonus;
const fund=available();
c.slip={day:state.day,base,bill,bonus:c.bonus,net,team:c.delegated,xp:c.daily,groups:c.groups,
 opening:c.fund-c.topUp,topUp:c.topUp,teamBonus:c.teamBonus,fund};
c.paid=state.day;c.cash+=net;c.fund=fund;
log('Выплата за день '+state.day+' · +'+money(net),'Оклад '+money(base)+' · личная премия '+money(c.bonus),'ok');
log('Бюджет отдела · '+money(fund),'Премии +'+money(c.teamBonus)+' · зарплаты −'+money(bill),'ok');save();return c.slip
}
function receipt(){
let x=payroll();
if(x.fund!=null)return '<div class="payslip"><b>Тебе начислено +'+money(x.net)+'</b><small>Оклад '+money(x.base)+' · личная премия +'+money(x.bonus)+'</small><small>Опыт +'+x.xp+' XP · общих ремонтов '+x.groups+'</small></div>'+
'<div class="payslip teamSlip"><b>Бюджет отдела · '+money(x.fund)+'</b><small>На начало дня '+money(x.opening)+(x.topUp?' · пополнение +'+money(x.topUp):'')+'</small><small>Команда закрыла заявок · '+x.team+' · премии +'+money(x.teamBonus)+' · зарплаты −'+money(x.bill)+'</small></div>';
return '<div class="payslip"><b>На счёт поступило +'+money(x.net)+'</b><small>Оклад '+money(x.base)+' · премия '+money(x.bonus)+' · команда '+(x.bill?'−':'')+money(x.bill)+'</small><small>Опыт +'+x.xp+' XP · общих ремонтов '+x.groups+' · делегировано '+x.team+'</small></div>'
}
function nextPayroll(){
const c=state.career;c.daily=c.delegated=c.groups=c.bonus=0;
c.teamBonus=c.topUp=0;
let carry=c.fund;
c.staff.forEach((x,i)=>{
x.worked=false;x.warned=false;x.closed=x.earned=0;
if(x.job){
if(carry>=staffList[i][4])carry-=staffList[i][4];
else x.job=null
}
})
}
function staffMinute(){
let c=state.career,changed=false;
c.staff.forEach((worker,i)=>{
if(!canWork(worker,i)){
 if(worker.job){worker.job=null;changed=true}
 if(worker.on&&state.queue.some(q=>routines.includes(q.id)&&!reserved(q)&&assigned(q.n)<0)){
  if(!worker.warned){
   worker.warned=true;
   const msg=staffList[i][0]+' ждёт пополнения. Карьера → Команда';
   tell(msg);log('Не хватает на смену',msg)
  }
 }
 return
}
worker.warned=false;
if(worker.job&&!state.queue.some(q=>q.n===worker.job.n))worker.job=null;
if(!worker.job){
const q=state.queue.find(x=>routines.includes(x.id)&&assigned(x.n)<0&&!reserved(x));
if(!q)return;
worker.job={n:q.n,left:i===0?12:9};changed=true;
log(staffList[i][0]+' в работе','№'+q.n+' · '+cases[q.id].title)
}
if(!worker.worked){worker.worked=true;changed=true;log(staffList[i][0]+' на смене','Из бюджета отдела зарезервировано '+money(staffList[i][4]))}
if(--worker.job.left>0){if(tab==='career'&&careerPane==='staff')changed=true;return}
const q=state.queue.find(x=>x.n===worker.job.n);worker.job=null;
if(!q)return;
const fixed=state.queue.filter(x=>same(x,q.id,q.who)),n=fixed.length;
state.queue=state.queue.filter(x=>!fixed.includes(x));c.delegated+=n;state.total+=n;state.solved+=n;changeStress(-8*n);
if(!open()){state.sel=state.queue[0]?.n||0;mode='main'}
worker.closed+=n;
const before=c.teamBonus;
const report=staffList[i][0]+' · '+numbers(fixed)+' · '+grantXP(fixed,worker)+' · отделу +'+money(c.teamBonus-before);
log('Помощник закрыл заявку',report+' · '+cases[q.id].fix,'ok');recordHost(scope(q.id,q.who),report);tell(report);if(state.total>=20)prize(5);changed=true
});
return changed
}
function reserved(q){
const j=state.job;
return j&&(j.n===q.n||j.kind==='wire'&&same(q,j.id,j.who))
}
function releaseStaff(){
state.career.staff.forEach(x=>{
if(x.job&&(!state.queue.some(q=>q.n===x.job.n)||state.queue.some(q=>q.n===x.job.n&&reserved(q))))x.job=null
})
}
function staffEvent(events){
state.career.staff.forEach((x,i)=>{
if(!canWork(x,i))return;
if(x.job)events.push([state.min+x.job.left,staffList[i][0]+' · №'+x.job.n]);
else if(state.queue.some(q=>routines.includes(q.id)&&!reserved(q)&&assigned(q.n)<0))events.push([state.min+1,'Распределение заявок'])
})
}
const careerIcon=()=>sprite(['....oooo....','..ooyyyyoo..','.oyywwwwyyo.','oywwyyyyyyyo','oywyyoooyyyo','oywyyoyoyyyo','oyyyyoooyyyo','oyyyyoyyyyyo','oyyyyoyyyyyo','.oyyyyyyyyo.','..ooyyyyoo..','....oooo....'],{o:ink,y:'#ffc844',w:'#ffed94'},2);
function profile(){
const c=state.career;
return '<div class="careerTop frame"><div class="levelbox"><div class="lvl">'+c.level+'</div><div><h2>'+rank(c.level)+'</h2><div class="xp"><i style="width:'+100*c.xp/need(c.level)+'%"></i></div><small>'+c.xp+' / '+need(c.level)+' XP · очки навыков <b>'+c.points+'</b></small></div></div><div class="earn">'+careerIcon()+'<div><small>Личный счёт</small><h2>'+money(c.cash)+'</h2></div></div><div class="earn">'+ic('clock',24)+'<div><small>Твоя выплата</small><h2>+'+money(basePay()+c.bonus)+'</h2></div></div></div>'
}
function skillTiles(){
const c=state.career;
return '<div class="branches">'+perkGroups.map(([title,icon,desc],g)=>'<section class="frame pathway"><div class="pathhead">'+ic(icon,22)+'<h2>'+title+'</h2></div>'+[g*2,g*2+1].map(i=>{
const [name,text]=perks[i],n=skill(i),locked=i%2&&!skill(i-1);
return '<div class="perk"><div class="perkTitle"><b>'+name+'</b><span>'+n+' / 3</span></div><div class="ranks">'+[1,2,3].map(r=>'<i class="'+(n>=r?'full':'')+'"></i>').join('')+'</div><p>'+text+'</p>'+(locked?'<small>Сначала открой «'+perks[i-1][0]+'»</small>':n===3?'<small>Максимальный ранг</small>':c.points?btn('learn:'+i,'Улучшить · 1 очко','improve'):'<small>Нужно 1 очко навыков</small>')+'</div>'
}).join('')+'</section>').join('')+'</div>'
}
function itemShelf(){
const c=state.career;
return '<div class="shelf">'+items.map(([name,price,text,icon],i)=>'<section class="frame product"><div class="pathhead">'+ic(icon,24)+'<h3>'+name+'</h3></div><p>'+text+'</p>'+(gear(i)?'<b>На рабочем месте</b>':c.cash>=price?btn('buy:'+i,'Купить · '+money(price),'improve'):'<small>'+money(price)+' · не хватает '+money(price-c.cash)+'</small>')+'</section>').join('')+'</div>'
}
function budgetView(){
const c=state.career,free=available(),sum=refillAmount();
const low=c.staff.some((x,i)=>x.on&&!canWork(x,i));
const rows=[['На начало дня',money(c.fund-c.topUp)],['Пополнения','+'+money(c.topUp)],['За заявки','+'+money(c.teamBonus)],['На зарплаты','−'+money(staffBill())]];
return '<section class="frame fund">'+
'<div class="ledger"><div class="balance"><small>Бюджет отдела</small><h2>'+money(free)+'</h2><small>Свободно</small></div>'+
rows.map(([t,v])=>'<div><small>'+t+'</small><b>'+v+'</b></div>').join('')+'</div>'+
'<div class="fundActions"><span>'+(low?'На ставку не хватает денег. Новые задачи возьмут те, чья смена оплачена.':'Компания выделяет 900 ₽ один раз. Остаток переходит на завтра.')+'</span>'+
(sum?btn('refill:'+sum,'Из личных средств +'+money(sum),'improve'):free<900?'<small>Пополнить можно после личной выплаты</small>':'')+'</div></section>'
}
function staffView(){
const c=state.career;
return budgetView()+'<div class="shelf">'+staffList.map(([name,lv,day,price,wage],i)=>{
const x=c.staff[i],q=x?.job&&state.queue.find(t=>t.n===x.job.n);
const info=!x?'':!x.on?'Помощь приостановлена':!canWork(x,i)?'Ожидает пополнения · нужно ещё '+money(wage-available()):q?'№'+q.n+' · '+cases[q.id].title+' · осталось '+x.job.left+' мин':'На линии · следит за очередью';
const net=x?x.earned-(x.worked?wage:0):0;
return '<section class="frame product"><div class="pathhead">'+ava(i?14:12)+'<div><h3>'+name+'</h3><small>Первая линия · '+(i?9:12)+' мин на заявку</small></div></div>'+
'<p>'+(x?'Ставка отдела · '+money(wage)+' за смену':'Найм с личного счёта · '+money(price)+'<br>Ставка отдела · '+money(wage)+' за смену')+'</p>'+(x?
'<div class="assignment">'+info+'</div><div class="staffStats"><span>Закрыто · '+x.closed+'</span><span>Премии +'+money(x.earned)+'</span><b>Итог '+(net>0?'+':'')+money(net)+'</b></div>'+btn('shift:'+i,x.on?(q?'Остановить и вернуть заявку':'Приостановить помощь'):'Возобновить работу','improve'):
i>c.staff.length?'<small>Сначала найми первого помощника</small>':state.day<day||c.level<lv?'<small>Доступно с '+day+'-го дня · уровень '+lv+'</small>':c.cash<price?'<small>Не хватает '+money(price-c.cash)+'</small>':btn('hire:'+i,'Нанять · '+money(price),'improve'))+'</section>'
}).join('')+'</div><p class="explain">Помощники берут простые заявки по печати, периферии, сети и офисным программам. За каждую оплачиваемую заявку ты получаешь 8 XP, отдел получает 100 ₽. С первой минуты работы резервируется полная ставка до конца смены, даже если ты заберёшь заявку. Вечером отдел платит зарплаты из резерва. Переводы с личного счёта добровольные и без возврата.</p>'
}
function careerView(){
const c=state.career;
return profile()+'<div class="careerTabs">'+Object.entries({skills:'Навыки',shop:'Рабочее место',staff:'Команда'}).map(([k,t])=>btn('pane:'+k,t,careerPane===k?'primary':'')).join('')+'</div>'+
(careerPane==='skills'?skillTiles():careerPane==='shop'?itemShelf():staffView())+
'<section class="frame payroll"><b>Смена '+state.day+' · +'+c.daily+' XP</b><div>Оклад '+money(basePay())+' + личная премия '+money(c.bonus)+' · отделу доступно '+money(available())+'</div><small>За личную заявку полагается 20 XP и 100 ₽, за многошаговую — от 40 XP и 200 ₽. На каждой новой ступени оклад растёт на 100 ₽. До уровня 19 включительно получаешь по одному очку. За исправление собственных ошибок премия и опыт не начисляются.</small>'+(c.slip?'<small>Последняя выплата · день '+c.slip.day+' · '+money(c.slip.net)+'</small>':'')+'</section>'
}
function careerAction(a,arg){
let c=state.career,i=+arg;
if(a==='pane'){careerPane=arg;render();return}
if(a==='learn'&&c.points>0&&skill(i)<3&&(!(i%2)||skill(i-1))){
c.points--;c.skills[i]++;tell(perks[i][0]+' · ранг '+skill(i));log('Новый ранг',perks[i][0]+' · '+skill(i),'ok')
}else if(a==='buy'&&!gear(i)&&c.cash>=items[i][1]){
c.cash-=items[i][1];c.items.push(i);tell(items[i][0]+' на рабочем месте');log('Покупка · '+items[i][0],'−'+money(items[i][1]));paint(anim,state.min,state.stress)
}else if(a==='hire'&&c.staff.length===i&&c.level>=staffList[i][1]&&state.day>=staffList[i][2]&&c.cash>=staffList[i][3]){
c.cash-=staffList[i][3];c.staff.push({on:true,worked:false,job:null,closed:0,earned:0});log('Новый сотрудник · '+staffList[i][0],'−'+money(staffList[i][3]));tell(available()>=staffList[i][4]?'Помощник выйдет на линию со следующей минуты':'Для выхода на линию пополни бюджет отдела')
}else if(a==='refill'&&state.min<540&&refillAmount()>0&&i===refillAmount()){
c.cash-=i;c.fund+=i;c.topUp+=i;log('Пополнение бюджета отдела','С личного счёта переведено '+money(i),'ok');tell('В бюджет отдела поступило '+money(i))
}else if(a==='shift'&&c.staff[i]){
let x=c.staff[i];x.on=!x.on;x.job=null
}else return;
update()
}
