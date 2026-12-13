function newCareer(){
return {trust:70,level:1,xp:0,points:0,cash:0,fund:900,teamBonus:0,topUp:0,daily:0,bonus:0,paid:0,slip:null,skills:[0,0,0,0,0,0],items:[],staff:[],delegated:0,groups:0}
}
const money=n=>n.toLocaleString('ru-RU')+' ₽';
// The last band continues after the difficulty cap at level 25.
const payBands=[
  [1,'Стажёр',1500,100],[2,'Младший администратор',1900,150],
  [4,'Системный администратор',2800,200],[7,'Инженер инфраструктуры',4200,250],
  [11,'Ведущий инженер',6500,300],[16,'Архитектор ИТ',9500,500]
];
const band=n=>payBands.findLast(([lv])=>n>=lv);
const rank=n=>band(n)[1];
const basePay=(n=state.career.level)=>{
  const [lv,,start,step]=band(n);
  return start+(n-lv)*step
};
function bonusStatus(){
  const solved=state.solved,total=solved+state.queue.filter(q=>!q.training).length;
  const hp=defense.bonusHealths(),healthy=hp.every(value=>value>80),done=solved*5>total*4;
  const pool=state.career.bonus,share=Math.round(basePay()/4);
  return {solved,total,hp,healthy,done,pool,share,amount:done&&healthy?pool+share:0}
}
function bonusView(b,final=false){
  const percent=b.total?(100*b.solved/b.total).toLocaleString('ru-RU',{maximumFractionDigits:2})+'%':'нет заявок';
  const badge=(ok,msg)=>'<span class="'+(ok?'met':'missed')+'">'+(ok?'✓ ':'✕ ')+msg+'</span>';
  return '<div class="bonusBox"><b>Личная премия '+(final?(b.amount?'начислена':'не начислена'):'на конец смены')+' · '+money(b.amount)+'</b>'+
    '<div>'+badge(b.done,'Закрыто '+b.solved+' из '+b.total+' · '+percent)+'</div><div>'+
    b.hp.map((v,i)=>badge(v>80,companies[i].tag+' '+v+'%')).join('')+'</div>'+
    '<small>Закрой больше 80% рабочих заявок. У каждого сервера должно остаться больше 80% здоровья с учётом всего урона за смену. Перезапуск урон не отменяет.</small>'+
    '<small>25% оклада ('+money(b.share)+') + за личные заявки ('+money(b.pool)+')</small></div>'
}
function salaryInfo(){
  const level=state.career.level;
  modal('Оклады за смену','<p>При повышении новый оклад действует уже сегодня. В пятницу за выходные начисляются ещё два оклада.</p><div class="salaryBands">'+
    payBands.map(([lv,title,start,step],i)=>'<div class="'+(rank(level)===title?'current':'')+'"><span>'+title+'<small>С уровня '+lv+(payBands[i+1]?.[0]===lv+1?'':' · +'+money(step)+' за уровень в должности')+'</small></span><b>'+money(start)+'</b></div>').join('')+
    '</div><p>На уровне '+(level+1)+' · '+rank(level+1)+' · '+money(basePay(level+1))+'</p>'+btn('close','Закрыть','action primary'))
}
function payPreview(){
  const c=state.career;
  if(state.prep)return '';
  return '<section class="frame payroll shiftPay"><div><b>Смена '+state.day+' · +'+c.daily+' XP</b> '+btn('salary','Оклады по должностям','improve')+'</div>'+
    '<div>Оклад '+money(basePay())+(daysOff()?' · выходные +'+money(daysOff()):'')+' · отделу доступно '+money(available())+'</div>'+
    bonusView(bonusStatus())+'<small>В расчёт идут все компании, вчерашний остаток и работа команды. За свою заявку ты получаешь 20 XP и добавляешь 100 ₽ к возможной премии, за многошаговую — от 40 XP и 200 ₽. До уровня 19 включительно получаешь по одному очку навыков. За свои ошибки нет опыта и доплаты.</small>'+
    (c.slip?'<small>Последняя выплата · день '+c.slip.day+' · '+money(c.slip.net)+'</small>':'')+'</section>'
}
const need=n=>Math.min(220,20+20*n);
const skill=i=>state.career.skills[i];
const gear=i=>state.career.items.includes(i);
// The fictional calendar begins on Monday 1 January 2029, independent of OS time.
function calendar(day=state.day){
  const offset=day-1+2*Math.floor((day-1)/5);
  const date=new Date(Date.UTC(2029,0,1+offset));
  const month=date.getUTCMonth(),year=date.getUTCFullYear();
  return {date:two(date.getUTCDate())+'.'+two(month+1)+'.'+year,number:offset+1,
    months:(year-2029)*12+month,days:date.getUTCDate()-1,weekday:days[(day-1)%5],
    full:['Понедельник','Вторник','Среда','Четверг','Пятница'][(day-1)%5]}
}
const daysOff=()=>state.day%5===0?2*basePay():0;
function calendarCard(){
  const cal=calendar(),worked=state.day-1+(state.career.paid===state.day?1:0);
  const elapsed=calendar(worked+1);
  return '<section class="frame opsSummary calendar"><div><small>'+cal.full+'</small><b>'+cal.date+'</b></div><div><small>Прошло в игре</small><b>'+elapsed.months+' мес. '+elapsed.days+' дн.</b></div><div><small>Всего дней</small><b>'+(elapsed.number-1)+'</b></div><div><small>Смен завершено</small><b>'+worked+'</b></div><div><small>Суббота и воскресенье</small><b>Два оклада в пятницу</b></div></section>'
}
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
const staffList=[['Коля Перезагрузкин',1,2,1400,350],['Вера Бэкапова',5,4,3400,550],
 ['Глеб Патчкордов',7,2,2900,500],['Ася Проводкина',10,3,4200,650],['Лев Щитов',14,3,4900,750]];
