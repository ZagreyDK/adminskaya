const depts=[...new Set(people.map(p=>p.dept))];
const deptOf=i=>depts.indexOf(people[i].dept);
const members=d=>people.map((_,i)=>i).filter(i=>deptOf(i)===d);
const two=n=>String(n).padStart(2,'0');
const pc=i=>'PC-'+two(i+1),sw=d=>'SW-'+two(d+1);
const port=i=>'P'+two(members(deptOf(i)).indexOf(i)+1);
const manualIds=['usb','loop','lan','keys','mouse'];
const pcIds=[...manualIds,'printer','quiet','monitor','time'];
const scope=(id,i)=>id==='loop'?'d'+deptOf(i):pcIds.includes(id)?'p'+i:'s'+cases[id].sys;
const faultName=id=>id==='share'?'dns':id;
const same=(q,id,i)=>faultName(q.id)===faultName(id)&&scope(q.id,q.who)===scope(id,i);
const fault=(id,i)=>state.queue.find(q=>same(q,id,i));
const atPC=i=>state.queue.filter(q=>q.who===i&&pcIds.includes(q.id)&&q.id!=='loop');
const loopIn=d=>fault('loop',members(d)[0]);
const statusOf=i=>fault('lan',i)?'red':loopIn(deptOf(i))||atPC(i).length?'amber':'';
const labelOf=i=>fault('lan',i)?'Нет линка':loopIn(deptOf(i))?'Потери пакетов':'В сети';
const controls={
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
let focus='p3',branch=deptOf(3);
function locate(key){
focus=key;let n=+key.slice(1);
if(key[0]==='p')branch=deptOf(n);
if(key[0]==='d')branch=n;
tab='network';mode='main';render();
$('#inspect').scrollIntoView({block:'start'})
}
function control(id,i,description,normal){
let q=fault(id,i),[label,on,off]=controls[id],word=q?on:off;
const pending=state.job&&state.job.id===id&&same({id,who:i},state.job.id,state.job.who);
return '<div class="device '+(q?'issue':'')+'"><div><b>'+label+'</b><small>'+(q?description:normal)+'</small></div>'+(word?(pending?'<small>В работе</small>':btn('wire:'+id+'-'+i,word,'switch',word+' · '+duration(id)+' мин')):'')+'</div>'
}
function related(qs){
return qs.map(q=>btn('sel:'+q.n,ic('tickets',15)+'№'+q.n+' · '+cases[q.id].title,'link')).join('')
}
function pcPanel(i){
const p=people[i],d=deptOf(i),l=loopIn(d);
return '<div class="person">'+ava(i)+'<div><h2>'+pc(i)+'</h2><small>'+p.name+' · '+p.dept+'</small></div></div>'+
'<div class="netmeta">office.test · 192.0.2.'+(50+i)+' · '+labelOf(i)+'</div>'+
related(state.queue.filter(q=>q.who===i))+
'<div class="devHead">Сеть и домен</div>'+
btn('node:d'+d,ic('network',17)+sw(d)+' · '+port(i)+' · '+(l?'Потери пакетов':'К портам отдела')+ic('arrow',15),'uplink')+
(l&&l.who===i?'<div class="report warn">Под столом лишний кабель с двумя концами в '+sw(d)+'. Проверь панель портов.</div>':'')+
control('lan',i,'Кабель отключён','1 Гбит/с · '+port(i))+
control('time',i,'Расхождение +19 мин','Синхронизированы с DC-01')+
'<div class="devHead">Подключённые устройства</div>'+
control('keys',i,'Нет устройства','Подключена · штатная')+control('mouse',i,'Нет устройства','Подключена · штатная')+
'<div class="device"><div><b>USB 3 · Гарнитура</b><small>Подключена · штатная</small></div></div>'+
(fault('usb',i)?control('usb',i,'32 ГБ · нет в реестре выдачи',''):'<div class="device"><div><b>USB 4</b><small>Свободен</small></div></div>')+
'<div class="devHead">Настройки рабочего места</div>'+
control('monitor',i,'Вход DP · кабель HDMI 1','HDMI 1 · есть сигнал')+
control('quiet',i,'Монитор без динамиков','USB-гарнитура')+control('printer',i,'На паузе · 3 копии','Очередь активна')
}
function deptPanel(d){
const l=loopIn(d),ids=members(d),a=l?.ports||[10,11];
let html='<h2>'+sw(d)+' · '+depts[d]+'</h2><div class="netmeta">'+(l?'Нагрузка 99% · кадры повторяются':'Нагрузка 12% · потерь нет')+'</div>'+related(l?[l]:[])+
'<div class="devHead">Порты коммутатора</div><div class="portgrid">';
for(let j=1;j<=12;j++){
let i=ids[j-1],loop=l&&a.includes(j),off=i!==undefined&&fault('lan',i);
let to=j===12?'CORE':loop?'P'+two(a.find(x=>x!==j)):i!==undefined?pc(i):'—';
html+=btn(loop?'cable:'+l.n+'-'+j:j===12?'node:s0':i!==undefined?'node:p'+i:'empty','<i></i><b>P'+two(j)+'</b><small>'+to+'</small>','socket '+(loop?'storm':off?'disconnected':to==='—'?'vacant':''))}
html+='</div><p class="sub">Снизу указан сосед порта. P12 ведёт к ядру сети.</p>';
if(l)html+='<div class="report warn">Порты P'+two(a[0])+' и P'+two(a[1])+' · 84 200 кадров/с. Кабель у '+pc(l.who)+'.</div>';
return html+'<div class="devHead">Линии рабочих мест</div>'+ids.map(i=>'<div class="device"><div><b>'+port(i)+' → '+pc(i)+'</b><small>'+people[i].name+'</small></div>'+btn('wire:lan-'+i,fault('lan',i)?'Подключить':'Отключить','switch')+'</div>').join('')
}
function serviceTickets(n){return state.queue.filter(q=>scope(q.id,q.who)==='s'+n)}
function servicePanel(n){
let [code,name,desc]=nodes[n],qs=serviceTickets(n);
let html='<h2>'+code+' · '+name+'</h2><div class="netmeta">'+desc+'</div>';
if(n===0)return html+'<div class="devHead">Линии до отделов</div>'+depts.map((dept,d)=>btn('node:d'+d,led(loopIn(d)?'amber':'')+sw(d)+' · '+dept+ic('arrow',15),'uplink')).join('');
if(n===1)html+=control('dns',0,'Остановлена','Запущена');
if(n===5)html+=control('wifi',7,'Отключено','Включено');
if(!qs.length)html+='<div class="report note">'+ic('check',16)+'Нет активных сбоев</div>';
for(let q of qs){
let a=cases[q.id];html+=related([q])+'<p class="sub">'+people[q.who].name+' · '+pc(q.who)+'</p>';
if(q.checked)html+='<div class="report note">'+a.obs+'</div>';
if(!['dns','share','wifi'].includes(q.id))html+=q.checked?control(q.id,q.who,'Требует внимания',''):btn('probe:'+q.n,ic('glass',16)+a.test+mins(5),'action')
}
return html
}
function led(status){return '<span class="led '+status+'"></span>'}
function mapNode(key,icon,title,sub,status){
return btn('node:'+key,'<span>'+ic(icon,17)+led(status)+'</span><b>'+title+'</b><small>'+sub+'</small>','unit'+(focus===key?' picked':''))
}
function networkView(){
let type=focus[0],n=+focus.slice(1);
let inspect=type==='p'?pcPanel(n):type==='d'?deptPanel(n):servicePanel(n);
return '<div class="mapdesk"><section class="frame topology"><div class="listCap"><h2>Карта сети</h2><span>office.test · 30 ПК</span></div>'+
'<div class="legend">'+led('')+'В сети '+led('amber')+'Проверить '+led('red')+'Нет связи</div>'+
'<div class="rootnode">'+btn('node:s0',ic('network',18)+'CORE · Ядро сети','rootbtn')+'</div>'+
'<div class="busrow servers">'+nodes.slice(1,8).map(([code],j)=>mapNode('s'+(j+1),'server',code,'',serviceTickets(j+1).length?'amber':'')).join('')+'</div>'+
'<div class="devHead">Коммутаторы отделов</div><div class="busrow switches">'+depts.map((d,k)=>mapNode('d'+k,'network',sw(k),d,loopIn(k)?'amber':members(k).some(i=>statusOf(i))?'amber':'')).join('')+'</div>'+
'<div class="devHead">Доменные ПК · '+depts[branch]+' · '+sw(branch)+'</div><div class="pcrow" style="--count:'+members(branch).length+';--slot:'+branch+'">'+members(branch).map(i=>mapNode('p'+i,'pc',pc(i),people[i].name.split(' ')[1],statusOf(i))).join('')+'</div>'+
'<div class="finder"><label for="host">Открыть любой ПК</label><select id="host"><option value="">Выбери сотрудника</option>'+people.map((p,i)=>'<option value="p'+i+'">'+pc(i)+' · '+p.name+'</option>').join('')+'</select></div></section><aside id="inspect" class="frame">'+inspect+'</aside></div>'
}
function requestWire(id,i){
if(state.job)return tell('Сначала заверши текущую работу кнопкой «Дальше»');
const q=fault(id,i),[name,on,off]=controls[id],act=q?on:off;
if(!act)return;
const host=scope(id,i),node=host[0]==='p'?pc(i):host[0]==='d'?sw(deptOf(i)):nodes[cases[id].sys][0];
modal(node+' · '+name,'<p>'+act+' · '+duration(id)+' мин</p><p class="sub">Изменение вступит в силу после завершения работы.</p>'+btn('apply:'+id+'-'+i,ic('tool',17)+act,'action primary')+btn('close','Отмена','action'))
}
function networkAction(a,arg){
if(a==='node')locate(arg);
if(a==='empty')tell('Порт свободен');
if(a==='cable'){
let [n,j]=arg.split('-').map(Number),q=state.queue.find(x=>x.n===n);
if(q&&q.ports.includes(j))requestWire('loop',q.who)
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
