// Every link and every observation belongs to a fictional site.
for(const [id,title,msg] of [
  ['crisis','Эскалация L3','Массовый сбой. Нужна помощь руководителя.'],
  ['uplink','Нет доступа к сегменту','После изменения сети часть сервисов перестала отвечать.']
]){
  add(id,8,2,title,msg,'Проблема массовая.','Проверить сеть','Собери данные.','Восстановить связь','Связь восстановлена.',
    id==='crisis'?'Сопоставь маршрут, логи и время ответа зависимостей. Можно поручить проверки разным коллегам.':'Проверь маршруты VLAN 10, 20 и 30 через общий шлюз и выход почты к провайдеру. Можно отменить последнее изменение.');
  cases[id].infrastructure=true
}
const noc=(()=>{
  // 0/1 providers, 2/3 gateways, 4/5 switches, 6..8 access networks.
  const devices=[
    ['ISP-A','Основной провайдер',2],['ISP-B','Второй провайдер',2,850],
    ['GW-01','Шлюз',4],['GW-02','Резервный шлюз',4,1150],
    ['CORE-A','Коммутатор',5],['CORE-B','Коммутатор',5,900],
    ['VLAN 10','Рабочие места',2],['VLAN 20','Приложения',2],['VLAN 30','Данные',2]
  ];
  const name=k=>devices[k][0],layer=k=>Math.floor(Math.min(6,k)/2);
  const title=l=>name(l.a)+' ↔ '+name(l.b);
  const key=l=>l.a*10+l.b;
  const edge=(a,b)=>({a,b,rate:1000,mask:b>=6?1<<(b-6):7});
  const baseLinks=()=>[[0,2],[2,4],[4,6],[4,7],[4,8]].map(p=>edge(...p));
  const setup=()=>({installed:[0,2,4,6,7,8],links:baseLinks(),previous:null,history:[]});
  function net(n=site()){
    state.fabric??=[];
    return state.fabric[n]??=setup()
  }
  const link=(r,k)=>r.links.find(l=>key(l)===k);
  const incident=(n=site())=>state.queue.find(q=>q.id==='crisis'&&tenant(q)===n);
  const major=q=>q?.id==='crisis'||q?.id==='uplink';
  const ports=(r,k)=>r.links.filter(l=>l.a===k||l.b===k);
  const speedLabel=v=>v<1000?v+' Мбит/с':v/1000+' Гбит/с';
  const tags=l=>[10,20,30].filter((v,i)=>l.mask&(1<<i)).join(' · ');
  const segment=k=>[3,7,9].includes(k)?8:7;
  const demand=q=>[1450,1800,1250][q.flow]+(q.sample||0)*50;
  // Measurements stay consistent between screens, retries and restored sessions.
  function report(q,i){
    const sample=q.sample||0;
    return observation(q,i)
      .replace('32%',(32+sample*4)+'%')
      .replace('24/24',(24+4*sample)+'/'+(24+4*sample))
      .replace('128 ',(128+8*sample)+' ')
      .replace('920 ',(920+35*sample)+' ')
      .replace('48 с',(48+4*sample)+' с')
      .replace('№71','№'+(71+sample))
      .replace('60 с',(60+15*sample)+' с')
      .replace('8/8',(8+2*sample)+'/'+(8+2*sample))
  }
  // Forward through a common gateway, carrying each endpoint's VLAN on its trunk.
  function path(r,kind,skip=-1){
    const paths=[];
    for(const gw of [2,3]){
      const links=r.links.filter(l=>key(l)!==skip);
      const legs=end=>links.filter(l=>l.b===end&&l.mask&(1<<(end-6))).flatMap(l=>{
        const trunk=links.find(c=>c.a===gw&&c.b===l.a&&c.mask&(1<<(end-6)));
        return trunk?[[l,trunk]]:[]
      });
      const targets=kind===2?links.filter(l=>l.b===gw).map(l=>[l]):legs(7+kind).map(p=>p.reverse());
      for(const src of legs(kind===2?7:6))for(const dst of targets){
        const hops=[...src,...dst];
        paths.push({hops,rate:Math.min(...hops.map(l=>l.rate)),labels:[name(src[0].b),name(src[0].a),name(gw),...dst.map(l=>name(kind===2?l.a:l.b))]})
      }
    }
    return paths.sort((a,b)=>b.rate-a.rate)[0]
  }
  const routeNames=['ПК → приложения','ПК → данные','Почта → интернет'];
  const routes=(r,skip=-1)=>routeNames.map((_,i)=>path(r,i,skip));
  const missing=r=>routes(r).map((p,i)=>!p?routeNames[i]:'').filter(Boolean);
  function down(k,n=site()){
    if(!k||k[0]!=='s'||['s0','s5','s8'].includes(k))return false;
    const r=state.fabric?.[n];
    if(!r)return false;
    return !path(r,segment(+k.slice(1))-7)||k==='s6'&&!path(r,2)
  }
  const flows=[
    {service:2,dep:9,title:'1С зависает при проведении',msg:'У трёх отделов документ висит по минуте. Кофе уже закончился, проводка всё ещё идёт.',app:'Очередь рабочих процессов',data:'Блокировка в базе',act:'Пересоздать пул 1С',depAct:'Завершить зависшую сверку БД',signal:'rphost · 24/24 обработчика заняты, CPU 96%',trace:'DB-01 · ожидание блокировки 48 с · сверка №71'},
    {service:3,dep:7,title:'Общие файлы открываются через раз',msg:'У всех в отделе смета открывается с третьей попытки. Коллеги уже пробуют открывать её хором.',app:'Зависшие сеансы SMB',data:'Конкуренция со снимком тома',act:'Пересобрать пул SMB',depAct:'Перенести снимок тома на ночь',signal:'SMB · 128 зависших сеансов, очередь запросов растёт',trace:'BACKUP · идёт снимок тома FS-01 · задержка записи 920 мс'},
    {service:6,dep:1,title:'Почта доходит с опозданием',msg:'Приглашение на совещание пришло через полчаса после совещания. Повезло, но директор просит разобраться.',app:'Зависшие обработчики отправки',data:'Устаревший ответ DNS',act:'Перезапустить обработчики очереди',depAct:'Обновить кэш маршрутов DNS',signal:'SMTP · 16/16 обработчиков заняты · передача не начинается',trace:'DC-01 · MX из старого кэша, повтор разрешения через 60 с'}
  ];
  const testNames=['Путь и потери','Журналы службы','Ресурсы хоста','Зависимости'];
  const roles=[2,3,1,4],durations=[6,8,7,9];
  const subject=q=>q.id==='crisis'?'L3 · '+flows[q.flow].title:cases[q.id].title;
  const message=q=>q.id==='crisis'?flows[q.flow].msg:cases[q.id].msg;
  const uid=()=>idsHere().find(i=>!people[i].lang&&!state.away.includes(i)&&!state.queue.some(q=>q.who===i))??firm().start;
  const addEvent=(n,text,bad=false)=>{
    log('Инфраструктура · '+companies[n].tag,text,bad?'bad':'ok');tell(companies[n].tag+' · '+text)
  };
  function ticket(id,fields){
    const i=uid(),q={id,who:i,n:++state.num,day:state.day,time:clock(state.min),step:0,wrong:[],asked:false,checked:false,age:0,limit:id==='crisis'?100:60,...fields};
    state.queue.push(q);if(!open())state.sel=q.n;
    addEvent(site(),'№'+q.n+' · '+subject(q),true);
    return q
  }
  function observation(q,i){
    const f=flows[q.flow],n=tenant(q),r=net(n),target=nodes[f.service][0],dep=nodes[f.dep][0];
    const p=path(r,q.flow),part=link(r,q.line);
    if(i>0&&(down('s'+f.service,n)||dc.blocked('s'+f.service,n)))return target+' недоступен. Повтори проверку после восстановления связи.';
    if(i===3&&(down('s'+f.dep,n)||dc.blocked('s'+f.dep,n)))return dep+' недоступен. Проверь питание и маршруты.';
    const transit=q.root===0||q.root===3,service=q.root===1;
    if(p&&q.root===3&&i===0)return p.labels.join(' → ')+' · поток '+demand(q)+' Мбит/с, путь рассчитан на '+p.rate+' Мбит/с. Отбрасывание пакетов, CRC 0.';
    if(i===0)return !p?'Маршрут недоступен. Проверь связи и VLAN.':p.labels.join(' → ')+' · '+speedLabel(p.rate)+
      (transit&&part?'. Потери 32%, растут ошибки CRC на участке '+title(part)+'.':'. Потери 0%, RTT 2 мс. Ошибок CRC нет.');
    if(q.root===3&&i===3)return 'С '+q.time+' идёт фоновая выгрузка. Трафик вырос до '+demand(q)+' Мбит/с.';
    if(i===1)return target+' · '+(service?f.signal:transit?'соединение сброшено, повтор передачи через 5 с.':'тайм-аут ответа от '+dep+'. Очередь ждёт.');
    if(i===2)return target+' · '+(service?(q.flow===0?'CPU 96%':'очередь обработки переполнена')+', диск отвечает за 3 мс.':q.root===2&&q.flow===1?'CPU 26%, диск отвечает за 920 мс.':'CPU в норме, ОЗУ доступна, диск отвечает за 3 мс.');
    return target+' → '+(q.root===2?f.trace:dep+' · '+(transit?'локальная проверка прошла за 4 мс. На внешнем пути повторы.':'ответ за 4 мс. Очереди на стороне зависимости нет.'))
  }
  function generate(training=false,which,reason){
    const n=site(),r=net();
    if(incident()||missing(r).length)return;
    const flow=which??pick([0,1,2]),root=reason??pick([0,1,2,3]),p=path(r,flow),sample=(state.day+state.num+n)%3;
    const line=key(pick([...new Set(p.hops)]));
    if(root===0&&path(r,flow,line)||root===3&&p.rate>=demand({flow,sample})){
      if(!training){
        credit(600);addEvent(n,'Сеть выдержала сбой · предотвращён инцидент · +600 ₽');return
      }
      return generate(true,flow,pick([1,2]))
    }
    const q=ticket('crisis',{flow,root,line,training,sample,probes:[],reports:[],attempts:0});
    changeStress(4);return q
  }
  function credit(amount){
    state.career.fund+=amount;state.opsReward=(state.opsReward||0)+amount
  }
  function close(q,why){
    if(!state.queue.includes(q))return;
    const n=tenant(q),r=net(n);
    state.queue=state.queue.filter(t=>t!==q);
    countClosed([q],n);
    if(!open())state.sel=state.queue[0]?.n||0;
    if(state.job?.noc===q.n)state.job=null;
    const paid=q.id==='crisis'&&!q.training;
    if(paid){credit(600);grantXP([q])}
    changeStress(paid?-14:-4);releaseStaff();
    const text='№'+q.n+' · '+why+(paid?' · отделу +600 ₽, тебе +40 XP и 200 ₽ к возможной премии':'');
    r.history.unshift({text,when:'Д'+state.day+' · '+clock(state.min),label:subject(q)});
    r.history.length=Math.min(5,r.history.length);
    addEvent(n,text)
  }
  function reconcile(r){
    const fault=localQueue().find(q=>q.id==='uplink'),q=incident();
    if(missing(r).length){if(!fault){ticket('uplink',{});changeStress(4)}return}
    if(fault)close(fault,'Все три маршрута снова доступны.');
    if(q?.root===3&&path(r,q.flow).rate>=demand(q))close(q,'Каналу не хватало ёмкости. Поток проходит по новому маршруту.');
    if(q?.root===0&&(!link(r,q.line)||path(r,q.flow,q.line)))close(q,'Потери на линии. Проверочный пакет дошёл по исправному пути.')
  }
  function affected(k,n=site()){
    const q=incident(n);
    return q&&k==='s'+flows[q.flow].service?q:null
  }
  function trace(k,n=site()){
    const q=affected(k,n);return q?report(q,1):''
  }
  function route(k){
    if(!state.fabric?.[site()]||!k?.startsWith('s')||['s0','s5','s8'].includes(k))return '';
    const way=path(net(),segment(+k.slice(1))-7);
    return '\nИнфраструктура · '+(way?way.labels.join(' → ')+' · '+speedLabel(way.rate):'маршрут не найден')
  }
  function unavailable(q){
    if(!q)return false;
    if(major(q))return true;
    const k=labs[q.id]?labTarget(q):scope(q.id,q.who);
    return down(k,tenant(q))
  }
  function busy(i){
    for(const q of state.queue)if(q.id==='crisis'){
      const task=q.probes.find(p=>p.worker===i);
      if(task)return {task,q}
    }
    return null
  }
  function observe(q,test,worker){
    const who=worker<0?'Ты':firstName(worker);
    const line=report(q,test);
    q.reports.unshift({test,who,line,time:'Д'+state.day+' · '+clock(state.min)});
    q.reports.length=Math.min(12,q.reports.length);
    addEvent(tenant(q),'№'+q.n+' · '+who+' · '+testNames[test]+' · '+line)
  }
  function milestones(){
    const lv=state.career.level;
    if(lv<7)return [];
    if(state.l3Day!==state.day||!state.l3Windows){
      state.l3Day=state.day;
      state.l3Windows=[100,250,400].map(t=>t+Math.floor(Math.random()*31)-15)
    }
    return state.l3Windows.slice(0,lv>=20?3:lv>=14?2:1)
  }
  function next(events){
    const t=milestones().find(v=>v>state.min);
    if(t)events.push([t,'Проверка инфраструктуры']);
    for(const q of state.queue)if(q.id==='crisis')for(const p of q.probes)events.push([state.min+p.left,firstName(p.worker)+' · '+testNames[p.test]])
  }
  function minute(){
    let changed=false;
    const seq=milestones().indexOf(state.min);
    if(seq>=0){
      const start=(state.day-1+seq)%countSites();
      for(let j=0;j<countSites();j++){
        const n=(start+j)%countSites();
        if(incident(n)||missing(net(n)).length)continue;
        atSite(n,()=>generate());changed=true;break
      }
    }
    for(const q of state.queue)if(q.id==='crisis'){
      for(const p of [...q.probes]){
        const w=state.career.staff[p.worker];
        if(!w?.on||!canWork(w,p.worker)){
          q.probes=q.probes.filter(a=>a!==p);addEvent(tenant(q),'Проверка приостановлена. Назначь исполнителя заново.',true);changed=true;continue
        }
        w.worked=true;
        if(--p.left<=0){
          q.probes=q.probes.filter(a=>a!==p);
          q.credited??=[];
          if(!q.credited.includes(p.test)){w.xp+=5;w.todayXP+=5;q.credited.push(p.test)}
          observe(q,p.test,p.worker);changed=true
        }
      }
      if(tab==='network'&&page==='case'&&q.probes.length)changed=true
    }
    return changed
  }
  function newDay(){
    state.opsReward=state.opsSpent=0;
    for(const q of state.queue)if(q.id==='crisis')for(const task of q.probes){
      const w=state.career.staff[task.worker];
      if(w?.on&&canWork(w,task.worker))w.worked=true
    }
  }
  function solve(q){
    const f=flows[q.flow];
    if(q.root===3)return close(q,'Фоновая выгрузка занимала весь канал. Лимит применён, задержки исчезли.');
    close(q,(q.root===1?f.app:f.data)+'. '+(q.root===1?f.act:f.depAct)+' · контрольный запрос прошёл.')
  }
  function restarted(k){
    const q=affected(k);
    if(q?.root===1&&!down(k)&&!dc.blocked(k)){solve(q);return true}
  }
  function complete(j){
    const q=ticketByNo(j.noc);
    if(q?.id==='crisis'){
      const f=flows[q.flow];
      if(j.test!=null)observe(q,j.test,-1);
      else if(j.patch!=null){
        if(q.root===0&&q.line===j.patch&&link(net(),j.patch)){q.line=-1;reconcile(net())}
        else{recordMistake(q);changeStress(6);addEvent(site(),'Диагностика линии чистая. Симптомы сохранились. Стресс +6.',true)}
      }
      else if(missing(net()).length||dc.blocked('s'+f.service)||j.fix===2&&dc.blocked('s'+f.dep)){
        addEvent(site(),'Нет доступа к узлу. Проверь маршруты и питание.',true)
      }else if(j.fix===q.root)solve(q);
      else{
        q.attempts++;recordMistake(q);changeStress(6);
        q.feedback=['Сверка прошла. Время ответа всё ещё измеряют в кружках кофе.','Процессы свежие, проблема прежняя. Бухгалтерия просит вернуть старый зависон.','Соседняя система ответила «у меня всё хорошо». Пользователи не согласны.','Выгрузка притихла. Жалобы продолжают поступать на полной скорости.'][j.fix];
        addEvent(site(),q.feedback,true)
      }
    }
    update();if(state.min===540)summary()
  }
  let page='nodes',selection=4,connecting=null,activeLink=null,preview=null,current=null;
  const button=(code,text,style='opBtn',off=false)=>'<button data-do="ops:'+code+'" class="'+style+'" '+(off?'disabled':'')+'>'+text+'</button>';
  const pause=(title,body)=>modal(title,body+btn('close','Отмена','action'));
  function select(n=site()){
    const r=net(n);
    if(current!==r){selection=4;connecting=activeLink=preview=null;current=r}
    return r
  }
  function sub(name){
    page=name;tab='network';connecting=activeLink=preview=null;mode='main'
  }
  function detail(q){
    const critical=q.id==='crisis',label=critical?'Открыть расследование':'Открыть конструктор';
    return '<div class="report note">'+(critical?'L3 · Решение принимает руководитель. Команда может собрать диагностику.':'Проверь схему и доступность сегментов компании.')+'</div>'+
      button(critical?'case':'map',ic('network')+label,'action primary')
  }
  function durationFor(i,k){
    if(i<0)return durations[k];
    const w=state.career.staff[i];
    return Math.max(2,durations[k]+2-crewLevel(w)-(w.role===roles[k]?3:0)+(site()&&w.zone!==site()?2:0))
  }
  function selectWorker(q,k){
    pause(testNames[k],'<p>Проверки можно вести параллельно. У сотрудника обычная заявка подождёт, затем продолжится с того же шага.</p>'+
      button('give-'+k+'-me','Проверю сам'+mins(durationFor(-1,k)),'action primary',!!state.job)+
      state.career.staff.map((w,i)=>{
        const why=!w.on?'Приостановлен':busy(i)?'Ведёт проверку':!canWork(w,i)?'Нет бюджета':w.job?'Поставит №'+w.job.n+' на паузу':'Свободен';
        return button('give-'+k+'-'+i,'<span>'+staffAt(i)[0]+'<small>'+teamNames[w.role]+' · '+why+' · '+(w.worked?'ставка учтена':'ставка '+money(staffAt(i)[4]))+'</small></span>'+mins(durationFor(i,k)),'action opWorker',!w.on||!!busy(i)||!canWork(w,i))
      }).join('')+'<p class="sub">Первый отчёт сотрудника по каждому виду проверки даёт 5 XP. Зарплата резервируется на смену.</p>')
  }
  function give(q,k,i){
    if(!q||!testNames[k]||q.probes.some(t=>t.test===k)||state.job?.noc===q.n&&state.job.test===k)return;
    const w=state.career.staff[i];
    if(i<0?state.job:!w?.on||busy(i)||!canWork(w,i))return;
    dlg.close();
    if(i<0)return startJob({kind:'review',noc:q.n,test:k,label:'L3 · '+testNames[k]},durationFor(i,k));
    w.worked=true;q.probes.push({worker:i,test:k,left:durationFor(i,k)});
    addEvent(site(),firstName(i)+' · '+testNames[k]+' по №'+q.n);update()
  }
  function record(r,cost,text,remember=true){
    if(cost>0&&cost>available()){tell('Не хватает денег в бюджете отдела');return false}
    if(cost){state.career.fund-=cost;state.opsSpent=(state.opsSpent||0)+cost}
    if(remember)r.previous=r.links.map(l=>({...l}));
    addEvent(site(),text+(cost?' · −'+money(cost):''));return true
  }
  function edit(r,a,b){
    if(a>b)[a,b]=[b,a];
    if(!r.installed.includes(a)||!r.installed.includes(b)||layer(b)!==layer(a)+1)return tell('Соединяй соседние столбцы. Например, шлюз и коммутатор.');
    const l=link(r,a*10+b),draft=l||edge(a,b);
    if(!l&&[a,b].some(i=>ports(r,i).length>=devices[i][2]))return tell('Свободных портов нет');
    activeLink=draft;
    const trunk=b===4||b===5;
    pause(title(draft),'<p>'+(trunk?'Отметь VLAN, которые пропускает транк.':'Порт · '+(b<4?'провайдер':name(b)))+'</p>'+
      '<label class="opRate">Ёмкость <select id="opRate">'+[100,1000,10000].map(v=>'<option value="'+v+'" '+(draft.rate===v?'selected':'')+'>'+speedLabel(v)+'</option>').join('')+'</select></label>'+
      (trunk?'<div class="opTags">'+[0,1,2].map(j=>'<label><input type="checkbox" class="opTag" '+(draft.mask&(1<<j)?'checked':'')+'> VLAN '+(j+1)+'0</label>').join('')+'</div>':'')+
      '<p class="sub">Настройка действует сразу. 10 Гбит/с требуют модуль за 300 ₽ при повышении скорости. Откат связей не возвращает деньги.</p>'+
      button('apply',l?'Применить':'Соединить','action primary')+(l?button('replace','Заменить линию · 100 ₽','action',available()<100)+(incident()?button('patch','Восстановить вручную · 16 мин','action',!!state.job):'')+button('unlink','Отключить линию','action'):''))
  }
  function configure(r,a){
    if(!activeLink||!dlg.open)return;
    const k=key(activeLink),old=link(r,k),l={...activeLink};
    if(a==='apply'){
      l.rate=Number($('#opRate').value);
      if($('.opTag'))l.mask=Array.from(document.querySelectorAll('.opTag')).reduce((mask,el,i)=>mask|(el.checked?1<<i:0),0);
      if(!l.mask)return $('#opRate').closest('dialog').querySelector('.sub').textContent=localText('Выбери хотя бы один VLAN.');
    }
    const price=a==='replace'?100:a==='apply'&&l.rate===10000&&old?.rate!==10000?300:0;
    if(price>0&&price>available())return dlg.querySelector('.sub').textContent=localText('Не хватает денег. Доступно '+money(available()));
    if(!record(r,price,title(l)+' · '+(a==='apply'?speedLabel(l.rate):a==='replace'?'линия заменена':'линия отключена')))return;
    if(a==='unlink')r.links=r.links.filter(v=>key(v)!==k);
    else if(a==='apply'){if(old)Object.assign(old,l);else r.links.push(l)}
    const q=incident();
    if(q?.root===0&&q.line===k&&a==='replace')q.line=-1;
    dlg.close();activeLink=connecting=preview=null;reconcile(r);update()
  }
  function action(arg){
    const [a,b,c]=arg.split('-'),k=+b,r=select(),q=incident();
    if(['nodes','map','case'].includes(a)){sub(a);window.scrollTo(0,0)}
    if(a==='patch'&&activeLink&&dlg.open&&q&&!state.job){
      const cable=activeLink;dlg.close();activeLink=connecting=preview=null;
      return startJob({kind:'review',noc:q.n,patch:key(cable),label:'Ремонт · '+title(cable)},16)
    }
    if(['apply','unlink','replace'].includes(a))return configure(r,a);
    if(a==='help')return modal('Как читать схему','<p>Провайдер → шлюз → коммутатор → сегмент. Выбери узел, нажми «Соединить» и выбери устройство в соседнем столбце. На каждом конце нужен свободный порт.</p><p>Рабочие места (10) обращаются к приложениям (20) и данным (30) через общий шлюз. Транк между коммутатором и шлюзом должен пропускать нужные VLAN. Почте нужен выход от приложений к провайдеру.</p><p>Проверка резерва временно исключает из расчёта одно устройство или линию. Изменения на рабочей схеме сразу влияют на диагностику и заявки. При равной доступности выбирается самый быстрый путь.</p>'+btn('close','К схеме','action primary'));
    if(a==='visit'&&incident(k)){switchSite(k);sub('case');update();return}
    if(a==='node'){
      if(!devices[k])return;
      if(!r.installed.includes(k)){
        const price=devices[k][3];
        return pause('Подключить '+name(k)+'?','<p>'+devices[k][1]+' · портов '+devices[k][2]+'. После покупки соедини его с соседними узлами. Доступно '+money(available())+'.</p>'+button('buy-'+k,'Купить · '+money(price),'action primary',available()<price))
      }
      if(connecting!=null&&k!==connecting)return edit(r,connecting,k);
      selection=k;connecting=preview=null
    }
    if(a==='buy'&&devices[k]?.[3]&&!r.installed.includes(k)&&dlg.open){
      if(!record(r,devices[k][3],'Установлен '+name(k),false))return;
      r.installed.push(k);selection=k;connecting=preview=null;dlg.close()
    }
    if(a==='connect'){connecting=connecting==null?selection:null;preview=null}
    if(a==='line'){const l=link(r,k);if(l)return edit(r,l.a,l.b)}
    if(a==='simulate')preview=preview===k?null:k;
    if(a==='isolate')preview=preview===-selection-2?null:-selection-2;
    if(a==='clear')preview=null;
    if(a==='undo'&&r.previous){
      r.links=r.previous;r.previous=null;preview=connecting=null;
      addEvent(site(),'Отменено последнее изменение схемы');reconcile(r)
    }
    if(a==='reset')return pause('Вернуть исходные связи?','<p>Сеть вернётся к пяти штатным линиям. Купленные устройства останутся. Откат не возвращает деньги.</p>'+button('restore','Вернуть связи','action primary'));
    if(a==='restore'&&dlg.open){
      record(r,0,'Восстановлены исходные связи');r.links=baseLinks();preview=connecting=null;dlg.close();reconcile(r)
    }
    if(a==='train'&&!q){
      if(missing(r).length)return tell('Сначала восстанови маршруты в конструкторе.');
      return pause('Вызвать учебный инцидент?','<p>Причина скрыта. Учения занимают время. Они не влияют на премию, доверие и процент закрытия. Выбери симптом.</p>'+flows.map((f,i)=>button('scenario-'+i,f.title,'action')).join(''))
    }
    if(a==='scenario'&&dlg.open&&!q&&flows[k]){dlg.close();generate(true,k);sub('case')}
    if(a==='ask'&&q)return selectWorker(q,k);
    if(a==='give'&&dlg.open)return give(q,k,c==='me'?-1:+c);
    if(a==='cancel'&&q){q.probes=q.probes.filter(p=>p.test!==k);tell('Сбор отменён. Сотрудник вернулся к очереди.')}
    if(a==='fix'&&q&&!state.job){
      const f=flows[q.flow];
      if(k===0){sub('map');update();return}
      return pause([null,f.act,f.depAct,'Ограничить фоновую выгрузку'][k],'<p>Изменение займёт '+(k===1?10:14)+' мин. Если гипотеза не подтвердится, стресс вырастет на 6.</p>'+button('run-'+k,'Применить и проверить','action primary'))
    }
    if(a==='run'&&q&&dlg.open&&!state.job&&[1,2,3].includes(k)){
      const f=flows[q.flow];dlg.close();
      return startJob({kind:'review',noc:q.n,fix:k,label:k===1?f.act:k===2?f.depAct:'Ограничить фоновую выгрузку'},k===1?10:14)
    }
    if(a==='logs'&&q){dst='s'+flows[q.flow].service;tab='diag';tool='logs';runProbe('logs')}
    update()
  }
  const glyphs=[
    ['.....xxx.....','...xxwwwxx...','..xwwwwwwwx..','.xwwwwwwwwwx.','xwwwxwwwwwwwx','xxxxxxxxxxxxx','..x...x...x..','..x...x...x..'],
    ['......x......','....xxxxx....','..xx..x..xx..','......x......','..x.......x..','..x.......x..','xxxxxxxxxxxxx','xwwwwwwxwxwxx','xxxxxxxxxxxxx'],
    ['xxxxxxxxxxxxx','xwwwwwxxxxxxx','xxxxxxxxxxxxx','.............','xxxxxxxxxxxxx','xwxwxwxwxwxwx','xxxxxxxxxxxxx','..x.......x..'],
    ['xxxxxxxxxxxxx','xwwwwwwwwwwwx','xwwwwxxxxwwwx','xwwwxxwwwwwwx','xwwwwwwwwwwwx','xxxxxxxxxxxxx','......x......','...xxxxxxx...']
  ];
  const color=['#77ddff','#bfa5ff','#6aeec1','#ffc576'];
  const coords=k=>[112+210*layer(k),k>=6?87+126*(k-6):148+128*(k%2)];
  const isOff=l=>preview===key(l)||preview!=null&&preview<=-2&&[l.a,l.b].includes(-preview-2);
  function board(r){
    const wires=r.links.map(l=>{
      const [x,y]=coords(l.a),[u,v]=coords(l.b);
      const bend=(x+u)/2;
      const d='M'+(x+64)+' '+y+' C'+bend+' '+y+' '+bend+' '+v+' '+(u-64)+' '+v;
      return '<path class="casing" d="'+d+'"/><path class="'+(isOff(l)?'simulated':l.rate===100?'thin':l.rate===10000?'fast':'live')+'" d="'+d+'"/>'
    }).join('');
    return '<div class="opScroll"><div class="opCanvas">'+
      ['Провайдеры','Маршрутизация','Ядро','Сегменты'].map((s,k)=>'<b style="left:'+(112+210*k)/8.44+'%">'+s+'</b>').join('')+
      '<svg class="opWires" viewBox="0 0 844 410" preserveAspectRatio="none">'+wires+'</svg>'+
      devices.map(([title,sub,max,cost],i)=>{
        const installed=r.installed.includes(i),x=layer(i),[left,top]=coords(i);
        const info=i<6?'Порты '+ports(r,i).length+'/'+max:sub;
        return '<button data-do="ops:node-'+i+'" style="--op:'+color[x]+';left:'+left/8.44+'%;top:'+top/4.1+'%" class="opNode'+(installed?'':' ghost')+(selection===i?' picked':'')+(connecting!=null&&Math.abs(layer(connecting)-x)===1&&installed?' suitable':'')+'">'+
          (installed?sprite(glyphs[x],{x:color[x],w:'#302f51'},2):'<strong>＋</strong>')+'<b>'+title+'</b><small>'+(installed?info:money(cost))+'</small></button>'
      }).join('')+'</div></div>'
  }
  function diagram(r){
    const selected=devices[selection],attached=ports(r,selection);
    const paths=routes({...r,links:r.links.filter(l=>!isOff(l))});
    const trial=preview==null?'':preview<0?name(-preview-2):title(link(r,preview));
    const q=incident();
    return '<div class="opLayout"><div><section class="frame opBoard"><div class="opHead"><b>'+firm().domain+'</b><span>'+r.links.length+' линий</span>'+button('help',ic('help',16)+' Как собрать')+'</div>'+
      board(r)+'<div class="opLegend"><span>100 Мбит/с</span><span>1 Гбит/с</span><span>10 Гбит/с</span></div></section>'+
      '<section class="frame opPaths"><div class="opHead"><b>'+(trial?'Тест без '+trial:'Доступность маршрутов')+'</b>'+(trial?button('clear','Выйти из теста'):'<small>Текущая схема</small>')+'</div>'+
      paths.map((p,i)=>'<div class="opPath"><b>'+routeNames[i]+'</b><span>'+(p?p.labels.join(' → '):'Путь не найден')+'</span><strong class="'+(p?'':'lost')+'">'+(p?speedLabel(p.rate):'Нет связи')+'</strong></div>').join('')+'</section></div>'+
      '<section class="frame opSide"><div class="opHead"><h2>'+name(selection)+'</h2><small>'+attached.length+'/'+selected[2]+' портов</small></div><p>'+selected[1]+(selection===6?' · '+firm().size+' ПК':selection===7?' · DC, APP, MAIL, PRINT'+specialKeys().map(s=>' · '+nodes[s][0]).join(''):selection===8?' · FS, DB, BACKUP':'')+'</p>'+
      button('connect',connecting==null?ic('network',16)+' Соединить':'Отменить соединение','action primary')+
      (connecting!=null?'<div class="opHint">Выбери второй узел в соседнем столбце. Для новой ветки можно купить резервное устройство.</div>':'')+
      '<h3>Линии</h3>'+attached.map(l=>'<div class="opLink">'+button('line-'+key(l),'<span><b>'+name(selection===l.a?l.b:l.a)+'</b><small>'+speedLabel(l.rate)+(l.a>=2?' · VLAN '+tags(l):'')+'</small></span>'+ic('settings',15),'opEdit')+button('simulate-'+key(l),preview===key(l)?'Сброс':'Тест')+'</div>').join('')+
      button('isolate',preview===-selection-2?'Завершить проверку':'Проверить отказ узла','action')+
      '<p>Тест исключит линию или узел только из проверки маршрутов. Конфигурация и заявки сохранятся.</p>'+
      '<div class="opHead">'+button('undo','Отменить правку','opBtn',!r.previous)+button('reset','Исходная схема','plain')+'</div>'+
      (q?button('case','← К расследованию №'+q.n,'action'):'')+'</section></div>'
  }
  function investigation(r,q){
    const history=r.history.length?'<section class="frame opPast"><h3>Разбор инцидентов</h3>'+r.history.map(h=>'<div><b>'+h.when+' · '+h.label+'</b><p>'+h.text+'</p></div>').join('')+'</section>':'';
    if(!q)return '<section class="frame opEmpty">'+ic('diag',35)+'<h2>Критических инцидентов нет</h2><p>С 7-го уровня команда передаёт тебе массовые сбои. С 14-го и 20-го уровней проверок станет больше. Собирай данные сам или поручай их коллегам. Решение за тобой.</p>'+button('train','Вызвать учебный инцидент','opBtn primary')+'</section>'+history;
    const f=flows[q.flow],j=state.job?.noc===q.n?state.job:null;
    return '<section class="frame opLead"><div class="opHead"><b>L3 · №'+q.n+' · '+firm().tag+(q.training?' · учения':'')+'</b>'+deadlineText(q)+'</div><h2>'+f.title+'</h2><p>'+f.msg+'</p></section>'+
      '<div class="opLayout"><div><section class="frame opTests"><div class="opHead"><h2>Сбор диагностики</h2><small>'+new Set(q.reports.map(e=>e.test)).size+' из 4 проверок</small></div>'+
      '<p>Назначь разные проверки коллегам. Пока они работают, можешь проверить что-то сам.</p>'+
      '<div class="opCards">'+testNames.map((name,i)=>{
        const task=q.probes.find(p=>p.test===i),mine=j?.test===i,done=q.reports.some(e=>e.test===i);
        return '<div><b>'+ic(['network','log','server','diag'][i],17)+name+'</b>'+
          (task||mine?'<small>'+(mine?'Ты':firstName(task.worker))+' · ещё '+(mine?j.left:task.left)+' мин</small>'+btn('skip','Дальше','opBtn')+(task?button('cancel-'+i,'Отменить','plain'):''):
          '<small>'+(done?'✓ Отчёт готов':'Самостоятельно · '+durations[i]+' мин')+'</small>'+button('ask-'+i,done?'Повторить':'Выбрать исполнителя'))+'</div>'
      }).join('')+'</div><h3>Отчёты</h3>'+
      (q.reports.map(e=>'<div class="opReport"><b>'+e.who+' · '+testNames[e.test]+'</b><small>'+e.time+'</small><p>'+e.line+'</p></div>').join('')||'<p>Здесь появятся результаты по мере готовности.</p>')+'</section></div>'+
      '<section class="frame opSide"><h2>Решение руководителя</h2><p>Сопоставь данные, затем проверь гипотезу. Ошибка добавит 6 пунктов стресса.</p>'+
      button('fix-0','Проверить и изменить схему','action')+button('fix-1',f.act+mins(10),'action',!!state.job)+button('fix-2',f.depAct+mins(14),'action',!!state.job)+button('fix-3','Ограничить фоновую выгрузку'+mins(14),'action',!!state.job)+
      (q.feedback?'<div class="opHint">'+q.feedback+'</div>':'')+'<h3>Сервисы</h3><div class="opTools">'+
      [f.service,f.dep].map(id=>btn('node:s'+id,nodes[id][0]+' ↗','opBtn')).join('')+button('logs','Журнал')+'</div>'+
      '<p>'+(q.training?'Учения · без награды':'За решение · −14 стресса, 40 XP, 600 ₽ отделу, 200 ₽ к возможной личной премии')+'</p></section></div>'+history
  }
  function view(){
    const q=incident(),r=page==='nodes'?null:select();
    const tabs=[['nodes','Узлы','network'],['map','Конструктор','tool'],['case','Инциденты L3','diag']];
    const others=companies.slice(0,countSites()).map((c,i)=>i!==site()&&incident(i)?button('visit-'+i,'L3 · '+c.tag):'').join('');
    return '<div class="opNav"><div>'+tabs.map(([a,t,i])=>button(a,ic(i,16)+t+(a==='case'&&q?' ●':''),'opBtn'+(a===page?' primary':''))).join('')+others+'</div>'+
      (page==='nodes'?'<small>Сеть и сервисы · '+firm().tag+'</small>':'<b>Отдел · '+money(available())+'</b>')+'</div>'+
      (page==='nodes'?networkView():page==='map'?diagram(r):investigation(r,q))
  }
  return {next,minute,newDay,complete,restarted,busy,subject,message,detail,major,unavailable,down,route,trace,action,view,
    warn:()=>state.queue.some(major),nodes:()=>{page='nodes'},
    loss:k=>[0,3].includes(affected(k)?.root),
    spike:(n,services)=>{const q=incident(n);return q?.flow===0&&q.root===1&&services.includes(2)}
  }
})();
