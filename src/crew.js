// Experience belongs to a helper and survives the daily payroll reset.
const crewRanks=['Первая линия','Специалист поддержки','Системный администратор','Инженер инфраструктуры'];
const crewThresholds=[0,30,90,210];
const crewScopes=['Офис, печать, периферия','USB, Wi-Fi, почта, файлы и сеансы 1С','DNS, службы, обновления, ПК и печать','Базы, серверы, архивы и права доступа'];
const crewModes=['Вручную','Рутина','По уровню'];
const crewLevel=w=>crewThresholds.filter(t=>w.xp>=t).length;
const firstName=i=>staffAt(i)[0].split(' ')[0];
const ticketByNo=n=>state.queue.find(q=>q.n===n);
function initCrew(){
  for(const w of state.career.staff){
    w.role??=state.career.staff.indexOf(w);w.zone??=-1;
    w.xp??=0;
    w.todayXP??=0;
    w.policy??=1;
    if(w.job)w.job.step??=0;
  }
}
function requiredLevel(id){
  if(routines.includes(id))return 1;
  if(['usb','time','lock','quota','mail','session','wifi'].includes(id))return 2;
  if(['tx','walfull','deploy','linux','tls','stale','groups','restorefile','backup','offlines9','offlines7'].includes(id))return 4;
  return 3
}
function stepMinutes(q,i,step=q.step){
  const tier=requiredLevel(q.id),cmd=labs[q.id]?.steps[step];
  const base=cmd?(roleOf(i)?5:6)+(['archive','restore','install','spare','consistency'].includes(cmd)?5:0):(roleOf(i)?9:12)+(tier-1)*3;
  const total=dc.timeFor(base,repairHost(q,step),tenant(q))+(step===0&&tenant(q)?state.career.staff[i].zone===tenant(q)?1:4:0);
  return state.career.staff[i].role===specialty(q)?Math.max(1,Math.round(total*.65)):total
}
function remainingMinutes(q,i){
  const job=state.career.staff[i].job;
  let time=job?.n===q.n?job.left:stepMinutes(q,i);
  for(let k=q.step+1;k<(labs[q.id]?.steps.length||1);k++)time+=stepMinutes(q,i,k);
  return time
}
const assigned=n=>state.career.staff.findIndex(x=>x.job?.n===n);
const sameRepair=(a,b)=>a&&b&&same(a,b.id,b.who);
function clearOwner(q){delete q.owner;delete q.order}
function reserved(q){
  if(noc.unavailable(q)||dc.unavailable(q))return true;
  if(mailBlocked(q.id,tenant(q)))return true;
  const j=state.job;
  if(!j||tenant(q)!==(j.site??0))return false;
  return j.n===q.n||sameRepair(q,ticketByNo(j.n))||
    (j.kind==='wire'&&same(q,j.id,j.who))||opMatches(j,q)||
    (j.kind==='daemon'&&faultName(q.id)===unitFault(j.host)&&scope(q.id,q.who)===j.host)
}
function releaseStaff(){
  // An operation on another ticket may have advanced this step or solved it.
  for(const w of state.career.staff){
    if(!w.job)continue;
    const q=ticketByNo(w.job.n);
    if(!q||w.job.step!==q.step||reserved(q))w.job=null
  }
}
function activeFor(q){
  return state.career.staff.findIndex(w=>w.job&&sameRepair(q,ticketByNo(w.job.n)))
}
function pendingFor(i){
  return state.queue.filter(q=>q.owner===i&&assigned(q.n)<0).sort((a,b)=>a.order-b.order)
}
// Assign free people together so hiring order never outranks a faster specialist.
function assignFreeStaff(){
  const staff=state.career.staff,free=new Set();
  const ready=(q,i)=>requiredLevel(q.id)<=crewLevel(staff[i])&&!reserved(q)&&activeFor(q)<0;
  let changed=false;
  staff.forEach((w,i)=>{if(w.on&&!w.job&&!noc.busy(i))free.add(i)});
  if(!free.size)return false;
  function begin(i,q){
    const w=staff[i]; // Lock the rate when the job actually starts.
    if(!canWork(w,i)){
      if(!w.warned){
        w.warned=true;changed=true;
        const msg=staffAt(i)[0]+' ждёт пополнения. Карьера → Команда';
        tell(msg);log('Не хватает на смену',msg)
      }
      free.delete(i);return
    }
    if(!w.worked)log(staffAt(i)[0]+' на смене','Из бюджета отдела зарезервировано '+money(staffAt(i)[4]));
    w.warned=false;w.worked=true;
    w.job={n:q.n,left:stepMinutes(q,i),step:q.step};free.delete(i);changed=true;
    log(staffAt(i)[0]+' в работе','№'+q.n+' · '+ticketTitle(q))
  }
  for(const q of state.queue.filter(q=>q.owner>=0).sort((a,b)=>a.order-b.order)){
    if(free.has(q.owner)&&ready(q,q.owner))begin(q.owner,q)
  }
  const pool=[];
  for(const q of state.queue){
    if(ownerOf(q)!=null||reserved(q))continue;
    const ids=[...free].filter(i=>{
      const w=staff[i];
      return (w.zone==null||w.zone<0||w.zone===tenant(q))&&
        (w.policy===2||w.policy===1&&requiredLevel(q.id)===1)&&requiredLevel(q.id)<=crewLevel(w)
    });
    if(!ids.length)continue;
    const eta=i=>remainingMinutes(q,i);
    const profile=i=>+(roleOf(i)===specialty(q));
    ids.sort((a,b)=>profile(b)-profile(a)||eta(a)-eta(b)||staffAt(a)[4]-staffAt(b)[4]);
    pool.push({q,ids,slack:deadline(q)-q.age-Math.min(...ids.map(eta))})
  }
  pool.sort((a,b)=>a.slack-b.slack||a.q.n-b.q.n);
  for(const {q,ids} of pool){
    if(activeFor(q)>=0)continue;
    const i=ids.find(i=>free.has(i)&&canWork(staff[i],i))??ids.find(i=>free.has(i));
    if(i!=null)begin(i,q)
  }
  return changed
}
function staffEvent(events){
  // Automatic jobs run in the background. Stop for explicit hand-offs only.
  state.career.staff.forEach((w,i)=>{
    if(!w.on||noc.busy(i)||!canWork(w,i))return;
    const q=w.job?ticketByNo(w.job.n):pendingFor(i).find(t=>!reserved(t)&&crewLevel(w)>=requiredLevel(t.id));
    if(q?.owner===i)
      events.push([state.min+remainingMinutes(q,i),firstName(i)+' · №'+q.n])
  })
}
function creditWorker(w,fixed,host){
  const c=state.career,i=c.staff.indexOf(w),old=crewLevel(w),before=c.teamBonus;
  const gain=fixed.reduce((sum,q)=>sum+(q.self?0:10*requiredLevel(q.id)),0);
  const work=fixed.filter(q=>!q.training).length;
  c.delegated+=work;w.closed+=work;w.xp+=gain;w.todayXP+=gain;
  const personal=grantXP(fixed,w);
  const title=firstName(i)+' · '+numbers(fixed)+' · +'+gain+' XP';
  const report='Тебе · '+personal+' · отделу +'+money(c.teamBonus-before);
  log(title,report+' · '+cases[fixed[0].id].why,'ok');
  recordHost(host,title);tell(title+' · отделу +'+money(c.teamBonus-before));
  if(crewLevel(w)>old){
    const promotion=staffAt(i)[0]+' · уровень '+crewLevel(w);
    log(promotion,'Теперь доступны новые задачи. '+crewScopes[crewLevel(w)-1],'ok');
    tell(promotion+' · '+crewRanks[crewLevel(w)-1])
  }
  if(fixed.length>=2)prize(1);
  if(state.total>=20)prize(5)
}
function helperStep(q,w,i){
  const cmd=labs[q.id]?.steps[q.step];
  const host=cmd?labTarget(q):scope(q.id,q.who);
  const label=firstName(i)+' · '+(cmd?commands[cmd][1]:cases[q.id].fix||ticketTitle(q));
  const job={site:tenant(q),kind:cmd?'op':'wire',cmd,host,n:q.n,who:q.who,id:q.id,label};
  w.job=null;
  processBatch(job,q,w);
  releaseStaff();
  if(ticketByNo(q.n)&&!reserved(q)){
    w.job={n:q.n,left:stepMinutes(q,i),step:q.step};
  }
}
function staffMinute(){
  releaseStaff();
  let changed=assignFreeStaff();
  state.career.staff.forEach((w,i)=>{
    if(!w.on||!w.job||noc.busy(i))return;
    const q=ticketByNo(w.job.n);if(!q)return;
    if(!canWork(w,i)){w.job=null;changed=true;return}
    if(!w.worked)w.worked=true;
    if(--w.job.left===0){atSite(tenant(q),()=>helperStep(q,w,i));changed=true}
    else if((tab==='career'&&careerPane==='staff')||(tab==='tickets'&&state.sel===q.n))changed=true
  });
  return changed
}