const roleOf=i=>state.career.staff[i]?.role??i;
const staffAt=i=>staffList[roleOf(i)];
const hired=k=>state.career.staff.findIndex((_,i)=>roleOf(i)===k);
const dayForHire=()=>state.day+(state.prep?1:0);
const hiringXP=[0,30,90,210,210];
const specialties=['Принтеры и рабочие места','Службы, файлы и обновления','Связь, DNS и маршруты','1С, базы и складские системы','Прорывы и авторазгон обороны'];
const specialty=q=>q.wave?4:['lan','dns','wifi','loop','share','ipdup','nic','stale','offlines11'].includes(q.id)?2:['session','tx','lock','walfull','offlines9','offlines10','offlines12'].includes(q.id)?3:requiredLevel(q.id)===1?0:1;
const routines=['cycle','printer','queue','keys','mouse','quiet','monitor','lan',...deskIds];
const staffBill=()=>state.career.staff.reduce((t,x,i)=>t+(x.worked?staffAt(i)[4]:0),0);
function available(){
const c=state.career;
return c.paid===state.day?c.fund:c.fund+c.teamBonus-staffBill()
}
const canWork=(x,i)=>x.on&&(x.worked||available()>=staffAt(i)[4]);
const refillAmount=()=>Math.min(state.career.cash,Math.max(0,Math.max(900,state.career.staff.reduce((t,x,i)=>t+(x.on&&!x.worked?staffAt(i)[4]:0),0))-available()));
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
xp+=q.id==='crisis'?40:helper?(countSites()===3?4:8):hard?Math.round((20+labs[q.id].steps.length*10)*(1+.15*skill(3))):20;
if(q.training)continue;
const reward=hard||q.id==='crisis'?200:100;
if(helper){c.teamBonus+=reward;helper.earned+=reward}
else c.bonus+=reward;
}
if(fixed.filter(q=>!q.training).length>1)c.groups++;
c.xp+=xp;c.daily+=xp;
while(c.xp>=need(c.level)){
c.xp-=need(c.level);c.level++;
if(c.level<=19)c.points++
}
if(c.level!==old)checkMail();
if(c.level!==old)log('Уровень '+c.level,rank(c.level)+' · оклад '+money(basePay()),'ok');
return (xp?'+'+xp+' XP':'Без награды за исправление своей ошибки')+(c.level!==old?' · Уровень '+c.level+(old<19?'! Навыки доступны в «Карьере».':'!'):'')
}
function payroll(){
const c=state.career;
if(c.paid===state.day)return c.slip;
const base=basePay(),bill=staffBill(),weekend=daysOff(),criteria=bonusStatus(),net=base+criteria.amount+weekend;
const report=defense.settle(),contracts=settleGroup();
const fund=available();
c.slip={opsSpent:state.opsSpent||0,opsReward:state.opsReward||0,equipment:state.equipment||0,prevented:state.prevented||0,weekend,contracts,setup:state.setup||0,trust:trustScore(),day:state.day,base,bill,criteria,bonus:criteria.amount,net,team:c.delegated,xp:c.daily,groups:c.groups,
 opening:c.fund+(state.equipment||0)-(state.prevented||0)+(state.opsSpent||0)-(state.opsReward||0)-c.topUp-(state.setup||0)-contracts.reduce((sum,r)=>sum+r.paid,0)-(report?.income||0)+(report?.spent||0),defense:report,topUp:c.topUp,teamBonus:c.teamBonus,fund,
 helpers:c.staff.map(w=>({xp:w.todayXP,level:crewLevel(w),closed:w.closed}))};
c.paid=state.day;c.cash+=net;c.fund=fund;
log('Выплата за день '+state.day+' · +'+money(net),'Оклад '+money(base)+' · личная премия '+money(criteria.amount)+(weekend?' · выходные +'+money(weekend):''),'ok');
log('Бюджет отдела · '+money(fund),'Премии +'+money(c.teamBonus)+' · зарплаты −'+money(bill),'ok');save();return c.slip
}
function receipt(){
let x=payroll();
if(x.fund!=null)return '<div class="payslip"><b>Тебе начислено +'+money(x.net)+'</b><small>Оклад '+money(x.base)+'</small>'+(x.criteria?bonusView(x.criteria,true):'<small>Личная премия +'+money(x.bonus)+'</small>')+(x.weekend?'<small>Сб и Вс · 2 × '+money(x.base)+' = +'+money(x.weekend)+'</small>':'')+'<small>Опыт +'+x.xp+' XP · общих ремонтов '+x.groups+'</small></div>'+
'<div class="payslip teamSlip"><b>Бюджет отдела · '+money(x.fund)+'</b><small>На начало дня '+money(x.opening)+(x.topUp?' · пополнение +'+money(x.topUp):'')+'</small><small>Команда закрыла заявок · '+x.team+' · премии +'+money(x.teamBonus)+' · зарплаты −'+money(x.bill)+'</small>'+
defense.receipt(x)+(x.opsSpent||x.opsReward?'<small>Инфраструктура · L3 +'+money(x.opsReward)+' · сеть −'+money(x.opsSpent)+'</small>':'')+(x.equipment||x.prevented?'<small>Серверная · профилактика +'+money(x.prevented)+' · оборудование −'+money(x.equipment)+'</small>':'')+(x.setup?'<small>На подключение +'+money(x.setup)+'</small>':'')+groupReceipt(x.contracts)+(x.trust?'<small>Доверие · '+x.trust.old+'% → '+x.trust.value+'% · просрочено '+x.trust.late+' · утром '+money(workGrant())+'</small>':'')+(x.helpers?.length?'<details class="teamReport"><summary>Отчёт команды · '+x.helpers.length+'</summary>'+x.helpers.map((w,i)=>'<small><b>'+firstName(i)+' · ур. '+w.level+'</b> · +'+w.xp+' XP · закрыто '+w.closed+'</small>').join('')+'</details>':'')+'</div>';
return '<div class="payslip"><b>На счёт поступило +'+money(x.net)+'</b><small>Оклад '+money(x.base)+' · премия '+money(x.bonus)+' · команда '+(x.bill?'−':'')+money(x.bill)+'</small><small>Опыт +'+x.xp+' XP · общих ремонтов '+x.groups+' · делегировано '+x.team+'</small></div>'
}
function nextPayroll(){
const c=state.career;c.daily=c.delegated=c.groups=c.bonus=0;
c.teamBonus=c.topUp=0;
let carry=c.fund;
c.staff.forEach((x,i)=>{
x.worked=false;x.warned=false;x.closed=x.earned=x.todayXP=0;
if(x.job){
if(carry>=staffAt(i)[4])carry-=staffAt(i)[4];
else x.job=null
}
})
}
const careerIcon=()=>sprite(['....oooo....','..ooyyyyoo..','.oyywwwwyyo.','oywwyyyyyyyo','oywyyoooyyyo','oywyyoyoyyyo','oyyyyoooyyyo','oyyyyoyyyyyo','oyyyyoyyyyyo','.oyyyyyyyyo.','..ooyyyyoo..','....oooo....'],{o:ink,y:'#ffc844',w:'#ffed94'},2);
function profile(){
const c=state.career;
return '<div class="careerTop frame"><div class="levelbox"><div class="lvl">'+c.level+'</div><div><h2>'+rank(c.level)+'</h2><div class="xp"><i style="width:'+100*c.xp/need(c.level)+'%"></i></div><small>'+c.xp+' / '+need(c.level)+' XP · очки навыков <b>'+c.points+'</b></small></div></div><div class="earn">'+careerIcon()+'<div><small>Личный счёт</small><h2>'+money(c.cash)+'</h2></div></div><div class="earn">'+ic('clock',24)+'<div><small>Прогноз за смену</small><h2>+'+money(basePay()+bonusStatus().amount+daysOff())+'</h2></div></div></div>'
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
const security=(state.defense?.income||0)-(state.defense?.spent||0);
const rows=state.prep?[['На утро',money(workGrant())],['Ставки команды',money(c.staff.reduce((s,w,i)=>s+(w.on?staffAt(i)[4]:0),0))]]:[['На начало дня',money(c.fund-c.topUp-security-(state.setup||0)+(state.equipment||0)-(state.prevented||0)+(state.opsSpent||0)-(state.opsReward||0))],...(state.opsReward||state.opsSpent?[['Сеть','−'+money(state.opsSpent||0)],['L3','+'+money(state.opsReward||0)]]:[]),...(state.equipment||state.prevented?[['Оборудование','−'+money(state.equipment||0)],['Профилактика','+'+money(state.prevented||0)]]:[]),...(state.setup?[['Подключение',money(state.setup)]]:[]),['Оборона и гранты',money(security)],['Пополнения','+'+money(c.topUp)],['За заявки','+'+money(c.teamBonus)],['На зарплаты','−'+money(staffBill())]];
return '<section class="frame fund">'+
'<div class="ledger"><div class="balance"><small>Бюджет отдела</small><h2>'+money(free)+'</h2><small>Свободно</small></div>'+
rows.map(([t,v])=>'<div><small>'+t+'</small><b>'+v+'</b></div>').join('')+'</div>'+
'<div class="fundActions"><span>'+(low?'На ставку не хватает денег. Новые задачи возьмут те, чья смена оплачена.':'На старте 900 ₽. Утром отдел получает от 750 до 1 500 ₽ по уровню доверия.')+'</span>'+
(sum?btn('refill:'+sum,'Из личных средств +'+money(sum),'improve'):free<900?'<small>Пополнить можно после личной выплаты</small>':'')+'</div></section>'
}
function staffView(){
const c=state.career;
return budgetView()+'<div class="shelf">'+staffList.map(([name,lv,day,price,wage],i)=>{
const k=i;i=hired(k);const x=c.staff[i],q=x?.job&&state.queue.find(t=>t.n===x.job.n);
const net=x?x.earned-(x.worked?wage:0):0;
return '<section class="frame product"><div class="pathhead">'+ava([12,14,18,3,24][k])+'<div><h3>'+name+'</h3><small>'+teamNames[k]+' · ур. '+(x?crewLevel(x):crewThresholds.filter(t=>hiringXP[k]>=t).length)+'</small></div></div>'+
'<p class="specialty">'+specialties[k]+' · на 35% быстрее</p><p>'+(x?'Ставка отдела · '+money(wage)+' за смену':'Найм с личного счёта · '+money(price)+'<br>Ставка отдела · '+money(wage)+' за смену')+'</p>'+(x?
crewPanel(x,i)+'<div class="staffStats"><span>Закрыто · '+x.closed+'</span><span>Премии +'+money(x.earned)+'</span><b>Итог '+(net>0?'+':'')+money(net)+'</b></div>'+btn('shift:'+i,x.on?(q?'Остановить и вернуть заявку':'Приостановить помощь'):'Возобновить работу','improve'):
dayForHire()<day||c.level<lv?'<small>Доступно с '+day+'-го дня · уровень '+lv+'</small>':c.cash<price?'<small>Не хватает '+money(price-c.cash)+'</small>':btn('hire:'+k,'Нанять · '+money(price),'improve'))+'</section>'
}).join('')+'</div><p class="explain">Ручные поручения идут первыми. Автоподбор учитывает филиал, запас времени, профиль и скорость свободных сотрудников. Подключение занимает 4 минуты или 1 минуту при закреплении. Специалист по ИБ автоматически разгоняет башню в своём секторе. За рабочую заявку тебе начислят 8 XP, после подключения завода — 4 XP. Отдел получит 100 ₽ за обычную заявку или 200 ₽ за многошаговый ремонт. При начале работы ставка резервируется до конца смены. Переводы с личного счёта добровольные и без возврата.</p>'
}
function careerView(){
const c=state.career;
return (state.prep?prepView():profile()+payPreview()+calendarCard()+trustUI())+'<div class="careerTabs">'+Object.entries({skills:'Навыки',shop:'Рабочее место',staff:'Команда'}).map(([k,t])=>btn('pane:'+k,t,careerPane===k?'primary':'')).join('')+'</div>'+
(careerPane==='skills'?skillTiles():careerPane==='shop'?itemShelf():staffView())
}
function careerAction(a,arg){
if(a==='salary')return salaryInfo();
let c=state.career,i=+arg;
if(a==='pane'){careerPane=arg;render();return}
if(a==='learn'&&c.points>0&&skill(i)<3&&(!(i%2)||skill(i-1))){
c.points--;c.skills[i]++;tell(perks[i][0]+' · ранг '+skill(i));log('Новый ранг',perks[i][0]+' · '+skill(i),'ok')
}else if(a==='buy'&&!gear(i)&&c.cash>=items[i][1]){
c.cash-=items[i][1];c.items.push(i);tell(items[i][0]+' на рабочем месте');log('Покупка · '+items[i][0],'−'+money(items[i][1]));paint(anim,state.min,state.stress)
}else if(a==='hire'&&staffList[i]&&hired(i)<0&&c.level>=staffList[i][1]&&dayForHire()>=staffList[i][2]&&c.cash>=staffList[i][3]){
c.cash-=staffList[i][3];c.staff.push({role:i,zone:-1,xp:hiringXP[i],todayXP:0,policy:i?2:1,on:true,worked:false,job:null,closed:0,earned:0});log('Новый сотрудник · '+staffList[i][0],'−'+money(staffList[i][3]));tell(state.prep?'Выйдет в следующую смену':available()>=staffList[i][4]?'Помощник выйдет на линию со следующей минуты':'Для выхода на линию пополни бюджет отдела')
}else if(a==='refill'&&(state.prep||state.min<540)&&refillAmount()>0&&i===refillAmount()){
c.cash-=i;c.fund+=i;c.topUp+=i;log('Пополнение бюджета отдела','С личного счёта переведено '+money(i),'ok');tell('В бюджет отдела поступило '+money(i))
}else if(a==='shift'&&c.staff[i]){
let x=c.staff[i];x.on=!x.on;x.job=null;if(!x.on)for(const q of state.queue)if(q.owner===i)clearOwner(q)
}else return;
update()
}
