const depts=[...new Set(people.map(p=>p.dept))];
const deptOf=i=>people[i].team??depts.indexOf(people[i].dept);
const members=d=>idsHere().filter(i=>deptOf(i)===d);
const two=n=>String(n).padStart(2,'0');
const pc=i=>'PC-'+two(i+1),sw=d=>'SW-'+two(d+1);
const port=i=>'P'+two(members(deptOf(i)).indexOf(i)+1);
const manualIds=['usb','loop','lan','keys','mouse'];
const pcIds=[...manualIds,...deskIds,'printer','quiet','monitor','time'];
const scope=(id,i)=>id==='loop'?'d'+deptOf(i):(pcIds.includes(id)||cases[id].sys===8)?'p'+i:'s'+cases[id].sys;
const faultName=id=>id==='share'?'dns':id;
const same=(q,id,i)=>tenant(q)===companyOf(i)&&faultName(q.id)===faultName(id)&&scope(q.id,q.who)===scope(id,i);
const fault=(id,i)=>state.queue.find(q=>same(q,id,i));
const atPC=i=>state.queue.filter(q=>q.who===i&&pcIds.includes(q.id)&&q.id!=='loop');
const loopIn=d=>fault('loop',members(d)[0]);
const statusOf=i=>fault('lan',i)?'red':loopIn(deptOf(i))||atPC(i).length?'amber':'';
const labelOf=i=>disconnected('p'+i)?'Нет связи':dropping('p'+i)?'Потери пакетов':'В сети';
const deskControls={
 mic:['Вход звонка','Выбрать гарнитуру','Микрофон камеры','Гарнитура'],
 pdf:['Печать в приложении','Выбрать офисный принтер','Print to PDF','Офисный принтер'],
 scroll:['Scroll Lock','Выключить','Включён','Выключен'],
 filter:['Заказы','Сбросить фильтр','Статус «Закрыт»','Все статусы'],
 camera:['Шторка камеры','Попросить открыть','Закрыта','Открыта'],
 zoom:['Масштаб портала','Вернуть 100%','250%','100%']
};
const controls={cycle:['Принтер L2','Перезапустить принтер L2','',''],
...Object.fromEntries(deskIds.map(id=>[id,[...deskControls[id].slice(0,2),'','']])),
lan:['Ethernet','Подключить','Отключить','Кабель отдохнул. Сотрудник уже идёт к тебе пешком — по сети не получилось.'],
keys:['USB 1 · Клавиатура','Подключить','Отключить','Пришло голосовое сообщение на четыре минуты. Раньше это было одно слово.'],
mouse:['USB 2 · Мышь','Подключить','Отключить','Курсор остался на месте. Пользователь двигает коврик.'],
usb:['USB 4 · «Премия»','Извлечь','',''],
monitor:['Второй монитор','Выбрать HDMI 1','Выбрать DP','Ты создал идеальный чёрный фон. Отдел дизайна просит вернуть картинку.'],
quiet:['Вывод звука','На гарнитуру','На монитор','Переговоры перешли на язык жестов. Динамики в мониторе так и не появились.'],
printer:['Локальная печать','Убрать дубли и запустить','На паузу','Принтер впервые успел остыть. Клиент у стойки — нет.'],
time:['Часы домена','Синхронизировать','',''],
dns:['Служба DNS','Запустить','Остановить','Имена исчезли. В бухгалтерии уже спрашивают, обязательно ли теперь звать коллег по IP.'],
wifi:['Питание PoE','Включить','Выключить','Участники встречи наконец посмотрели друг другу в глаза. Требуют вернуть Wi-Fi.'],
loop:['Перемычка','Снять кабель','',''],
session:['Сеансы 1С','Закрыть зависший сеанс','',''],
quota:['Квота пользователя','Расширить до 15 ГБ','',''],
lock:['Блокировка таблицы','Снять блокировку','',''],
mail:['Письмо с вложением','Заменить вложение ссылкой','',''],
backup:['Хранилище копий','Расширить и проверить','',''],
queue:['Серверная очередь','Снять повреждённое задание','','']
};
let focus='s0',branch=0;
function locate(key){
noc.nodes();
if(key[0]==='p')switchSite(companyOf(+key.slice(1)));
focus=key;let n=+key.slice(1);
if(key[0]==='p')branch=deptOf(n);
if(key[0]==='d')branch=n;
tab='network';mode='main';render();
$('#inspect').scrollIntoView({block:'start'})
}
function control(id,i,description,normal){
let q=fault(id,i),[label,on,off]=controls[id],word=q?on:off;
const pending=state.job&&state.job.id===id&&same({id,who:i},state.job.id,state.job.who);
return '<div class="device "><div><b>'+label+'</b><small>'+(q?description:normal)+'</small></div>'+(word?(pending?'<small>В работе</small>':btn('wire:'+id+'-'+i,word,'switch',word+' · '+jobMinutes(duration(id),q)+' мин')):'')+'</div>'
}
function related(qs){
return qs.map(q=>btn('sel:'+q.n,ic('tickets',15)+'№'+q.n+' · '+ticketTitle(q),'link')).join('')
}
function pcPanel(i){
const p=people[i],d=deptOf(i),l=loopIn(d);
return '<div class="person">'+ava(i)+'<div><h2>'+pc(i)+'</h2><small>'+p.name+' · '+p.dept+'</small></div></div>'+
'<div class="netmeta">'+firm().domain+' · '+addr('p'+i)+' · '+labelOf(i)+'</div>'+
inspectBar()+opMenu('p'+i)+
'<div class="devHead">Сеть и домен</div>'+
btn('node:d'+d,ic('network',17)+sw(d)+' · '+port(i)+' · '+'К портам отдела'+ic('arrow',15),'uplink')+
control('lan',i,'Кабель отключён','1 Гбит/с · '+port(i))+
control('time',i,'Расхождение +19 мин','Синхронизированы с DC-01')+
'<div class="devHead">Подключённые устройства</div>'+
control('keys',i,'Нет устройства','Подключена · штатная')+control('mouse',i,'Нет устройства','Подключена · штатная')+
'<div class="device"><div><b>USB 3 · Гарнитура</b><small>Подключена · штатная</small></div></div>'+
(fault('usb',i)?control('usb',i,'Накопитель · 32 ГБ · № U74',''):'<div class="device"><div><b>USB 4</b><small>Свободен</small></div></div>')+
'<div class="devHead">Настройки рабочего места</div>'+
control('monitor',i,'Вход DP · кабель HDMI 1','HDMI 1 · есть сигнал')+
control('quiet',i,'Монитор без динамиков','USB-гарнитура')+control('printer',i,'На паузе · 3 копии','Очередь активна')+
'<details class="operations"><summary>Звонки и офисные программы</summary>'+deskIds.map(id=>control(id,i,...deskControls[id].slice(2))).join('')+'</details>'
}
function deptPanel(d){
const l=loopIn(d),ids=members(d),a=l?.ports||[10,11],ports=site()?16:12;
let html='<h2>'+sw(d)+' · '+siteDepts[site()][d]+'</h2><div class="netmeta">'+ports+' портов · 1 Гбит/с</div>'+inspectBar()+
'<div class="devHead">Порты коммутатора</div><div class="portgrid">';
for(let j=1;j<=ports;j++){
let i=ids[j-1],loop=l&&a.includes(j),off=i!==undefined&&fault('lan',i);
let to=j===ports?'CORE':loop?'Линия':i!==undefined?pc(i):'—';
html+=btn(loop?'cable:'+l.n+'-'+j:j===ports?'node:s0':i!==undefined?'node:p'+i:'empty','<i></i><b>P'+two(j)+'</b><small>'+to+'</small>','socket')}
html+='</div><p class="sub">Снизу указан сосед порта. P'+ports+' ведёт к ядру сети.</p>';
return html+'<div class="devHead">Линии рабочих мест</div>'+ids.map(i=>'<div class="device"><div><b>'+port(i)+' → '+pc(i)+'</b><small>'+people[i].name+'</small></div>'+btn('wire:lan-'+i,fault('lan',i)?'Подключить':'Отключить','switch')+'</div>').join('')
}
function serviceTickets(n){return localQueue().filter(q=>scope(q.id,q.who)==='s'+n)}
function servicePanel(n){
const [code,name,desc]=nodes[n];
let html='<h2>'+code+' · '+name+'</h2><div class="netmeta">'+addr('s'+n)+' · '+desc+'</div>'+dc.link(n)+inspectBar();
if(noc.down('s'+n))return html+'<div class="report note">Нет маршрута.</div>'+btn('ops:map','Открыть конструктор','action');
if(dc.blocked('s'+n))return html+'<div class="report note">Хост отключён. Проверь серверную.</div>';
html+=jobPanel('s'+n)+opMenu('s'+n);
if(n===0)return html+'<div class="devHead">Линии до отделов</div>'+siteDepts[site()].map((dept,d)=>btn('node:d'+d,sw(d)+' · '+dept+ic('arrow',15),'uplink')).join('');
if(n===1)html+=control('dns',firm().start,'Остановлена','Запущена');
if(n===5)html+=control('wifi',firm().start+7,'Отключено','Включено');
const extras={2:['session'],3:['quota','lock'],4:['queue','cycle'],6:['mail'],7:['backup']};
if(extras[n])html+='<div class="devHead">Обслуживание запросов</div>'+extras[n].map(id=>btn('legacy:'+id,controls[id][1],'action')).join('');
return html
}
function led(status){return '<span class="led '+status+'"></span>'}
function mapNode(key,icon,title,sub,status){
return btn('node:'+key,'<span>'+motion.model(key)+'</span><b>'+title+'</b><small>'+sub+'</small>','unit'+(focus===key?' picked':''))
}
function networkView(){
let type=focus[0],n=+focus.slice(1);
let inspect=type==='p'?pcPanel(n):type==='d'?deptPanel(n):servicePanel(n);
return '<div class="mapdesk"><section class="frame topology"><div class="netTraces" aria-hidden="true"></div><div class="listCap"><h2>Карта сети</h2><span>'+firm().domain+' · '+firm().size+' ПК</span></div>'+
'<div class="sub">Выбери узел для осмотра, пинга и чтения логов.</div>' +
'<div class="rootnode">'+btn('node:s0',motion.model('s0')+'CORE · Ядро сети','rootbtn')+'</div>'+
'<div class="busrow servers">'+[1,2,9,3,4,5,6,7].map(j=>mapNode('s'+j,'server',nodes[j][0],'')).join('')+'</div>'+
(site()?'<div class="devHead">Сервисы · '+firm().tag+'</div><div class="siteRow">'+specialKeys().map(j=>mapNode('s'+j,'server',nodes[j][0],nodes[j][1])).join('')+'</div>':'')+
'<div class="devHead">Коммутаторы отделов</div><div class="busrow switches">'+siteDepts[site()].map((d,k)=>mapNode('d'+k,'network',sw(k),d)).join('')+'</div>'+
'<div class="devHead">Доменные ПК · '+siteDepts[site()][branch]+' · '+sw(branch)+'</div><div class="pcrow" style="--count:'+members(branch).length+';--slot:'+branch+'">'+members(branch).map(i=>mapNode('p'+i,'pc',pc(i),people[i].name.split(' ')[1])).join('')+'</div>'+
'<div class="finder"><label for="host">Открыть любой ПК</label><select id="host"><option value="">Выбери сотрудника</option>'+idsHere().map(i=>'<option value="p'+i+'">'+pc(i)+' · '+people[i].name+'</option>').join('')+'</select></div></section><aside id="inspect" class="frame">'+inspect+'</aside></div>'
}
function requestWire(id,i){
if(mailBlocked(id))return tell(mailWait);
if(state.job)return tell('Сначала заверши текущую работу кнопкой «Дальше»');
const q=fault(id,i),[name,on,off]=controls[id],act=q?on:off;
if(!act)return;
const host=scope(id,i),node=host[0]==='p'?pc(i):host[0]==='d'?sw(deptOf(i)):nodes[cases[id].sys][0];
modal(node+' · '+name,(['lan','keys','mouse','usb'].includes(id)?motion.cable(id!=='usb'&&!!q,id):'')+'<p>'+act+' · '+jobMinutes(duration(id),q)+' мин</p><p class="sub">Изменение вступит в силу после завершения работы.</p>'+btn('apply:'+id+'-'+i,ic('tool',17)+act,'action primary')+btn('close','Отмена','action'))
}
function networkAction(a,arg){
if(a==='node')locate(arg);
if(a==='waitUnit'){
  while(state.job?.kind==='daemon'&&state.min<540&&!state.burst&&!dlg.open)jump();
  return
}
if(a==='unit'&&units[arg]){
  if(state.min>=540)return tell('Смена завершена');
  const msg=serviceJob(arg,stopped(arg)?'start':'restart');
  tell(msg.split('\n')[0])
}
if(a==='legacy'){
const q=localQueue().find(x=>x.id===arg);
if(q)requestWire(arg,q.who);else tell('Нет подходящих объектов для этой операции')
}
if(a==='empty')tell('Порт свободен');
if(a==='cable'){
let [n,j]=arg.split('-').map(Number),q=state.queue.find(x=>x.n===n);
if(q&&q.ports.includes(j)){if(state.job)return tell('Сначала заверши работу');modal(sw(deptOf(q.who))+' · P'+two(j),motion.cable(false)+'<p>Сосед — этот же коммутатор, P'+two(q.ports.find(z=>z!==j))+'.</p>'+btn('apply:loop-'+q.who,'Снять кабель · '+jobMinutes(duration('loop'),q)+' мин','action primary')+btn('close','Назад','action'))}
}
if(a==='probe'){
if(state.job)return tell('Сначала заверши текущую работу');
state.sel=+arg;act('test')
}
if(a==='wire'||a==='apply'){
let [id,who]=arg.split('-'),i=+who;
if(a==='wire')requestWire(id,i);
else{dlg.close();const q=fault(id,i);startJob({kind:'wire',id,who:i,n:q?.n||0,label:controls[id][q?1:2]+' · '+controls[id][0]},duration(id))}
}
}
