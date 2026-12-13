// Employee numbers are permanent. Identical host names belong to separate company networks.
const companies=[
 {name:'Работало же',tag:'Офис',domain:'office.test',net:'192.0.2.',level:1,start:0,size:30,fee:0,color:'#7858d9',boss:'Шифровальщик'},
 {name:'Вчера надо',tag:'Логистика',domain:'cargo.test',net:'198.51.100.',level:7,start:30,size:45,fee:1800,color:'#008574',boss:'Потерянный груз'},
 {name:'Бесперебой',tag:'Завод',domain:'plant.test',net:'203.0.113.',level:14,start:75,size:75,fee:3200,color:'#c15825',boss:'Сбой конвейера'}
];
const specialistNodes=[
 ['WMS','Складской учёт','wms','Пропали адреса ячеек','Терминал предлагает положить палету в ячейку «undefined». Погрузчик пока ищет.'],
 ['ROUTE','Маршрутизация рейсов','routes','Все рейсы стали пешими','Сорок фур ждут путевые листы. Диспетчер уже раздал водителям атласы.'],
 ['MES','План выпуска','mes','Смена без плана','Утренний план выпуска пустой. Мастер решил, что это выходной.'],
 ['QC','Контроль качества','quality','Контрольные карты пропали','Проверили партию. В журнале нет ни одной отметки. Второй раз не пройдём, мы честные.'],
 ['LABEL','Маркировка','labels','Коробки без этикеток','Принтер проходит самотест, но новые коды не приходят. Наклеили стикер «Тут лежит что-то».'],
 ['CAD','Библиотека чертежей','cad','У всех исчез каталог','Чертежи на местах, каталог не открывается. Конструктор достал кульман.'],
 ['TIME','Учёт смен','shifts','Никто не вышел на работу','По табелю в цехе никого. Есть тридцать свидетелей обратного.'],
 ['STOCK','Остатки материалов','stock','Сырьё кончилось на экране','Рядом тонна бумаги, а по программе даже на эту заявку не хватит.']
];
const extraGroups=[[],[0,1],[2,3,4,5,6,7]];
const siteDepts=[depts,
  ['Бухгалтерия','Продажи','Диспетчеры','Кадры','Дирекция','Аналитика','Закупки'],
  ['Бухгалтерия','Планирование','Цех','Кадры','Дирекция','Аналитика','Снабжение']];