// Manual assignments take priority over automatic pickup. A negative owner
// keeps a ticket with the player even while time is running.
function blockReason(q,w,i){
  if(noc.busy(i))return 'Собирает диагностику L3';
  if(requiredLevel(q.id)>crewLevel(w))return 'Уровень помощника от '+requiredLevel(q.id);
  if(!w.on)return 'Помощь приостановлена';
  if(!canWork(w,i))return 'Не хватает '+money(staffAt(i)[4]-available())+' на смену';
  return ''
}
function assignTo(q,i){
  if(!q||state.min>=540||reserved(q))return false;
  const staff=state.career.staff,w=staff[i];
  if(i>=0&&(!w||blockReason(q,w,i)))return false;
  const previous=activeFor(q);
  if(previous>=0&&previous!==i)staff[previous].job=null;
  const order=state.nextOrder=(state.nextOrder||0)+1;
  for(const t of state.queue){
    if(!sameRepair(t,q))continue;
    clearOwner(t);
    if(i===-1)t.owner=-1
  }
  if(i>=0){
    const target=previous===i?ticketByNo(w.job.n):q;
    target.owner=i;target.order=order
  }
  const text=i===-2?'Автоподбор':i===-1?'Беру на себя':staffAt(i)[0];
  log('Назначение · №'+q.n,text);tell('№'+q.n+' · '+text);
  return true
}
function ownerOf(q){
  const active=activeFor(q);
  return active>=0?active:state.queue.find(t=>t.owner!=null&&sameRepair(t,q))?.owner
}
function crewBadge(q){
  if(!state.career.staff.length||reserved(q))return '';
  const i=ownerOf(q);
  return i==null?'':'<span class="badge p0">'+(i===-1?'Твоя':firstName(i))+'</span>'
}
function dispatchBar(q){
  if(!state.career.staff.length||reserved(q))return '';
  const i=ownerOf(q),w=state.career.staff[i],active=activeFor(q);
  const job=w?.job,task=job&&ticketByNo(job.n);
  const progress=active>=0?(labs[task.id]?' · этап '+(task.step+1)+'/'+labs[task.id].steps.length:'')+' · ещё '+remainingMinutes(task,i)+' мин':'';
  let status='Уровень помощника от '+requiredLevel(q.id);
  if(w&&noc.busy(i))status=firstName(i)+' · на паузе до отчёта L3';
  else if(w)status=firstName(i)+(active>=0?progress:!canWork(w,i)?' · ждёт пополнения':job?' · после №'+job.n:' · в очереди');
  if(i===-1)status='На тебе · автоподбор выключен';
  return '<div class="dispatch">'+ic('users',18)+'<span>'+status+'</span>'+btn('dispatch:'+q.n,i==null?'Поручить':'Сменить исполнителя','improve')+'</div>'
}
function dispatchDialog(q){
  if(!q||reserved(q))return;
  const current=ownerOf(q);
  const options=state.career.staff.map((w,i)=>{
    const why=blockReason(q,w,i),chosen=current===i;
    const waiting=w.job||pendingFor(i).length;
    const desc=chosen?'Назначено':why||(waiting?'В очередь · ':'Поручить · ')+remainingMinutes(q,i)+' мин';
    const cost=w.worked?'Ставка в резерве':'Ставка '+money(staffAt(i)[4]);
    const content=ava([12,14,18,3,24][roleOf(i)])+'<span><b>'+staffAt(i)[0]+' · ур. '+crewLevel(w)+'</b><small>'+cost+'</small><strong>'+desc+'</strong></span>';
    return chosen||why?'<button disabled class="dispatchChoice '+(chosen?'current':'')+'">'+content+'</button>':btn('give:'+q.n+','+i,content,'dispatchChoice')
  }).join('');
  modal('Кому поручить №'+q.n+'?',
    '<p class="sub">'+ticketTitle(q)+' · от уровня '+requiredLevel(q.id)+'</p>'+options+
    (current===-1?'':btn('give:'+q.n+',-1',ic('users')+'Взять себе','action'))+
    (current!=null?btn('give:'+q.n+',-2',ic('clock')+'Вернуть в автоподбор','action'):'')+
    '<p class="sub">Назначения выполняются по очереди. '+(activeFor(q)>=0?'При передаче текущий этап начнётся заново. ':'')+'Ставка резервируется с первой минуты работы.</p>'+btn('close','Отмена','action'))
}
function crewPanel(w,i){
  const level=crewLevel(w),target=crewThresholds[level];
  const percent=target?100*w.xp/target:100;
  const active=w.job&&ticketByNo(w.job.n);
  const waiting=pendingFor(i);
  const probe=noc.busy(i);
  const status=probe?'Диагностика L3 · №'+probe.q.n+' · '+probe.task.left+' мин':!w.on?'Приостановлено':!canWork(w,i)?'На смену не хватает '+money(staffAt(i)[4]-available()):active?'В работе':waiting.length?'Начнёт через минуту':w.policy?'Следит за очередью':'Ждёт поручения';
  const taskLink=(q,live)=>btn('sel:'+q.n,'<span>'+companies[tenant(q)].tag+' · №'+q.n+' · '+ticketTitle(q)+'</span><b>'+(live?remainingMinutes(q,i)+' мин':'В очереди')+'</b>','crewTask');
  return '<div class="crewPanel"><div class="crewTitle"><b>Уровень '+level+'</b><span>'+w.xp+(target?' / '+target:'')+' XP</span></div>'+
    '<div class="xp"><i style="width:'+percent+'%"></i></div><small>'+(target?'Дальше · '+crewScopes[level]:'Все виды заявок открыты')+'</small>'+
    '<div class="crewMode">'+crewModes.map((name,k)=>btn('policy:'+i+','+k,name,w.policy===k?'primary':'')).join('')+'</div>'+
    '<small>'+['Только твои поручения','Автоматически берёт только простые заявки','Берёт все доступные по уровню заявки'][w.policy]+'</small>'+
    (countSites()>1?'<small class="zoneTitle">Зона автоподбора</small><div class="zones">'+['Все',...companies.slice(0,countSites()).map(c=>c.tag)].map((s,k)=>btn('territory:'+i+','+(k-1),s,(w.zone??-1)===k-1?'primary':'')).join('')+'</div>':'')+
    '<div class="crewStatus">'+status+'</div>'+(active?taskLink(active,true):'')+waiting.map(q=>taskLink(q,false)).join('')+
    btn('ladder:'+i,'Навыки и уровни '+ic('arrow',15),'link')+'</div>'
}
function crewAction(a,arg){
  if(!['dispatch','give','policy','ladder'].includes(a))return false;
  const [id,k]=arg.split(',').map(Number),w=state.career.staff[id];
  if(a==='dispatch')dispatchDialog(ticketByNo(id));
  if(a==='give'){
    dlg.close();
    if(!assignTo(ticketByNo(id),k))tell('Проверь уровень и бюджет отдела');
    mode='main';update()
  }
  if(a==='policy'&&w&&crewModes[k]){
    w.policy=k;
    if(w.job&&ticketByNo(w.job.n)?.owner==null&&k<2){
      const task=ticketByNo(w.job.n);
      if(!k||requiredLevel(task.id)>1)w.job=null
    }
    update()
  }
  if(a==='ladder'&&w){
    modal(staffAt(id)[0]+' · '+w.xp+' XP',
      '<p class="sub">Опыт остаётся между сменами. За исправление ошибок администратора опыта нет.</p>'+
      crewRanks.map((name,i)=>'<div class="crewRank '+(crewLevel(w)>i?'unlocked':'')+'"><b>'+(i+1)+'. '+name+'</b><small>'+crewThresholds[i]+' XP · +'+(i+1)*10+' XP за заявку</small><span>'+crewScopes[i]+'</span></div>').join('')+
      btn('close','К команде','action primary'))
  }
  return true
}
