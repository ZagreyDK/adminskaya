// Resolve the work against the live queue, including tickets created after it started.
const restartStep={s2:'workers',s4:'requeue',s6:'bind'};
const numbers=qs=>qs.map(q=>'№'+q.n).join(', ');
function opMatches(j,q){
if(tenant(q)!==(j.site??0))return false;
if(j.kind==='op'&&j.cmd==='recoverfile'&&j.host==='s7')return q.id==='restorefile';
if(!labs[q.id]||labTarget(q)!==j.host)return false;
const required=labs[q.id].steps[q.step];
return (j.kind==='op'&&required===j.cmd)||(j.kind==='daemon'&&j.action==='restart'&&restartStep[j.host]===required)
}
function incidentFromMistake(id,i,training=false){
const first=state.num,ok=addTicket(id,i,undefined,training);
if(ok)state.queue.filter(q=>q.n>first).forEach(q=>q.self=true);
return ok
}
function countClosed(tickets,n){
  const count=tickets.filter(q=>!q.training).length;
  state.solved+=count;state.total+=count;
  if(state.contracts?.[n])state.contracts[n].solved+=count
}
function processBatch(j,base,worker=null){
const s=state,done=[],progressed=[];
if(mailBlocked(base?.id)){
  if(!worker){update();outcome('Отправка отложена',mailWait,'Заявка остаётся открытой.',false)}
  return true
}
const restarted=j.kind==='daemon'||(j.kind==='op'&&restartStep[j.host]===j.cmd);
const serviceID=restarted?unitFault(j.host):null;
for(const q of s.queue){
if(!here(q))continue;
if(labs[q.id]){
if(!opMatches(j,q))continue;
if(j.cmd==='recoverfile'||q.step+1===labs[q.id].steps.length)done.push(q);
else progressed.push(q)
}else if((base&&!labs[base.id]&&same(q,base.id,base.who))||
(restarted&&faultName(q.id)===serviceID&&scope(q.id,q.who)===j.host))done.push(q)
}
if(!done.length&&!progressed.length)return false;
const host=j.host||scope(base.id,base.who);
if(j.cmd==='recoverfile')recordHost('s3','Восстановлено / Смета.xlsx · 16:40 · SHA совпадает · доступ отдела проверен · оригинал сохранён');
if(restarted)recordHost(host,units[host][0]+'.service · active (running)');
recordHost(host,j.label+' · выполнено · '+numbers([...done,...progressed]));
for(const q of progressed){
q.step++;q.changed=clock(s.min);
if(!entries(q).some(([k])=>k===host))recordHost(host,'Дальнейшие события на '+entries(q).map(([k])=>stationName(k)).join(', '));
}
const more=progressed.length?'Следующий этап · '+numbers(progressed)+'. Проверь журналы узлов.':'';
if(progressed.length)log(j.label,more);
if(!done.length){
if(worker)return true;
update();outcome('Операция выполнена',j.label,more,true);return true
}
const first=done.includes(base)?base:done[0],name=people[first.who].name,n=done.length;
s.queue=s.queue.filter(q=>!done.includes(q));countClosed(done,site());
if(done.some(q=>q.id==='offlines6')){
  for(const q of localQueue())if(q.id==='mail'||q.id==='tls'){
    q.changed=clock(s.min);
    recordHost('s6','№'+q.n+' · повторная попытка после запуска Postfix')
  }
}
if(!open())s.sel=s.queue[0]?.n||0;
const hot=s.stress>=75;changeStress(-workRelief(n,!!worker));
releaseStaff();
if(worker){creditWorker(worker,done,host);return true}
const title=n===1?'Заявка №'+first.n+' закрыта':n===2?'Две заявки одним махом!':'Закрыто заявок — '+n;
const isDNS=done.some(x=>x.id==='dns')&&done.some(x=>x.id==='share');
let body=[...new Set(done.filter(x=>!isDNS||x.id!=='share').map(q=>cases[q.id].why))].join(' ');
let extra=n>1?'Закрыты '+numbers(done)+'.':s.away.includes(first.who)?'Сотрудник уже дома, ответит завтра.':'«Спасибо, всё работает!» — '+name;
if(first.id==='lan'&&loopIn(deptOf(first.who)))extra='Линк восстановлен, но в отделе теряются пакеты. Проверь коммутатор.';
if(first.id==='loop'&&members(deptOf(first.who)).some(i=>fault('lan',i)))extra='Петля устранена. В отделе остались отключённые линии.';
log(title,numbers(done)+' · '+j.label+'. '+body,'ok');
if(more)extra+=' '+more;
extra+=' '+grantXP(done);
if(n>=2)extra+=prize(1);if(hot)extra+=prize(4);if(s.total>=20)extra+=prize(5);
update();outcome(title,body,extra,true);return true
}
function moreReports(){
const j=state.job;
if(!j||j.site!==site()||!j.n||Math.random()>.4)return false;
const base=state.queue.find(x=>x.n===j.n);
if(!base||base.training||base.self||!['cycle','wifi','queue','backup','driver','printip','paper','tx','walfull','linux','deploy','tls','stale','groups','dns',...Object.keys(daemonMap).map(unitFault)].includes(base.id))return false;
if(localQueue().filter(q=>q.id===base.id).length>=3)return false;
const i=pick(idsHere().filter(x=>!state.away.includes(x)&&!state.queue.some(q=>q.who===x)));
if(i===undefined)return false;
const q={...base,n:++state.num,who:i,day:state.day,time:clock(state.min),age:0,wrong:[],asked:false,checked:false,reminder:null,slot:Math.floor(Math.random()*3)};
delete q.limit;delete q.overdue;q.limit=deadline(q);clearOwner(q);writeStory(q);state.queue.push(q);log('№'+q.n+' · '+ticketTitle(q),people[i].name+' — '+messageOf(q),'new');
tell('Новая заявка · '+people[i].name);return true
}
