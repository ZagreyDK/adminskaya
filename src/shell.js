// Every target is a key in the simulated inventory. No command is passed to the OS.
const units={
s1:['named','DNS','bind9','dns','dns-server'],
s2:['nginx','Портал','app','app-server'],
s3:['smbd','Сетевые папки','samba','smb'],
s4:['cups','Печать','spooler','cupsd'],
s6:['postfix','Почтовый транспорт','smtp'],
s7:['backup-agent','Резервное копирование','backup','backupd'],
s9:['postgresql','База данных','postgres','sql']
};
const daemonMap={s2:['Не открывается портал','На портале сразу отказ в подключении. Даже страница входа не видна.'],s3:['Пропали сетевые диски','Компьютер сервера видит, а общие ресурсы не открываются.'],s4:['Все принтеры недоступны','Никто в офисе не может отправить документы в очередь.'],s6:['Не принимаются письма','Почтовый клиент не может соединиться с сервером отправки.'],s7:['Тишина в отчётах','Сегодня от агента копирования нет ни одного сообщения.'],s9:['База отвергает соединение','И склад, и продажи получают ошибку подключения к базе.']};
const unitFault=k=>k==='s1'?'dns':'offline'+k;
for(const [k,[title,msg]] of Object.entries(daemonMap)){
const id=unitFault(k),[unit,desc]=units[k],server=stationName(k);
add(id,+k.slice(1),2,title,msg,'У соседей та же история. Началось после сервисного окна.','Проверить клиент','Локальные настройки не менялись. Соединение с сервисом отклонено.','Запустить '+unit,'Служба '+unit+' на '+server+' была остановлена. Узел при этом отвечал на ICMP. После запуска проверь статус и журнал.','Подключись к '+server+' по SSH. Проверь systemctl status '+unit+' и журнал службы. Запусти её и проверь состояние ещё раз.');
manualIds.push(id);expertPool.push(id);
logText[id]=unit+'.service · stopped · запуск после обслуживания не выполнен';
}
function stopped(k){if(noc.down(k)||dc.blocked(k))return true;return k==='s1'?!lookup(k):!!units[k]&&has(unitFault(k))}
const mailWait='MAIL не принимает соединения. Повтори после запуска Postfix.';
const mailBlocked=(id,n=site())=>(id==='mail'||id==='tls')&&atSite(n,()=>stopped('s6'));
function unitMatch(k,s){
let alias=s.toLowerCase().replace(/\.service$/,'');
return units[k]?.some((u,i)=>i!==1&&u===alias)
}
function resolveDaemon(j){
let k=j.host,unit=units[k][0],id=unitFault(k),q=localQueue().find(x=>x.id===id);
if(j.action==='stop'){
if(!q){incidentFromMistake(id,k==='s1'?firm().start:undefined);if(k==='s1')incidentFromMistake('share',firm().start+2)}
recordHost(k,unit+'.service · stopped');changeStress(7);state.miss++;
log(j.label,'Служба остановлена. В очереди новый запрос.','bad');const award=prize(0);
update();outcome('Служба остановлена',units[k][1]+' · '+stationName(k)+' больше не отвечает на запросы сервиса.','Пользователи уже проверили это за тебя.'+award,false);return true
}
recordHost(k,unit+'.service · active (running)');
if(q)return false;
log(j.label,'Служба активна. Перезапуск выполнен.');update();outcome('Служба активна',unit+'.service · active (running)',j.restored?'Проверочный запрос прошёл. Инцидент L3 закрыт.':'Проверь результат в журнале. Перезапуск сам по себе не исправляет конфигурацию.',true);return true
}
function pendingRestart(k){
  const step=restartStep[k];
  return step&&localQueue().some(q=>labs[q.id]?.steps[q.step]===step)?step:null
}
function serviceJob(k,action){
if(noc.down(k))return 'Нет маршрута. Проверь конструктор.';
if(dc.blocked(k))return 'Нет связи с хостом. Проверь серверную.';
if(state.job)return busyText();
if(!units[k])return 'На этом узле нет управляемых служб.';
const down=stopped(k),id=unitFault(k),unit=units[k][0];
if(action==='start'&&!down)return unit+' уже запущена.';
if(action==='stop'&&down)return unit+' уже остановлена.';
const step=pendingRestart(k);
if(!down&&step&&action==='restart'){
runOp(step,k);return busyText()
}
startJob({kind:'daemon',host:k,id,action,n:localQueue().find(q=>q.id===id)?.n||0,who:firm().start,label:stationName(k)+' · '+action+' '+unit},duration('dns'));return busyText()
}
function jobPanel(k){
if(!units[k]||k==='s1')return '';
const [u,n]=units[k],off=stopped(k);
if(state.job?.host===k&&state.job.kind==='daemon')return '<div class="device"><div><b>'+n+' · '+u+'</b><small id="unitTime">'+state.job.left+' мин</small></div>'+btn('waitUnit','Дождаться','switch')+'</div>';
return '<div class="device"><div><b>'+n+' · '+u+'</b><small>'+(off?'inactive (dead)':'active (running)')+'</small></div>'+btn('unit:'+k,(off?'Запустить':'Перезапустить')+' · '+(!off&&pendingRestart(k)?opMinutes(pendingRestart(k),k):jobMinutes(duration('dns'),localQueue().find(q=>q.id===unitFault(k)),k))+' мин','switch')+'</div>'
}
function busyText(){
const j=state.job;
return j?'В работе · '+j.label+' · осталось '+j.left+' мин.\nwait — дождаться результата, next — ближайшее событие.':'Сейчас нет активной работы.'
}
const extraOps={cycle:['s4','Перезапустить принтер L2'],
...Object.fromEntries(deskIds.filter(id=>id!=='camera').map(id=>[id,['p',cases[id].fix]])),
session:['s2','Закрыть зависший сеанс'],quota:['s3','Расширить квоту'],lock:['s3','Снять устаревшую блокировку'],queue:['s4','Отменить повреждённое задание'],mail:['s6','Отправить ссылку вместо вложения'],backup:['s7','Расширить том и проверить копию'],time:['p','Синхронизировать часы'],printer:['p','Убрать дубли и снять паузу'],quiet:['p','Переключить звук на гарнитуру']
};
function canRun(k){
const t=k.startsWith('p')?'p':k;
return Object.entries({...commands,...extraOps}).filter(([id,[host]])=>host===t&&!['spare','join','rollback'].includes(id)).map(([id,[host,name]])=>[id,name]).sort()
}
function maint(k,id){
if(!canRun(k).some(x=>x[0]===id))return 'Операция недоступна на этом узле. Набери ops для списка.';
if(state.job)return busyText();
if(stopped(k))return 'Служба остановлена. Проверь systemctl status.';
if(id==='recoverfile'&&!has('restorefile'))return 'Нет заявок на восстановление отдельного файла.';
if(Object.hasOwn(extraOps,id)){
const q=localQueue().find(x=>x.id===id&&scope(x.id,x.who)===k);
if(!q)return 'Подходящих объектов нет. Проверь журнал.';
startJob({kind:'wire',host:k,id,who:q.who,n:q.n,label:stationName(k)+' · '+extraOps[id][1]},duration(id))
}else runOp(id,k);
return busyText()
}
const newCli=()=>({remote:'',cwd:'/root',lines:[],history:[],idx:0,buffer:'',draft:'',side:'guide',follow:null,scroll:null,started:false});
let cli=newCli();
const shellHost=()=>cli.remote||'s0';
const hostTitle=()=>cli.remote?stationName(cli.remote):'ADMIN-PC';
const promptText=()=>'root@'+hostTitle().toLowerCase()+':'+cli.cwd.replace(/^\/root/,'~')+'#';
function writeLine(text,kind='',input=false){
if(text===undefined||text===null||text==='')return;
cli.lines.push({text:String(text),kind,input});if(cli.lines.length>180)cli.lines.shift();cli.scroll=null
}
function nodeId(raw=''){
let h=raw.toLowerCase().replace(/\.$/,'');if(h.endsWith('.'+firm().domain))h=h.slice(0,-firm().domain.length-1);
return hostsHere().find(k=>stationName(k).toLowerCase()===h||addr(k)===h)
}
const helpDesk={
help:'help [команда] — справка. Tab дополняет ввод, стрелки ↑ ↓ листают историю, Ctrl+L очищает экран, Ctrl+C прерывает просмотр.',
hosts:'hosts [текст] — каталог игровых узлов, имён и IP. hosts pc- покажет рабочие места.',
ssh:'ssh root@192.0.2.11 — открыть игровую SSH-сессию. Можно использовать имя или IP. Если DNS недоступен, используй IP из hosts. Пароль не нужен. exit возвращает на ADMIN-PC.',
exit:'exit — закончить SSH-сессию.',
ping:'ping APP-01 или ping 192.0.2.12 — 4 игровых пакета с текущего узла. IP работает, имя нет? Сравни ответ nslookup.',
nslookup:'nslookup FS-01 — запросить адрес у игрового DNS. Сравни с каталогом hosts.',
path:'path PC-03 — физический путь в игровом офисе. Это схема подключений, а не список IP-маршрутизаторов.',
ip:'ip a — адрес текущей станции. ip route — локальная сеть.',
systemctl:'systemctl status [служба] — состояние. systemctl list-units — список. start, stop и restart изменяют состояние после завершения работы. Пример: systemctl restart named. Остановка исправной службы создаёт инцидент.',
journalctl:'journalctl — события узла. Параметры -u служба, -n 10, -f, --no-pager. Пример: journalctl -u named -n 8. С фильтром: journalctl | grep -i dns. Ctrl+C завершает наблюдение.',
logs:'logs — журнал текущего узла. Для событий другого сервера сначала подключись по SSH.',
df:'df -h — свободное место на игровых томах. Сравни с lsblk и findmnt.',
lsblk:'lsblk — устройства и точки монтирования текущей машины.',
findmnt:'findmnt — подключённые тома. Если устройство есть в lsblk, но отсутствует здесь, проверь события монтирования.',
ls:'ls [папка] — список виртуальных файлов. Поддерживаются cd, pwd, cat, tail. Пример: ls /var/log.',
cat:'cat /var/log/syslog — показать файл. Также доступны /etc/hostname, /etc/hosts и /etc/resolv.conf.',
tail:'tail -n 8 /var/log/syslog — последние строки. Для наблюдения добавь -f.',
ops:'ops — операции обслуживания для текущей машины. Это игровые команды, их названия и эффекты видны в списке.',
run:'run КОД — начать операцию из ops. Например, на DB-01 команда run slow снимает снимок блокировок. На работу уходит игровое время.',
tickets:'tickets — открытые заявки. ticket 2 — выбрать и прочитать заявку №2. hint — получить подсказку к выбранной.',
hint:'hint [номер] — подсказка к инциденту, включая пример команды для текущего шага.',
wait:'wait — промотать до завершения работы, срыва или конца дня. next — до ближайшего события. status — текущий прогресс.',
history:'history — команды текущего запуска. clear очищает экран. История не записывается в файл.'
};
const helpAliases={service:'systemctl',dig:'nslookup',cd:'ls',pwd:'ls',ticket:'tickets',status:'wait',next:'wait',clear:'history',grep:'journalctl'};
function shellHelp(key){
if(key){let id=Object.hasOwn(helpAliases,key)?helpAliases[key]:key;return Object.hasOwn(helpDesk,id)?helpDesk[id].replaceAll('192.0.2.',firm().net):'Набери help для списка тем.'}
return 'ПОМОЩЬ   help ssh  ·  help systemctl  ·  help journalctl\nСеть     hosts   ssh   exit   ping   nslookup   path   ip a\nУзел     hostname   whoami   uptime   date   systemctl   service\nЛоги     journalctl   logs   tail   cat   | grep -i слово\nФайлы    pwd   cd   ls   df -h   lsblk   findmnt\nРемонт   ops   run   status   wait   next\nЗаявки   tickets   ticket 2   hint 2\nСеанс    history   clear   Ctrl+C   Ctrl+L   ↑ ↓   Tab'
}
function mountData(k){
const rows=[['vda1','/',80,26]];
if(k==='s7'){rows.push(['vdb1',has('linux',2)?'':'/data',200,90],['vdc1','/repo',500,has('backup')?498:330])}
if(k==='s3')rows.push(['vdb1','/shares',1000,760]);
if(k==='s9'){rows.push(['vdb1','/var/lib/postgresql',500,300],['vdc1','/wal',64,has('walfull',2)?64:20],['vdd1',has('walfull',1)?'':'/archive',256,80])}
if(has('update',1,k))rows[0][3]=78.6;
return rows
}
function diskText(k,cmd){
const disk=mountData(k);
if(cmd==='lsblk')return 'NAME    SIZE  TYPE  MOUNTPOINT\n'+disk.map(([id,path,n])=>id+'    '+n+'G   part  '+path).join('\n');
if(cmd==='findmnt')return 'TARGET  SOURCE\n'+disk.filter(x=>x[1]).map(([id,path])=>path+'  /dev/'+id).join('\n');
return 'Filesystem   Size   Used   Avail   Use%   Mounted on\n'+disk.filter(x=>x[1]).map(([id,path,n,u])=>['/dev/'+id,n+'G',u+'G',+(n-u).toFixed(1)+'G',Math.ceil(u/n*100)+'%',path].map((x,i)=>x.padEnd(i===0?13:7)).join('')).join('\n')
}
function cleanPath(path){
let parts=[],p=path.replace(/^~(?=\/|$)/,'/root');
for(let token of (p.startsWith('/')?p:cli.cwd+'/'+p).split('/')){if(!token||token==='.')continue;if(token==='..')parts.pop();else parts.push(token)}
return '/'+parts.join('/')
}
function cliLogs(k,unit){
const heading='Д'+state.day+' '+clock(state.min)+'  '+hostTitle()+'  ';
if(!cli.remote)return [clock(state.min)+'  ADMIN-PC · игровая консоль запущена',...state.history.slice(0,20).reverse().map(e=>e.time+'  '+e.title)].join('\n');if(unit&&unit.replace(/\.service$/,'')==='sshd')return heading+'sshd · игровая сессия root открыта';
if(unit&&!unitMatch(k,unit))return 'Неизвестная служба на '+hostTitle()+'. Проверь systemctl list-units.';
let out=hostLog(k);
if(unit&&units[k])out=out.split('\n').filter(t=>!t.includes('sshd')&&!t.includes('Системный журнал подключён')&&!t.includes('Загрузка конфигурации')).join('\n');if(units[k])out+='\n'+heading+units[k][0]+'.service · '+(stopped(k)?'inactive (dead)':'active (running)');
return out
}
function vtree(k){
let log=cliLogs(k),tree=new Map([['/',null],['/home',null],['/root',null],['/var',null],['/var/log',null],['/etc',null],['/var/log/syslog',log],['/var/log/messages',log],['/etc/hostname',hostTitle()],['/etc/resolv.conf','search '+firm().domain+'\nnameserver '+addr('s1')],['/etc/hosts','127.0.0.1 localhost\n'+(cli.remote?addr(k):firm().net+'5')+' '+hostTitle()],['/root/README','help — справка · hosts — узлы · ops — обслуживание · tickets — заявки']]);
if(units[k])tree.set('/var/log/'+units[k][0]+'.log',log);
for(let [,m] of mountData(k))if(m){let z='';for(let part of m.split('/').filter(Boolean)){z+='/'+part;tree.set(z,null)}}
return tree
}
function checkService(k,args){
let action=args[0]||'list-units',u=(args[1]||'').replace(/\.service$/,'');
if(['status','list-units','is-active','restart','start','stop'].indexOf(action)<0)return shellHelp('systemctl');
if(!cli.remote)return 'Команды служб доступны в SSH-сессии. Начни с hosts или help ssh.';
if(!u&&['status','list-units'].includes(action))return ['UNIT                    STATE','sshd.service            active (running)',...(units[k]?[(units[k][0]+'.service').padEnd(24)+(stopped(k)?'inactive (dead)':'active (running)')]:[]),serviceReport(k).split('\n')[0]].join('\n');
const ssh=['ssh','sshd'].includes(u);
if(!ssh&&!unitMatch(k,u))return 'Служба не найдена. Проверь systemctl list-units.';
const dn=!ssh&&stopped(k);
if(action==='is-active')return dn?'inactive':'active';
if(action==='status')return (ssh?'sshd':units[k][0])+'.service · '+(ssh?'Игровой SSH':units[k][1])+'\n  Active: '+(dn?'inactive (dead)':'active (running)')+(ssh?'':'\n'+serviceReport(k));
if(ssh||action==='list-units')return 'Для SSH доступен только просмотр состояния.';
return serviceJob(k,action)
}
function clue(q){
if(noc.unavailable(q))return cases[noc.major(q)?q.id:'uplink'].hint;
if(dc.unavailable(q))return cases.rack.hint;
if(mailBlocked(q?.id))return mailWait;
if(!q)return 'Заявка не найдена. Набери tickets.';
const id=q.id,extra=labs[id];
if(id==='restorefile'&&cli.remote==='s7')return 'Верни вчерашнюю копию за 16:40 в отдельную папку на FS-01.\nrun recoverfile\nwait';
if(id==='camera')return cases[id].hint+" Открой карточку заявки или раздел «Звонки и офисные программы» на ПК.";
let k=extra?labTarget(q):scope(id,q.who);
let action=extra?'run '+extra.steps[q.step]:['share','dns'].includes(id)||id.startsWith('offline')?'systemctl start '+units[k][0]:Object.hasOwn(extraOps,id)?'run '+id:'';
const physical=!action||disconnected(k)||!canRun(k).some(x=>x[0]===action.slice(4))&&action.startsWith('run');
return cases[id].hint+'\n'+(physical?'Проверь рабочее место или порт на карте сети.':(cli.remote===k?'':'ssh root@'+addr(k)+'  ·  '+stationName(k)+'\n')+'journalctl -n 10\n'+action+'\nwait')
}
function queryLog(k,cmd,args){
let unit='',limit=cmd==='tail'?10:0,file,follow=false;
for(let i=0;i<args.length;i++){
let a=args[i];
if(a==='-u'||a==='--unit')unit=args[++i]||'';
else if(a.startsWith('--unit='))unit=a.slice(7);
else if(a==='-n'||a==='--lines')limit=Number(args[++i]);
else if(/^-n\d+$/.test(a))limit=+a.slice(2);
else if(a==='-f'||a==='--follow')follow=true;
else if(['-b','--no-pager','-xe','-e','-x'].includes(a))continue;
else if(cmd==='tail')file=a;
else return shellHelp('journalctl')
}
if(!Number.isInteger(limit)||limit<0)return 'Укажи число строк, например -n 8.';
if(file&&!vtree(k).has(cleanPath(file)))return 'Файл не найден. Проверь ls /var/log.';
const txt=file?vtree(k).get(cleanPath(file)):cliLogs(k,unit);
if(txt==null)return 'Это папка.';
if(follow&&(!unit||unitMatch(k,unit))){cli.follow={k,unit,last:cliLogs(k,unit).split('\n')};writeLine('Наблюдение · выход Ctrl+C','dim')}
return txt.split('\n').slice(-limit).join('\n')
}
function followEvents(){
if(cli.remote&&disconnected(cli.remote)){writeLine('Связь с '+hostTitle()+' потеряна. Проверь доступность узла.','warnout');cli.remote='';cli.follow=null;cli.cwd='/root'}
if(!cli.follow)return;
const f=cli.follow,rows=cliLogs(f.k,f.unit).split('\n');
for(const row of rows)if(row&&(!f.filter||(f.fold?localText(row).toLowerCase():localText(row)).includes(f.filter))&&!f.last.includes(row)&&!row.includes('.service · active (running)'))writeLine(row,'reply');
f.last=rows
}
function executeLine(raw){
const k=shellHost();
if(/[;&<>]/.test(raw))return 'Вводи по одной команде. Перенаправление и цепочки команд не поддерживаются.';
const tokens=raw.trim().split(/\s+/);if(tokens[0]==='sudo')tokens.shift();
const cmd=(tokens.shift()||'').toLowerCase(),args=tokens;
let first=args[0]||'',arg=first.toLowerCase(),last=args.at(-1)||'';
if(['help','?','man'].includes(cmd))return shellHelp(arg);
if(args.includes('--help'))return shellHelp(cmd);
if(cmd==='clear'||cmd==='cls'){cli.lines=[];return ''}
if(cmd==='history')return cli.history.map((x,i)=>(i+1)+'  '+x).join('\n');
if(cmd==='whoami')return 'root';
if(cmd==='hostname')return arg==='-i'?(cli.remote?addr(k):firm().net+'5'):hostTitle()+(arg==='-f'?'.'+firm().domain:'');
if(cmd==='date')return 'День '+state.day+' · '+clock(state.min);
if(cmd==='uptime')return clock(state.min)+'  ·  с начала смены '+state.min+' мин';
if(cmd==='ip')return (arg==='route'?firm().net+'0/24 dev eth0 src ':'eth0  UP  inet ')+(cli.remote?addr(k):firm().net+'5')+(arg==='route'?'':'/24');
if(cmd==='hosts'){
const rows=hostsHere().map(z=>stationName(z).padEnd(10)+addr(z).padEnd(17)+(z[0]==='p'?people[+z.slice(1)].name:z[0]==='d'?siteDepts[site()][+z.slice(1)]:nodes[+z.slice(1)][1])).filter(l=>localText(l).toLowerCase().includes(args.join(' ').toLowerCase()));
return rows.length?rows.join('\n'):'Совпадений нет. Набери hosts без фильтра.'
}
if(cmd==='ssh'){
if(!arg||args.length!==1)return shellHelp('ssh');
const target=arg.split('@').at(-1),node=nodeId(target);
if(!node)return 'Нет такого узла в '+firm().domain+'. Список игровых адресов — hosts.';
if(arg.includes('@')&&arg!=='root@'+target)return 'В этой игре доступен только пользователь root.';
if(addr(node)!==target&&lookup(node)!==addr(node))return 'SSH · имя не разрешилось в ожидаемый адрес. Сравни nslookup '+stationName(node)+' и hosts '+stationName(node)+'. Подключись по IP.';
if(disconnected(node))return 'SSH · узел не отвечает. Проверь связь и питание на карте.';
cli.remote=node;cli.cwd='/root';cli.follow=null;recordHost(node,'sshd · вход root · консоль ИТ');save();
return 'SSH · root@'+stationName(node)+' ('+addr(node)+') · соединение установлено.\n'+(dropping(node)?'Наблюдаются потери пакетов.\n':'')+'systemctl status  ·  journalctl  ·  ops  ·  exit'
}
if(['exit','logout','disconnect'].includes(cmd)){
if(!cli.remote)return 'Ты уже на ADMIN-PC.';
const name=hostTitle();cli.remote='';cli.cwd='/root';cli.follow=null;return 'Сеанс '+name+' завершён.'
}
if(['ping','nslookup','dig','path','traceroute','tracert'].includes(cmd)){
const dest=args.filter(a=>!a.startsWith('-')&&!a.startsWith('+')).at(-1),z=nodeId(dest);
if(!z)return 'Укажи игровое имя или адрес из hosts. Например, ping APP-01.';
return probe(k,z,cmd==='ping'?(dest===addr(z)?'ip':'name'):['dig','nslookup'].includes(cmd)?'dns':'path')
}
if(['journalctl','logs','tail'].includes(cmd))return queryLog(k,cmd,args);
if(['lsblk','df','findmnt'].includes(cmd))return diskText(k,cmd);
if(cmd==='pwd')return cli.cwd;
if(['cat','ls','cd'].includes(cmd)){
const m=vtree(k),path=cleanPath(args.find(v=>!v.startsWith('-'))||(cmd==='cd'?'~':'.'));
if(!m.has(path))return 'Путь не найден. Попробуй ls / или ls /var/log.';
if(cmd==='cat')return m.get(path)??'Это папка.';
if(m.get(path)!==null)return cmd==='ls'?path:'Это файл.';
if(cmd==='cd'){cli.cwd=path;return ''}
const prefix=path==='/'?'/':path+'/';
return [...m.keys()].filter(f=>f.startsWith(prefix)&&f!==path&&!f.slice(prefix.length).includes('/')).map(f=>f.slice(prefix.length)+(m.get(f)===null?'/':'')).join('   ')||'(пусто)'
}
if(cmd==='reboot'&&cli.remote?.startsWith('p'))return maint(k,'reboot');if(cmd==='systemctl'||cmd==='service'){
let argv=args.filter(x=>!x.startsWith('-')).map(x=>x.toLowerCase());if(argv.length>2)return shellHelp('systemctl');
if(cmd==='service')argv.reverse();return checkService(k,argv)
}
if(cmd==='ops'){
if(!cli.remote)return 'Подключись к узлу через SSH. Набери help ssh.';
return canRun(k).map(([id,name])=>('run '+id).padEnd(19)+name+' · '+(Object.hasOwn(extraOps,id)?jobMinutes(duration(id),localQueue().find(q=>q.id===id&&scope(id,q.who)===k)):opMinutes(id,k))+' мин').join('\n')||'На этом узле нет операций обслуживания. Осмотри его на карте.'
}
if(cmd==='run'&&args.length!==1)return shellHelp('run');if(cmd==='run')return cli.remote?maint(k,arg):'Сначала открой SSH-сессию. Набери help ssh.';
if(cmd==='tickets')return localQueue().map(q=>(q===open()?'* ':'  ')+'№'+q.n+'  '+pc(q.who)+'  '+ticketTitle(q)).join('\n')||'Очередь пуста.';
if(cmd==='ticket'||cmd==='hint'){
const q=arg?localQueue().find(x=>x.n===Number(arg.replace(/^[№#]/,''))):(open()&&here(open())?open():localQueue()[0]);
if(cmd==='hint')return clue(q);
if(!q)return 'Нет такой открытой заявки. Набери tickets.';
state.sel=q.n;save();return '№'+q.n+' · '+ticketTitle(q)+'\n'+people[q.who].name+' · '+pc(q.who)+'\n'+messageOf(q)
}
if(cmd==='status')return busyText();
if(cmd==='wait'||cmd==='next'){
if(cmd==='wait'&&!state.job)return 'Нет активной работы. next перейдёт к ближайшему событию.';
let job=state.job;
do{jump()}while(cmd==='wait'&&state.job&&state.min<540&&!state.burst&&!dlg.open);
return clock(state.min)+' · '+(job&&!state.job?'Работа завершена.':state.job?busyText():'В очереди заявок — '+state.queue.length)
}
return 'Команда не найдена. Набери help или выбери пример справа.'
}
function submitCli(){
const input=$('#cmdline');if(!input||dlg.open)return;
let line=input.value.trim();if(!line)return;
if(cli.follow){writeLine('Заверши просмотр с помощью Ctrl+C или кнопкой над терминалом.','dim');render();return}
cli.draft='';cli.buffer='';cli.scroll=null;input.value='';
writeLine(promptText()+' '+line,'echo',true);
if(cli.history.at(-1)!==line)cli.history.push(line);
if(cli.history.length>100)cli.history.shift();cli.idx=cli.history.length;
const parts=line.split('|'),grep=parts[1]?.trim().match(/^grep\s+(-i\s+)?(.+)$/);
if(parts.length>2||parts.length===2&&(!grep||!/^\s*(journalctl|logs|tail|cat|hosts|systemctl status)\b/i.test(parts[0])))writeLine('Разрешён только фильтр для чтения. Например, journalctl | grep -i dns','dim');
else{
let answer=executeLine(parts[0]);
if(grep){
let text=grep[2].replace(/^['"]|['"]$/g,''),norm=x=>grep[1]?x.toLowerCase():x;
answer=String(answer).split('\n').filter(row=>norm(localText(row)).includes(norm(text))).join('\n')||'Нет совпадений.';
if(cli.follow)cli.follow.filter=norm(text),cli.follow.fold=!!grep[1]
}
writeLine(answer,'reply')
}
render();focusInput()
}
