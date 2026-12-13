function hostsHere(){
  return [...[0,1,2,3,4,5,6,7,9,...specialKeys()].map(n=>'s'+n),...depts.map((_,i)=>'d'+i),...idsHere().map(i=>'p'+i)]
}
const allHosts=[...Array.from({length:10},(_,i)=>'s'+i).filter(x=>x!=='s8'),...depts.map((_,i)=>'d'+i),...people.map((_,i)=>'p'+i)];
function addr(key){return firm().net+({p:50,d:30,s:10}[key[0]]+(+key.slice(1))-(key[0]==='p'?firm().start:0))}
let src='s0',dst='s2',tool='name',results=[];
const tests={name:'Ping · имя',ip:'Ping · IP',dns:'DNS',path:'Путь',services:'Службы',logs:'Логи'};
function has(id,k=100,host=null){return localQueue().some(q=>q.id===id&&q.step<k&&(!host||host==='p'+q.who))}
function recordHost(host,text){
state.events.unshift({site:site(),host,text,time:clock(state.min),day:state.day});if(state.events.length>200)state.events.pop()
}
function disconnected(k){
if(noc.down(k)||dc.blocked(k))return true;
if(k==='s5'&&has('wifi'))return true;
return k[0]==='p'&&(fault('lan',+k.slice(1))||has('nic',2,k)||has('wreck',1,k))
}
function deptKey(k){return k[0]==='p'?'d'+deptOf(+k.slice(1)):k[0]==='d'?k:''}
function dropping(k){if(noc.loss(k))return true;const d=deptKey(k);return d&&loopIn(+d.slice(1))||has('ipdup',1,k)}
function lookup(k){return (noc.down('s1')||dc.blocked('s1')||has('dns')||has('share'))?null:k==='s3'&&has('stale',2)?firm().net+'201':addr(k)}
const logText={...deskLogs,cycle:'PRINT · L2 · нет отклика от панели · последнее задание не принято',
dns:'DNS Server · служба остановлена · нет ответа на запросы зоны office.test',
share:'DNS Client · FS-01 · время ожидания истекло',
printer:'Spooler · LOCAL · 3 задания, paused',
session:'1С · занята лицензия · сеанс disconnected',
lock:'SMB · Итоги.xlsx · файл занят завершённым сеансом',
queue:'Spooler · job 1 · PDF parse error · 8 waiting',
wifi:'PoE · административное состояние порта AP-01 off',
mail:'SMTP · 552 · сообщение 84 МБ, предел 25 МБ',
backup:'Repository · недостаточно места · 2 ГБ свободно, требуется 18',
quiet:'Audio · выход HDMI, приёмник без динамиков',
quota:'FSRM · личный лимит 10 ГБ · использовано 10 ГБ',
monitor:'Display · выбран DP, обнаружен HDMI 1',
time:'Kerberos · отклонение времени клиента +19 мин',
usb:'PnP · USB 4 · Mass Storage 32 GB · инвентарный номер отсутствует',
lan:'Ethernet · link down',keys:'HID · USB 1 disconnected',mouse:'HID · USB 2 disconnected'
};
function evidence(key){
let rows=[];
for(const q of localQueue()){
if(q.id==='rack'||noc.major(q))continue;
let t=q.changed||q.time;
if(mailBlocked(q.id)){
  if(key==='p'+q.who)rows.push(clock(state.min)+'  Клиент · MAIL · соединение отклонено, письмо осталось в исходящих');
  continue
}
if(labs[q.id]){
if(key==='s7'&&q.id==='restorefile')rows.push(t+'  FS-01 · Смета.xlsx · вчера 16:40 · проверенная копия · доступно восстановление отдельных файлов');
if(key==='p'+q.who&&clientLog[q.id])rows.push(q.time+'  '+clientLog[q.id]);
for(let [host,v] of entries(q))if(host===key)rows.push(t+'  '+v);
continue
}
if(q.id==='loop'){
const d=deptOf(q.who);
if(key==='d'+d)rows.push(t+'  MAC flapping · '+q.ports.map(j=>'P'+two(j)).join(' ↔ ')+' · broadcast 84 200 кадр/с');
if(key[0]==='p'&&deptOf(+key.slice(1))===d)rows.push(t+'  Ethernet · повтор кадров, скачки задержки');
continue
}
if(key===scope(q.id,q.who)&&q.id!=='share')rows.push(t+'  '+logText[q.id]);
if(q.id==='share'&&key==='s1'&&!has('dns'))rows.push(t+'  '+logText.dns);
if(key==='p'+q.who&&!pcIds.includes(q.id))rows.push(t+'  '+(q.id==='dns'?'APP-01 · имя не разрешено':q.id==='share'?logText.share:'Клиент · повтор обращения к '+nodes[cases[q.id].sys][0]));
if(q.id==='lan'&&key==='d'+deptOf(q.who))rows.push(t+'  '+port(q.who)+' · link down');
if(q.id==='wifi'&&key==='s0')rows.push(t+'  AP-01 · PoE off')
}
if(noc.trace(key))rows.push(noc.trace(key));
return rows.map(line=>line.replaceAll('office.test',firm().domain).replaceAll('192.0.2.',firm().net))
}
function hostLog(k){
if(noc.down(k))return 'Нет маршрута. Проверь конструктор.';
if(dc.blocked(k))return 'Нет связи с узлом. Проверь серверную.';
const journal=state.events.filter(r=>(r.site??0)===site()&&r.host===k).slice(0,8).map(r=>'Д'+r.day+' '+r.time+'  '+r.text);
return ['СОБЫТИЯ · '+stationName(k),'08:44  Загрузка конфигурации OK','08:56  Системный журнал подключён',...journal.reverse(),'','ТЕКУЩИЕ ЗАПИСИ',...(evidence(k).length?evidence(k):['Новых ошибок нет'])].join('\n')
}
function serviceReport(k){
if(noc.down(k))return 'Нет маршрута. Проверь конструктор.';
if(dc.blocked(k))return 'Нет связи с узлом. Проверь серверную.';
const data={
s0:'Ядро · 7 коммутаторов · AP-01 '+(has('wifi')?'без питания':'PoE on'),
s1:'Каталог · запущен / DNS · '+(lookup('s1')?'отвечает':'остановлен'),
s2:'Приложение · '+(has('deploy',3)?'HTTP 503':has('deploy',4)?'обслуживание':'HTTP 200')+' / запись в БД · '+(stopped('s9')||has('tx',3)||has('walfull',3)?'недоступна':'доступна'),
s3:'SMB · работает / свободно 240 ГБ',
s4:'Spooler · '+(has('queue')?'очередь заблокирована':'запущен'),
s5:'Wi-Fi · '+(has('wifi')?'нет питания':'работает'),
s6:'SMTP · '+(has('tls',2)?'TLS error':'готов'),
s7:'Репозиторий · '+(has('linux',2)?'точка монтирования пуста':has('backup')?'2 ГБ свободно':'доступен'),
s9:'SQL · '+(has('walfull',3)?'только чтение':has('tx',2)?'ожидание блокировок':'отвечает')
};
return [stopped(k)&&k!=='s1'?units[k][0]+' · inactive (dead)':data[k]||units[k]?.[1]&&units[k][0]+' · active (running)'||(k[0]==='d'?'Коммутатор · '+(site()?16:12)+' портов · '+(dropping(k)?'99%':'12%'):'Рабочая станция · '+(disconnected(k)?'отключена':'доступна')), ...evidence(k)].join('\n')
}
function networkPath(a,b){return a===b?[a]:[...new Set([a,deptKey(a),deptKey(a)&&deptKey(a)===deptKey(b)?'':'s0',deptKey(b),b].filter(Boolean))]}
function probe(a,b,how,trace){
const title=stationName(b),ip=addr(b),resolved=lookup(b);
if(how==='logs')return hostLog(b);
if(how==='services')return serviceReport(b);
if(a!==b&&disconnected(a))return stationName(a)+' · интерфейс не отвечает. Исходящий трафик отсутствует.';
if(how==='dns')return 'DNS · DC-01 · '+addr('s1')+'\n'+title+'.'+firm().domain+' · '+(resolved?'A '+resolved:'сервер не ответил за 2 с');
if(how==='name'&&!resolved)return 'Не удалось определить адрес '+title+'.'+firm().domain+'. ICMP не отправлялся.';
const bad=a!==b&&disconnected(b),loss=a!==b&&(dropping(a)||dropping(b)),wrong=how==='name'&&resolved!==ip;
if(how==='path'){
const stations=networkPath(a,b),flags=stations.map(k=>disconnected(k)?'fail':dropping(k)?'loss':'ok');
if(trace)Object.assign(trace,{chain:stations,flags});
return 'Физический путь · инвентаризация\n'+stations.map((k,i)=>two(i+1)+'   '+stationName(k)+'   '+(flags[i]==='fail'?'линк отсутствует':flags[i]==='loss'?'нестабильно':'линк есть')).join('\n')+noc.route(b)
}
if(trace)Object.assign(trace,{chain:[a,wrong?null:b],oldAddress:wrong?resolved:'',acks:[]});
let miss=0,rows=[];
for(let i=0;i<4;i++){const out=bad||loss&&(i===1||i===3);if(out)miss++;if(trace)trace.acks.push(!out);
rows.push('  '+(i+1)+'   '+(out?'Превышено время ожидания':(wrong?'старый FS-01':(has('ipdup',1,b)?'другой MAC':title))+'   '+(a===b?0:loss?136+17*i:1+i%2)+' мс'))}
return 'ICMP · '+(how==='name'?resolved:ip)+' · 32 байта\n'+rows.join('\n')+'\nОтветов '+(4-miss)+'/4 · потери '+(miss*25)+'%'
}
function options(k){return hostsHere().map(z=>'<option value="'+z+'" '+(z===k?'selected':'')+'>'+stationName(z)+' · '+addr(z)+(z[0]==='p'?' · '+people[+z.slice(1)].name:'')+'</option>').join('')}
function diagView(){
return '<div class="lab frame"><div class="listCap"><h2>Диагностика сети</h2>'+btn('node:'+dst,ic('network',17)+'К узлу '+stationName(dst),'hint')+'</div><div class="endpoints"><label>Откуда<select id="source">'+options(src)+'</select></label>'+btn('reverse','⇄','square','Поменять местами')+'<label>Куда<select id="dest">'+options(dst)+'</select></label></div><div class="checks">'+Object.keys(tests).map(k=>btn('testnet:'+k,tests[k],k===tool?'chosen':'')).join('')+'</div><div class="term"><div class="terminalBar">IT / '+firm().domain+' '+btn('clearlog','Очистить','plain')+'</div>'+motion.strip(results[0]?.trace)+'<div id="resultset">'+(results.map(x=>'<div class="run"><b>'+x.name+'</b><pre>'+x.body+'</pre></div>').join('')||'<p>Выбери проверку. Пинги по имени используют DNS. Путь показывает физические соединения. Логи и службы читаются локально на выбранном узле.</p>')+'</div></div><div class="sub">Снимки на момент проверки · последние 12 результатов. Все запросы выполняются внутри игры.</div></div>'
}
function runProbe(how){
tool=how;const trace={src,dst},body=probe(src,dst,how,trace);results.unshift({name:'Д'+state.day+' '+clock(state.min)+'  /  '+tests[how]+'  /  '+(['logs','services'].includes(how)?'':stationName(src)+' → ')+stationName(dst),body,trace});results.length=Math.min(12,results.length);tab='diag';render()
}
function diagnosticActions(a,arg){
if(a==='reverse'){[src,dst]=[dst,src];render()}
if(a==='clearlog'){results=[];render()}
if(a==='testnet')runProbe(arg);
if(a==='inspect'){src='s0';dst=focus;runProbe(arg);window.scrollTo(0,0)}
if(a==='frompc'){src='p'+arg;dst='s0';tool='ip';tab='diag';render();window.scrollTo(0,0)}
if(a==='op'){
if(state.job)return tell('Сначала заверши текущую работу');
if(arg==='recoverfile'){
if(!localQueue().some(q=>q.id==='restorefile'))return tell('Нет заявок на восстановление отдельного файла');
modal('Восстановить отдельный файл','<p>FS-01 · Смета.xlsx</p><div class="report note">Последняя копия до 17:00 · вчера, 16:40</div><p>Копия попадёт в папку «Восстановлено» на FS-01. Сегодняшний файл останется на месте.</p><p class="sub">Система сверит контрольную сумму и проверит доступ отдела. Останавливать задания не нужно.</p>'+btn('execute:recoverfile','Восстановить копию · '+opMinutes(arg,focus)+' мин','action primary')+btn('close','Отмена','action'));return
}
modal(stationName(focus),'<p>'+commands[arg][1]+' · '+opMinutes(arg,focus)+' мин</p>'+btn('execute:'+arg,'Выполнить','action primary')+btn('close','Отмена','action'))}
if(a==='execute'){dlg.close();runOp(arg)}
if(a==='catalog')catalog();
if(a==='challenge')newLab(arg)
}
function inspectBar(){
return '<div class="inspectbar">'+btn('inspect:ip','Ping IP')+btn('inspect:name','Ping по имени')+btn('inspect:logs','Логи')+btn('inspect:services','Службы')+btn('shellnode','SSH','', 'Вставить команду подключения в терминал')+'</div>'
}
const clientLog={
driver:'LABEL · задание принято PRINT · 1 страница, 0 байт полезного вывода',
printip:'L2 · задание принято PRINT · подтверждение от устройства не получено',
paper:'Драйвер печати Office-3 · ожидание оператора',
tx:'1С · операция записи не завершена за 90 с · APP-01 доступен',
walfull:'APP-01 · отказ при сохранении документа · данные доступны для чтения',
deploy:'Веб-клиент · APP-01 · ответ 503 при открытии новой сессии',
linux:'Отчёт мониторинга · BACKUP · объём архива меньше среднего более чем на 99%',
tls:'Письмо принято MAIL · подтверждение внешней доставки отсутствует',
stale:'SMB · FS-01 · перечень ресурсов изменился после переноса',
groups:'FS-01 · доступ к папке отдела отклонён, вход в домен успешен',
restorefile:'Сетевой ресурс FS-01 · файл изменён, размер 6 КБ'
};