const teamNames=['Первая линия','Системный администратор','Сетевой инженер','Специалист 1С','Специалист по ИБ'];
const companyOf=i=>i>=75?2:i>=30?1:0;
const tenant=q=>companyOf(q?.who);
const countSites=()=>state?.contracts?.length||1;
let contextSite=null;
const site=()=>contextSite??state?.site??0;
const firm=()=>companies[site()];
const here=q=>tenant(q)===site();
const localQueue=()=>state.queue.filter(here);
const atSite=(n,fn)=>{const prev=contextSite;contextSite=n;try{return fn()}finally{contextSite=prev}};
const idsHere=()=>Array.from({length:firm().size},(_,i)=>firm().start+i);
const specialKeys=()=>extraGroups[site()].map(i=>10+i);
const allowed=id=>cases[id]&&(cases[id].sys<10||specialKeys().includes(cases[id].sys));
const contract=()=>({trust:70,solved:0,late:0,leaks:0,from:0});
function registerNetwork(n){
  for(const i of extraGroups[n]){
    const [code,label,u,title,msg]=specialistNodes[i],idx=i+10,k='s'+idx,id=unitFault(k);
    if(cases[id])continue;
    nodes[idx]=[code,label,'Служба · '+u];units[k]=[u,label];daemonMap[k]=[title,msg];
    add(id,idx,2,title,msg,'У соседей то же самое. Вчера после смены у нас были регламентные работы.','Проверить клиент','Сервер отвечает, соединение со службой отклонено.','Запустить '+u,'Служба '+u+' на '+code+' снова работает. Проверь журнал и повтори запрос.','Проверь службы узла '+code+' на карте или в учебной консоли.');
    logText[id]=u+'.service · stopped · запуск после обслуживания не выполнен';
    manualIds.push(id);expertPool.push(id)
  }
}
function roster(){
  const given=['Пётр','Гриша','Андрей','Ян','Семён','Руслан','Борис','Денис','Антон','Вася','Гена','Юра','Аркадий','Саша','Иван','Слава','Кирилл','Егор','Дима','Матвей','Паша','Инна','Наташа','Вика','Люба','Алёна','Полина','Катя','Софья','Галя','Алина','Оксана','Лиза','Мила','Женя','Ксюша','Маша','Таня','Даша','Зоя','Лариса','Лида'];
  const roles=[
    ['Бухгалтер','Счётчиков','Округлов','Авансов','Балансов'],
    ['Менеджер','Подписалов','Перезвонов','Согласуев','Обещалкин'],
    ['Диспетчер','Рейсов','Переездов','Развозов','Дальнобоев'],
    ['Кадровик','Табельников','Выходнов','Нанималов','Перерывов'],
    ['Руководитель','Указов','Важнов','Планёркин','Совещалов'],
    ['Аналитик','Графиков','Прогнозов','Дашбордов','Выгрузкин'],
    ['Снабженец','Тендеров','Заявкин','Оплатов','Торговцев']
  ];
  people.length=30;
  for(let n=1;n<countSites();n++){
    registerNetwork(n);
    for(let i=0;i<companies[n].size;i++){
      const d=i%7,j=Math.floor(i/7)+(n===2?7:0),woman=(j+d)%2,role=roles[d];
      const name=given[(j+3*d)%21+21*woman]+' '+role[j%4+1]+(woman?'а':'');
      const job=d===2&&n===2?['Технолог','Мастер цеха','Инженер ОТК'][j%3]:d===1&&n===2?'Планировщик':role[0];
      people.push({...people[(i*7+n)%30],name,role:job,team:d,dept:siteDepts[n][d],level:1+(i*3+n)%5,woman})
    }
  }
  for(const [key,[name,lang,woman]] of Object.entries(international)){
    if(people[key])Object.assign(people[key],{name,lang,woman})
  }
}
function initGroup(){
  if(state.job)state.job.site??=0;
  state.contracts??=[contract()];state.site??=0;
  state.filterSite??=-1;state.letters??={};state.contracts[0].trust=state.career.trust??70;
  roster();checkMail()
}
function checkMail(){
  const n=countSites(),c=companies[n];
  if(!c||state.career.level<c.level||state.letters?.[n])return;
  state.letters??={};state.letters[n]='new';
  log('Входящее · «'+c.name+'»','Предлагают взять на обслуживание ещё '+c.size+' сотрудников. Открой «Группу».','new');
  tell('Новое письмо · «'+c.name+'»')
}
function switchSite(n){
  if(n===site()||!companies[n]||n>=countSites())return;
  if(cli.remote){const message='Смена компании. Сеанс SSH закрыт';log(message,firm().domain+' → '+companies[n].domain);tell(message)}
  state.site=n;branch=0;focus='s0';src='s0';dst='s2';filter='';results=[];cli=newCli()
}
function shiftRate(){
  const h=intensity(),full=countSites();
  return full===1?0:full===2?Math.round(32+16*h):Math.round(20+72*h)
}
function groupInterval(base){
  return countSites()===1?ticketInterval(base):Math.max(4,Math.round(500/shiftRate()*base/45.75))
}
function arrival(){
  if(countSites()===1)return generate();
  const order=countSites()===2?[1,0,1,0,1]:[2,1,0,2,1,2];
  state.turn=(state.turn??-1)+1;
  const n=order[state.turn%order.length];
  atSite(n,generate)
}
function priceFor(n){
  const x=state.contracts[n];
  if(!n||!x)return 0;
  return Math.round(companies[n].fee*(x.trust>=90?1.25:x.trust>=70?1:x.trust>=40?.85:x.trust>=20?.6:0)*(540-x.from)/540)
}
function settleGroup(){
  const rows=[];
  for(let n=1;n<countSites();n++){
    const x=state.contracts[n],old=x.trust,open=state.queue.filter(q=>!q.training&&tenant(q)===n).length;
    const gain=x.solved>=6?6:x.solved>=2?3:0;
    x.trust=Math.max(0,Math.min(100,old+gain-Math.min(18,2*x.late+x.leaks+Math.max(0,open-2))));
    const paid=priceFor(n);
    state.career.fund+=paid;
    rows.push({n,old,trust:x.trust,paid,open,solved:x.solved})
  }
  return rows
}
function groupReceipt(rows){
  return (rows||[]).map(r=>'<small>«'+companies[r.n].name+'» · '+r.solved+' решено · доверие '+r.old+'% → '+r.trust+'% · +'+money(r.paid)+'</small>').join('')
}
function sign(n){
  if(!state.letters?.[n]||n!==countSites()||state.min>=540||state.career.level<companies[n].level)return;
  state.contracts.push({...contract(),from:state.min});state.letters[n]='signed';roster();
  state.career.fund+=companies[n].fee;state.setup=(state.setup||0)+companies[n].fee;
  defense.expand();
  atSite(n,()=>{
    addTicket('offlines'+specialKeys()[0],firm().start+2);
    addTicket(n===1?'printip':'driver',firm().start+5);
    addTicket(n===1?'lan':'tx',firm().start+8)
  });
  state.next=Math.min(state.next,state.min+groupInterval(43));
  log('Контракт · '+companies[n].name,'На подключение +'+money(companies[n].fee)+' и две башни. Новых заявок · 3','ok');
  checkMail();tab='group';update();tell('Новая сеть подключена · '+companies[n].domain)
}
function labelSite(n){
  return '<span class="firmTag f'+n+'">'+companies[n].tag+'</span>'
}
function picker(){
  if(countSites()===1||!['tickets','network','users','room','diag','terminal'].includes(tab))return '';
  const all=tab==='tickets',sel=all?state.filterSite:site();
  return '<div class="picker">'+(all?btn('pickSite:-1','Все · '+state.queue.length,sel===-1?'primary':''):'')+companies.slice(0,countSites()).map((c,n)=>btn('pickSite:'+n,c.tag+' · '+(all?state.queue.filter(q=>tenant(q)===n).length:tab==='users'?c.size:c.domain),sel===n?'primary':'')).join('')+'</div>'
}
function selectQueue(){
  if(tab!=='tickets')return;
  const n=state.filterSite??-1;
  if(!open()||(n>=0&&tenant(open())!==n))state.sel=state.queue.find(x=>n===-1||tenant(x)===n)?.n||0;
  if(open())switchSite(tenant(open()))
}
function letter(n){
  const c=companies[n];
  const msg=n===1?'Мы купили транспортную компанию. Там всего 45 человек, ничего сложного. Предыдущий админ обещал прислать документацию, но почему-то заблокировал мой номер.':'Завод теперь тоже наш. В цехе говорят, что всё работает как часы. Уточнили, какие именно. Те, что на проходной. Остальные стоят с четверга.';
  modal('Письмо · «'+c.name+'»','<div class="letter"><small>От · Генеральный директор</small><h3>'+(n===1?'Небольшое расширение обязанностей':'Нам бы ещё один завод')+'</h3><p>'+msg+'</p><p>'+(n===1?'P.S. Там какой-то сервер пищит. Посмотришь?':'P.S. Если терминал спросит, кто начальник смены, скажи, что я в отпуске.')+'</p></div><p>До подписания собери команду. Со следующей смены серверная филиала работает в фоне.</p><p>После подписания сразу добавятся '+c.size+' ПК, '+(8+extraGroups[n].length)+' серверов, три заявки и новый сектор обороны. Разово на подключение +'+money(c.fee)+'. За полную смену ещё до '+money(c.fee*1.25)+'.</p>'+btn('sign:'+n,'Принять на обслуживание','action primary')+btn('plan:'+n,'Изучить инфраструктуру','action')+btn('defer:'+n,'Запросить время на подготовку','action'))
}
function planSite(n){
  const c=companies[n];
  modal('Инфраструктура · '+c.tag,'<p>'+c.domain+' · '+c.size+' ПК · 7 отделов</p><p>Базовые 8 серверов · DC-01, APP-01, DB-01, FS-01, PRINT, AP-01, MAIL, BACKUP.</p>'+extraGroups[n].map(i=>'<div class="spec"><b>'+specialistNodes[i][0]+'</b> · '+specialistNodes[i][1]+'</div>').join('')+'<p>Прогноз на группу · около '+(n===1?Math.round(32+16*intensity()):Math.round(20+72*intensity()))+' заявок за полную смену. Подготовь '+(n===1?'1–2 помощников':'3–4 специалистов')+'. Для личного ремонта в новой сети на подключение уйдёт ещё '+(n===1?10:8)+' мин.</p>'+btn('letter:'+n,'К письму','action primary'))
}
function groupView(){
  const next=countSites(),pending=state.letters?.[next];
  return '<section class="holding"><div class="holdHead"><div><small>ПОРТФЕЛЬ КОНТРАКТОВ</small><h2>Группа компаний</h2></div><div><b>'+people.length+'</b> сотрудников</div><div><b>'+state.career.staff.length+'/5</b> в ИТ</div>'+btn('manage','Управление командой','primary')+'</div>'+
    (pending?'<section class="envelope">'+ic('mailbox',26)+'<div><b>Генеральный директор · '+(next===1?'Небольшое расширение обязанностей':'Нам бы ещё один завод')+'</b><small>'+companies[next].size+' сотрудников · '+(pending==='new'?'новое письмо':'решение отложено')+'</small></div>'+btn('letter:'+next,'Открыть письмо','primary')+'</section>':'')+
    '<div class="companies">'+companies.map((c,n)=>{
      const x=state.contracts?.[n],waiting=state.queue.filter(q=>tenant(q)===n).length;
      return '<section class="frame company f'+n+'"><div class="district">'+districtArt(n)+'</div><div class="firmBody"><small>'+c.tag+' · '+c.domain+'</small><h2>«'+c.name+'»</h2><p>'+c.size+' ПК · '+(8+extraGroups[n].length)+' серверов</p>'+
        (x?'<div class="firmMetrics"><span><b>'+waiting+'</b> в очереди</span><span><b>'+x.solved+'</b> решено</span></div><b>Доверие · '+(n?x.trust:state.career.trust??70)+'%</b><progress max="100" value="'+(n?x.trust:state.career.trust??70)+'"></progress><p>'+(n?'За смену ≈ '+money(priceFor(n)):'Утром +'+money(workGrant()))+'</p>'+btn('desk:'+n,'Заявки · '+waiting,'action primary')+btn('mapSite:'+n,'Карта сети','action'):
        '<div class="forecast"><b>'+(pending&&next===n?'Поступило предложение':'Письмо на уровне '+c.level)+'</b><p>Контракт · '+money(c.fee)+' за смену</p><small>'+extraGroups[n].map(i=>specialistNodes[i][0]).join(' · ')+'</small></div>'+(pending&&next===n?btn('letter:'+n,'Открыть письмо','action primary'):''))+'</div></section>'
    }).join('')+'</div><div class="frame advice"><b>Как оплачиваются контракты</b><p>Оплата поступает вечером с учётом времени подключения. От 90% доверия — 125% ставки, от 70% — 100%, от 40% — 85%, от 20% — 60%. Ниже 20% выплаты замораживаются до восстановления доверия. Решай заявки, избегай прорывов и просрочек.</p></div></section>'
}
function prepView(){
  return '<div class="frame prepare"><div><small>Смена '+state.day+' завершена · далее '+calendar(state.day+1).weekday+' '+calendar(state.day+1).date+'</small><h2>Подготовка к смене '+(state.day+1)+'</h2><p>Личный счёт · '+money(state.career.cash)+'　 Отдел · '+money(available())+'　 Очки · '+state.career.points+'</p></div>'+btn('beginShift','Начать следующую смену','primary')+'</div>'
}
function groupAction(a,arg){
  const n=+arg;
  if(a==='beginShift'&&state.prep){state.prep=false;nextDay();return true}
  if(state.prep&&!['pane','learn','buy','hire','shift','policy','ladder','refill','close','territory','workinfo','settings','reset','fresh','music','help','art'].includes(a))return true;
  if(a==='manage'){tab='career';careerPane='staff';render()}
  else if(a==='pickSite'||a==='desk'||a==='mapSite'){
    if(a==='desk')tab='tickets';if(a==='mapSite')tab='network';
    if(n>=0)switchSite(n);if(tab==='tickets')state.filterSite=n;
    mode='main';update()
  }else if(a==='letter')letter(n);
  else if(a==='plan')planSite(n);
  else if(a==='defer'){state.letters[n]='later';dlg.close();update()}
  else if(a==='sign'){dlg.close();sign(n)}
  else if(a==='territory'){
    const [i,k]=arg.split(',').map(Number),w=state.career.staff[i];
    if(w&&k>=-1&&k<countSites()){w.zone=k;if(w.job&&k>=0&&tenant(ticketByNo(w.job.n))!==k&&ticketByNo(w.job.n)?.owner==null)w.job=null;update()}
  }else return false;
  return true
}

