const shellGuide=[
['help','Краткая справка'],['hosts','Имена и адреса узлов'],['tickets','Открытые заявки'],['ticket 2','Выбрать заявку №2'],['ping APP-01','Проверить связь по имени'],['ping 192.0.2.12','Сравнить с пингом по IP'],['nslookup FS-01','Запросить запись DNS'],['ssh root@192.0.2.11','Пример входа по IP'],['help ssh','Как подключаться'],['hint','Подсказка к выбранной заявке']
];
function sideExamples(){
const k=shellHost(),service=units[k]?.[0];
if(cli.side==='hosts')return hostsHere().map(z=>['ssh root@'+addr(z),stationName(z)+' · '+(z[0]==='p'?people[+z.slice(1)].name:z[0]==='d'?siteDepts[site()][+z.slice(1)]:nodes[+z.slice(1)][1])]);
if(cli.side==='tickets')return localQueue().map(q=>['ticket '+q.n,ticketTitle(q)]);
if(cli.side==='ops')return canRun(k).map(([id,n])=>['run '+id,n]);
return !cli.remote?shellGuide.map(([cmd,label])=>[cmd.replaceAll('192.0.2.',firm().net),label]):[['systemctl list-units','Список служб'],['journalctl -n 10','Последние события'],...(service?[
['systemctl status '+service,'Состояние службы'],['journalctl -u '+service,'События службы'],['systemctl restart '+service,'Перезапустить службу']]:[]),['df -h','Занятое место'],['lsblk','Диски и точки монтирования'],['ops','Команды обслуживания'],['wait','Дождаться завершения'],['exit','Вернуться на ADMIN-PC'],['help','Все команды'],['hint','Подсказка по заявке']]
}
function consoleView(){
const remote=cli.remote,examples=sideExamples(),q=open()&&here(open())?open():localQueue()[0];
const groups={guide:'Команды',hosts:'Узлы',tickets:'Заявки',...(remote?{ops:'Ремонт'}:{})};
if(!groups[cli.side]){cli.side='guide';return consoleView()}
return '<section class="consoleLayout"><div class="frame consoleBox"><div class="cliBar"><b>'+ic('terminal',19)+hostTitle()+'</b><span>'+(remote?'SSH · '+addr(remote):'Локальная консоль')+'</span>'+(cli.follow?btn('unfollow','Прервать','clean'):btn('wipe','Очистить','clean'))+'</div><div id="transcript" tabindex="0" role="log" aria-label="Вывод терминала"></div><form id="cmdform" autocomplete="off"><span id="prompt"></span><input aria-label="Команда терминала" id="cmdline" maxlength="256" placeholder="Введи команду" autocapitalize="off" spellcheck="false" autocomplete="off"><button type="submit" title="Выполнить (Enter)" aria-label="Выполнить">↵</button></form><div id="complete"></div><div class="cliFoot"><span>Tab · дополнить</span><span>↑ ↓ · история</span><span>Ctrl+C · прервать</span></div></div>'+
'<section class="frame manual"><div class="listCap"><h2>Шпаргалка</h2>'+ic('bulb')+'</div><div class="cliTabs">'+Object.entries(groups).map(([k,t])=>btn('section:'+k,t,cli.side===k?'hot':'')).join('')+'</div><p class="sub">Нажми на пример, чтобы вставить его. Enter выполняет команду.</p><div id="samples">'+(examples.length?examples.map(([cmd,txt],i)=>btn('insert:'+i,'<code>'+cmd+'</code><small>'+txt+'</small>','sample')).join(''):'<p class="sub">Нет доступных записей.</p>')+'</div></section></section>'+
'<div class="ticketLine">'+(q?btn('sel:'+q.n,ic('tickets',16)+'№'+q.n+' · '+ticketTitle(q),'link')+btn('clue',ic('bulb',15)+'Подсказка','link'):'Очередь пуста')+btn('catalog','＋ Учебная заявка','catalog')+'</div>'
}
function focusInput(){
if(!dlg.open&&tab==='terminal')$('#cmdline')?.focus({preventScroll:true})
}
function cmdOptions(){
const k=shellHost(),words=[...Object.keys(helpDesk),'ticket','next','status','clear','hostname','whoami','date','uptime','cd','ls','pwd','service','systemctl list-units','ip a','ip route','df -h','ls /var/log','cat /var/log/syslog','journalctl -n 10','journalctl -f'];
for(const u of Object.keys(helpDesk))words.push('help '+u);
for(const z of hostsHere()){
for(const c of ['ssh root@','ssh ','ping ','nslookup ','path '])words.push(c+stationName(z),c+addr(z))
}
if(cli.remote){
const unit=units[k]?.[0];
if(unit)for(let a of ['status','restart','start','stop','is-active'])words.push('systemctl '+a+' '+unit,'sudo systemctl '+a+' '+unit,'service '+unit+' '+a);
if(unit)words.push('journalctl -u '+unit);
for(const [id] of canRun(k))words.push('run '+id)
}
return [...new Set(words)]
}
function suggest(){
const el=$('#complete');if(!el)return;
let val=cli.draft.trimStart().toLowerCase();
let candidates=val?cmdOptions().filter(x=>x.toLowerCase().startsWith(val)&&x.toLowerCase()!==val):[];
el.replaceChildren();if(!val){el.textContent=localText(cli.follow?'Наблюдение активно · Ctrl+C для выхода':'help — справка · Подключения только к узлам игры');return}
for(let sample of candidates.slice(0,4)){
let b=document.createElement('button');b.type='button';b.textContent=sample;b.onclick=()=>fillCmd(sample);el.appendChild(b)
}
if(!candidates.length)el.textContent=localText('Enter · выполнить');return candidates
}
function fillCmd(x){
const inp=$('#cmdline');if(!inp)return;
inp.value=x;cli.draft=x;focusInput();inp.setSelectionRange(x.length,x.length);suggest()
}
function mountShell(){
const log=$('#transcript'),inp=$('#cmdline');
if(!inp)return;
if(!cli.started){cli.started=true;writeLine('АДМИНСКАЯ  /  '+firm().domain+'  /  v1.3.1','echo');writeLine('Учебная консоль · все машины и данные вымышлены.\n\nНачни с hosts или выбери узел в шпаргалке.\nhelp ssh — как подключиться к серверу.\nhelp — список команд. Пароли здесь не нужны.','dim')}
for(const line of cli.lines){const pre=document.createElement('pre');pre.textContent=line.kind==='echo'&&!line.text.startsWith('АДМИНСКАЯ')?line.text:localText(line.text);pre.className=line.kind;log.appendChild(pre)}
log.scrollTop=cli.scroll??log.scrollHeight;
log.onscroll=()=>{if(log.isConnected)cli.scroll=log.scrollHeight-log.scrollTop-log.clientHeight<10?null:log.scrollTop};
log.onclick=()=>{if(!window.getSelection().toString())focusInput()};
$('#prompt').textContent=promptText();
inp.value=cli.draft;inp.oninput=()=>{cli.draft=inp.value;cli.idx=cli.history.length;suggest()};
$('#cmdform').onsubmit=e=>{e.preventDefault();submitCli()};
inp.onkeydown=e=>{
if(e.isComposing)return;
const ctrl=e.ctrlKey||e.metaKey;
if(e.key==='Tab'&&!e.shiftKey&&inp.value){
e.preventDefault();const hits=suggest()||[];if(!hits.length)return;
let prefix=hits[0];while(prefix&&!hits.every(x=>x.toLowerCase().startsWith(prefix.toLowerCase())))prefix=prefix.slice(0,-1);
if(prefix.length>inp.value.length)fillCmd(prefix);
else if(hits.length===1)fillCmd(hits[0]);else {writeLine(hits.slice(0,20).join('   ')+(hits.length>20?'  …':''),'dim');render();focusInput()}
}
if(e.key==='ArrowUp'||e.key==='ArrowDown'){
e.preventDefault();if(cli.idx===cli.history.length)cli.buffer=inp.value;
cli.idx=Math.max(0,Math.min(cli.history.length,cli.idx+(e.key==='ArrowUp'?-1:1)));fillCmd(cli.history[cli.idx]??cli.buffer)
}
if(ctrl&&e.code==='KeyL'){e.preventDefault();cli.lines=[];render();focusInput()}
if(ctrl&&e.code==='KeyC'&&inp.selectionStart===inp.selectionEnd&&!window.getSelection().toString()){e.preventDefault();cli.follow=null;writeLine('^C','dim');cli.draft='';render();focusInput()}
};
suggest()
}
function terminalActions(a,arg){
if(a==='unfollow'){cli.follow=null;writeLine('^C','dim');cli.draft='';render();focusInput()}
if(a==='wipe'){cli.lines=[];render();focusInput()}
if(a==='section'){cli.side=arg;render();focusInput()}
if(a==='insert')fillCmd(sideExamples()[+arg][0]);
if(a==='clue'){fillCmd('hint');submitCli()}
if(a==='shellnode'){tab='terminal';cli.side='guide';render();window.scrollTo(0,0);fillCmd('ssh root@'+addr(focus))}
}