// Low-resolution panoramas are shared by the portfolio and the live board.
const skylines=[];
function districtArt(n){return '<canvas data-city="'+n+'" width="320" height="112" aria-label="'+companies[n].tag+'"></canvas>'}
function district(n){
  if(skylines[n])return skylines[n];
  const canvas=document.createElement('canvas');canvas.width=320;canvas.height=112;
  const c=canvas.getContext('2d'),colors=[['#2c225e','#b575e8','#ffb8a5','#795cba','#30275c','#171935','#ffc784'],['#102d4a','#2685a4','#78efdd','#397493','#203f63','#0e203e','#6bffdf'],['#40214b','#ce565e','#ffbd6d','#944856','#532844','#261936','#ffbd59']][n];
  const [a,b,h,far,mid,dark,lit]=colors;
  const box=(x,y,w,z,color)=>{c.fillStyle=color;c.fillRect(x,y,w,z)};
  let seed=585+n;const rng=m=>Math.floor((seed=seed*16807%2147483647)/2147483647*m);
  const sky=c.createLinearGradient(0,0,0,85);sky.addColorStop(0,a);sky.addColorStop(.63,b);sky.addColorStop(1,h);box(0,0,320,112,sky);
  for(let i=0;i<78;i++)box(rng(320),rng(46),1,1,'#ffefe9ac');
  for(let y=-20;y<=20;y++){const r=Math.round(Math.sqrt(400-y*y));if(y<5||y%4)box(247-r,36+y,r*2,1,'#fff0bb')}
  for(let i=0;i<16;i++)box(rng(310),15+rng(44),rng(38)+6,2,'#fff1fc27');
  for(let x=0;x<320;){let w=8+rng(21),y=45+rng(26);box(x,y,w,82-y,far);box(x+3,y-4,w-7,4,far);x+=w+2}
  const tower=(x,y,w)=>{
    box(x,y,w,103-y,mid);box(x+3,y-3,w-7,4,dark);box(x+4,y-12,1,11,dark);box(x+4,y-12,2,2,lit);box(x+w-6,y,6,103-y,dark);
    for(let i=x+3;i<x+w-7;i+=5)for(let j=y+5;j<96;j+=7)box(i,j,3,4,rng(5)?far:lit)
  };
  if(!n){
    for(const q of [[-5,56,35],[35,31,31],[72,46,26],[97,20,42],[143,39,35],[184,55,26],[277,39,36],[229,69,50]])tower(...q);
    box(95,21,44,3,'#b3edff');box(146,48,29,6,lit);box(146,55,29,2,lit);
    for(let x=0;x<320;x+=24){box(x,88,21,14,dark);box(x+5,91,9,3,'#ffabdb')}
  }else if(n===1){
    for(let x of [27,115]){
      box(x,29,6,65,dark);box(x-12,28,83,4,dark);box(x-12,24,17,8,mid);
      for(let j=0;j<20;j++){box(x+j*2,13+j,3,1,dark);box(x-j*.5|0,13+j,1,1,dark)}
      box(x+53,29,1,21,dark);box(x+52,47,3,4,lit)
    }
    for(let i=0;i<12;i++){const x=i%6*41-6,y=76-15*Math.floor(i/6);box(x,y,39,14,[mid,far,'#de8058'][i%3]);for(let k=3;k<38;k+=5)box(x+k,y+2,2,10,dark+'66')}
    box(0,91,320,21,dark);
    for(let x of [54,214]){
      box(x,67,48,26,'#eef5dc');box(x+2,70,44,5,'#4baaa7');box(x+49,74,16,19,'#ff9b52');box(x+55,76,9,7,dark);
      for(let k of [3,14,52]){box(x+k,89,9,9,'#101426');box(x+k+3,92,3,3,'#b7b8d7')}
    }
  }else{
    for(let x of [35,74,184]){
      box(x,23,12,59,mid);box(x+9,23,3,56,dark);for(let y of [26,35,44])box(x,y,12,4,'#ff9463');
      for(let i=0;i<4;i++)box(x+3+i*8,15-i*5,10+i*4,7,'#fde0ba55')
    }
    for(let x=0;x<320;x+=47){
      box(x,67,47,38,mid);for(let i=0;i<46;i+=2)box(x+i,67-i/2,2,i/2+1,mid);
      for(let i=0;i<7;i++)box(x+3+i*6,71,4,7,lit);box(x+10,84,25,18,dark)
    }
  }
  box(0,100,320,12,dark);box(0,102,320,2,mid);for(let x=0;x<320;x+=27)box(x,107,13,1,lit);
  skylines[n]=canvas;return canvas
}
function drawCards(){
  for(const canvas of document.querySelectorAll('[data-city]'))canvas.getContext('2d').drawImage(district(+canvas.dataset.city),0,0)
}
