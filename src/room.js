// The physical layer is local to each fictional company. Network node IDs stay stable.
add('rack',8,2,'Нет доступа к сервису','У всего отдела пропала связь с сервером.','Другие сайты открываются.','Проверить размещение','Проверь серверную.','Восстановить питание и охлаждение','Восстановлена физическая инфраструктура.','На вкладке «Серверная» проверь питание, охлаждение и доступность хоста.');
cases.rack.infrastructure=true;
const regularCases=()=>Object.keys(cases).filter(id=>!cases[id].infrastructure);
const dc=(()=>{
  const types={
    node:{size:2,price:1600,title:'Сервер S16',label:'HV',color:'#67d9ff',info:'16 ядер · 48 ГБ RAM · 1 200 ГБ SSD'},
    pro:{size:3,price:3100,title:'Сервер X32',label:'HV',color:'#af99ff',info:'32 ядра · 96 ГБ RAM · 2 400 ГБ SSD · −10%'},
    gateway:{size:1,price:1800,title:'Контроллер обороны',label:'CTRL',color:'#ffbb58',watts:36,info:'Две дополнительные площадки для башен в этом секторе'},
    shaper:{size:1,price:2200,title:'Шейпер трафика',label:'QOS',color:'#55e9fa',watts:42,info:'Скорость целей −25% на среднем участке обоих путей сектора'},
    ups:{size:2,price:750,title:'ИБП 1,2 кВт',label:'UPS',color:'#ffbe63',info:'Резерв на 1 200 Вт для своей стойки'},
    fan:{size:1,price:480,title:'Блок охлаждения',label:'FAN',color:'#53edc3',info:'Снижает температуру стойки на 16 °C'}
  };
  const moduleInstalled=(n,k)=>!!state.rooms?.[n]?.items.some(x=>x.kind===k);
  const extraPads=n=>moduleInstalled(n,'gateway')?2:0;
  const slow=n=>moduleInstalled(n,'shaper')?25:0;
  const costs=[[16,320,'+16 ГБ RAM'],[600,420,'+600 ГБ SSD'],[8,1100,'Сменить CPU · +8 ядер']];
  const keys=['CPU','RAM','SSD','Нагрев'],colors=['#8c7aff','#42e3c0','#ffba64','#fd87ad'];
  const unit=i=>['A','B'][i];
  const unitNum=x=>unit(x.r)+' · U'+two(x.u);
  const isHost=x=>x.kind==='node'||x.kind==='pro';
  const fit=(a,b)=>a.every((v,i)=>v<=b[i]);
  const sum=rows=>rows.reduce((a,b)=>a.map((v,i)=>v+b[i]),[0,0,0]);
  const stats=a=>a[0]+' vCPU · '+a[1]+' ГБ RAM · '+a[2]+' ГБ SSD';
  const minus=(a,b)=>a.map((v,i)=>v-b[i]);
  const cpu=x=>x.kind==='pro'?32:16;
  const capacity=x=>[cpu(x)+(x.cores||0),cpu(x)*3+x.ram,cpu(x)*75+x.ssd];
  // A service follows its VM. Time is fixed when each step is started.
  const efficiency=x=>Math.min(40,(x.kind==='pro'?10:0)+(x.cores?15:0)+Math.min(2,x.ram/16)*5+Math.min(2,x.ssd/600)*5);
  function timeFor(base,host,n=site()){
    if(!base||!host?.startsWith('s'))return base;
    const r=state.rooms?.[n],vm=r&&locationOf(r,+host.slice(1)),x=vm&&item(r,vm.host);
    return x&&!x.off?Math.max(1,Math.round(base*(100-efficiency(x))/100)):base
  }
  const needs=id=>({1:[1,2,40],2:[4,8,120],3:[2,4,320],4:[1,2,30],6:[2,4,100],7:[2,4,460],9:[4,12,240]}[id]||[2,4,100]);
  const required=ids=>sum(ids.map(needs));
  const equipment=(kind,r,u,id)=>({kind,r,u,id,ram:0,ssd:0,off:false,hot:0});
  function create(n){
    const room={items:[],vms:[],limit:[85,90,90,72],samples:[],alarms:[],active:false,seq:0,vmSeq:0,day:state.day};
    const install=(k,r,u)=>room.items.push(equipment(k,r,u,++room.seq));
    for(let i=0;i<4;i++)install('node',i>>1,i%2?6:9);
    install('ups',0,1);install('fan',0,12);
    const vm=(host,services,cap)=>room.vms.push({id:++room.vmSeq,name:'VM-'+two(room.vmSeq),host,services,cap});
    vm(1,[1,4],[4,8,120]);vm(1,[2],[6,12,200]);vm(2,[9],[8,20,400]);vm(2,[6],[4,8,180]);
    vm(3,[3],[6,12,480]);vm(4,[7],[4,8,600]);
    const extra=extraGroups[n].map(i=>10+i);
    extra.forEach((s,i)=>vm([3,4,1,2,3,4][i],[s],[3,6,140]));
    return room
  }
  function room(n=site()){
    state.rooms??=[];
    return state.rooms[n]??=create(n)
  }
  const item=(r,id)=>r.items.find(x=>x.id===id);
  const vmBy=(r,id)=>r.vms.find(x=>x.id===id);
  const locationOf=(r,node)=>r.vms.find(v=>v.services.includes(node));
  const guests=(r,x)=>r.vms.filter(v=>v.host===x.id);
  const used=(r,x)=>sum(guests(r,x).map(v=>v.cap));
  const free=(r,x)=>minus(capacity(x),used(r,x));
  const name=x=>types[x.kind].label+'-'+two(x.id);
  const hosts=r=>r.items.filter(isHost);
  const height=x=>types[x.kind].size;
  const fits=(r,x,s,u)=>[0,1].includes(s)&&Number.isInteger(u)&&u>=1&&u+height(x)<=13&&
    !r.items.some(y=>y.id!==x.id&&y.r===s&&u<y.u+height(y)&&y.u<u+height(x));
  const nodesOn=(r,x)=>guests(r,x).flatMap(v=>v.services);
  const serviceName=id=>nodes[id][0];
  const names=ids=>ids.map(serviceName).join(' · ');
  function blocked(host,n=site()){
    if(!host||host[0]!=='s')return false;
    const r=state.rooms?.[n];
    if(!r)return false;
    const v=locationOf(r,+host.slice(1));
    return !!(v&&item(r,v.host).off)
  }
  function unavailable(q){
    if(!q)return false;
    if(q.id==='rack')return true;
    const k=labs[q.id]?labTarget(q):scope(q.id,q.who);
    return blocked(k,tenant(q))
  }
  function location(host){
    if(host[0]!=='s')return '';
    const r=room(),v=locationOf(r,+host.slice(1));
    if(!v)return '';
    const x=item(r,v.host);
    return unitNum(x)+' → '+name(x)+' → '+v.name
  }
  function link(id){
    const where=location('s'+id);
    return where?btn('dc:loc-'+id,ic('server',16)+where+ic('arrow',15),'link dcLocation'):''
  }
  function metrics(r,n){
    const t=state.min,active=state.defense?.wave;
    const queue=state.queue.filter(q=>tenant(q)===n&&q.id!=='rack');
    const racks=[0,1].map(s=>({watts:0,ups:0,fan:0}));
    const rows=hosts(r).map(x=>{
      const vms=guests(r,x),services=vms.flatMap(v=>v.services),c=capacity(x),allocated=used(r,x);
      const load=required(services),wave=(Math.sin(t*.14+x.id)+1)*.5;
      const demand=queue.filter(q=>services.includes(cases[q.id].sys)).length;
      const cores=services.reduce((a,k)=>a+needs(k)[0]*(.72+.31*Math.sin(t*.076+k*1.7)),0);
      const backup=services.includes(7)&&t>=390&&t<465;
      const utilization=noc.spike(n,services)?96:Math.round(Math.min(100,5+cores/c[0]*110+wave*8+demand*7+(active?9:0)+(backup?22:0)+vms.length*2));
      const ram=Math.min(100,Math.round(100*(load[1]*.6+allocated[1]*.35+demand+wave)/c[1]));
      const disk=Math.round(100*allocated[2]/c[2]);
      const watts=x.off?0:Math.round((x.kind==='pro'?123:83)+utilization*2.7+vms.length*6);
      racks[x.r].watts+=watts;
      return {id:x.id,watts,values:[x.off?0:utilization,x.off?0:ram,disk,0]}
    });
    for(const x of r.items){
      if(types[x.kind].watts)racks[x.r].watts+=types[x.kind].watts;
      if(x.kind==='fan'){racks[x.r].fan++;racks[x.r].watts+=28}
      if(x.kind==='ups')racks[x.r].ups+=1200
    }
    for(const row of rows){
      const x=item(r,row.id),zone=racks[x.r];
      row.values[3]=x.off?25:Math.max(28,Math.round(35+row.values[0]*.25+zone.watts*.025-16*zone.fan+
        (r.problem?.type==='heat'&&r.problem.r===x.r?36:0)-(r.mobile===x.r?36:0)))
    }
    return {rows,racks}
  }
  function startDay(r){
    r.day=state.day;r.samples=[];r.alarms=[];r.problem=null;r.mobile=null;
    for(const x of r.items)x.hot=0;
    if(r.active)schedule(r)
  }
  function schedule(r){
    const n=state.rooms.indexOf(r);
    const at=Math.max(state.min+25,150+n*87);
    if(at>520)return;
    const alt=(state.day+n-1)%4;
    r.plan={at,r:alt<2?1:0,type:alt%2?'heat':'power',manual:false}
  }
  function activate(){
    const r=room();
    if(!r.active){r.active=true;schedule(r)}
    sample(r,site());save()
  }
  function alarm(r,n,text,bad=false){
    r.alarms.unshift({at:clock(state.min),text,bad});r.alarms.length=Math.min(24,r.alarms.length);
    log('Серверная · '+companies[n].tag,text,bad?'bad':'ok');tell(companies[n].tag+' · '+text)
  }
  function sample(r,n){
    const {rows}=metrics(r,n);
    const point={at:state.min,data:Object.fromEntries(rows.map(row=>[row.id,row.values]))};
    if(r.samples.at(-1)?.at===state.min)r.samples.pop();
    r.samples.push(point);if(r.samples.length>61)r.samples.shift()
  }
  function trip(r,n,x,why,training=false){
    if(x.off)return;
    x.off=why;x.hot=0;x.alert='';
    if(r.problem?.r===x.r)r.problem.failed=true;
    atSite(n,()=>{
      for(const k of nodesOn(r,x)){
        recordHost('s'+k,name(x)+' · '+why+' · узел недоступен');
        const peopleHere=idsHere().filter(i=>!state.away.includes(i)&&!people[i].lang);
        const who=peopleHere.find(i=>!state.queue.some(q=>q.who===i))??peopleHere[k%peopleHere.length]??firm().start;
        addTicket('rack',who,k,training)
      }
    });
    alarm(r,n,name(x)+' · '+why+'. Остановлено сервисов · '+nodesOn(r,x).length,true);
    changeStress(4);releaseStaff()
  }
  function recover(r,n){
    const fixed=state.queue.filter(q=>tenant(q)===n&&q.id==='rack'&&!blocked('s'+q.node,n));
    if(!fixed.length)return;
    state.queue=state.queue.filter(q=>!fixed.includes(q));
    countClosed(fixed,n);
    changeStress(-Math.min(5,fixed.length*2));releaseStaff();
    if(!open())state.sel=state.queue[0]?.n||0;
    atSite(n,()=>fixed.forEach(q=>recordHost('s'+q.node,'Хост доступен · №'+q.n+' закрыта')));
    alarm(r,n,'Доступ восстановлен · '+numbers(fixed))
  }
  function eventTitle(e){return (e.type==='heat'?'Жара':'Отключение питания')+' · стойка '+unit(e.r)}
  function fire(r,n){
    const e=r.plan;r.plan=null;
    const gauge=metrics(r,n),zone=gauge.racks[e.r];
    const targets=hosts(r).filter(x=>x.r===e.r&&!x.off);
    if(e.type==='power'&&zone.ups<zone.watts)for(const x of targets)trip(r,n,x,'Сбой питания',!!e.manual);
    const eligible=targets.some(x=>nodesOn(r,x).length);
    if(e.type==='heat'){
      r.problem={...e,end:state.min+12,eligible};
      alarm(r,n,'Жара в стойке '+unit(e.r)+' на 12 минут. Проверь нагрев.',true);
      return
    }
    if(!targets.some(x=>x.off))prevent(r,n,e,eligible)
  }
  function prevent(r,n,e,eligible){
    const premium=!e.manual&&eligible?350:0;
    state.career.fund+=premium;state.prevented=(state.prevented||0)+premium;
    alarm(r,n,eventTitle(e)+' · без простоев'+(premium?' · отделу +350 ₽':''))
  }
  function minute(){
    let changed=false;
    for(const [n,r] of (state.rooms||[]).entries()){
      if(!r||!r.active)continue;
      if(r.day!==state.day)startDay(r);
      const t=state.min;
      if(r.plan&&t===r.plan.at-25){alarm(r,n,eventTitle(r.plan)+' через 25 мин',true);changed=true}
      if(r.plan&&t>=r.plan.at){fire(r,n);changed=true}
      if(r.problem&&t>=r.problem.end){
        if(!r.problem.failed)prevent(r,n,r.problem,r.problem.eligible);
        r.problem=null;changed=true
      }
      const {rows}=metrics(r,n);
      for(const y of rows){
        const x=item(r,y.id);
        if(x.off)continue;
        x.hot=y.values[3]>=80?x.hot+1:0;
        if(x.hot===1){alarm(r,n,name(x)+' · 80 °C или выше. До отключения 5 мин',true);changed=true}
        if(x.hot>=6){trip(r,n,x,'Перегрев',!!r.problem?.manual&&r.problem.r===x.r);changed=true;continue}
        const hit=y.values.map((v,i)=>v>=r.limit[i]?keys[i]:'').filter(Boolean).join(', ');
        if(hit&&hit!==x.alert&&t>=(x.cooldown||0)){
          alarm(r,n,name(x)+' · порог превышен · '+hit,true);changed=true;x.cooldown=t+15
        }
        x.alert=hit
      }
      sample(r,n);
    }
    return changed||tab==='room'&&!dragging&&!dlg.open
  }
  function next(events){
    for(const r of state.rooms||[]){
      if(!r?.active)continue;
      const e=r.plan;
      if(e)events.push([state.min<e.at-25?e.at-25:e.at,eventTitle(e)]);
      if(r.problem){
        events.push([r.problem.end,'Конец жары']);
        if(r.problem.manual&&r.problem.end===state.min+12)events.push([state.min+1,'Проверка температуры'])
      }
      for(const h of hosts(r))if(h.hot)events.push([state.min+6-h.hot,'Нагрев · '+name(h)]);
    }
    if(tab==='room'&&panel==='monitor')events.push([state.min+5,'Мониторинг · 5 мин'])
  }
  function newDay(){
    state.prevented=state.equipment=0;
    for(let n=0;n<countSites();n++)room(n).active=true;
    for(const r of state.rooms||[])if(r){r.plan=null;for(const x of r.items){x.alert='';x.cooldown=0}startDay(r)}
  }
  function warn(){
    return (state.rooms||[]).some(r=>r?.active&&(r.items.some(x=>x.off||x.hot||x.alert)||r.plan&&r.plan.at-state.min<=25))
  }
  let fx=null;
  let panel='racks',chosen=1,placing=null,dragging=false,current=null;
  const command=(a,t,c='dcBtn',hint='')=>btn('dc:'+a,t,c,hint);
  const close=()=>btn('close','Отмена','action');
  const dialog=(title,body)=>modal(title,'<div class="dcForm">'+body+'<p class="dcError" role="alert"></p></div>');
  const reject=text=>{if(dlg.open&&$('.dcError'))$('.dcError').textContent=localText(text);else tell(text)};
  const value=id=>Number($('#dc'+id).value);
  const fields=(labels,values)=>'<div class="dcFields">'+labels.map((k,i)=>'<label>'+k+'<input type="number" id="dc'+i+'" min="1" value="'+values[i]+'"></label>').join('')+'</div>';
  function selectRoom(){
    const r=room();
    if(current!==r){chosen=r.items[0]?.id;placing=null;current=r}
    if(!r.active)activate();
    return r
  }
  function purchase(cost){
    if(available()<cost){reject('Не хватает '+money(cost-available())+' с учётом зарплат. Пополни бюджет в «Карьере».');return false}
    state.career.fund-=cost;state.equipment=(state.equipment||0)+cost;return true
  }
  function showSelection(){
    if(innerWidth<=1090)document.querySelector('.dcInspect')?.scrollIntoView({block:'nearest'})
  }
  function finish(r,msg){
    if(dlg.open)dlg.close();
    placing=null;
    if(msg)alarm(r,site(),msg)
    sample(r,site());update();
    if(fx?.room===r&&fx.source){animateMove(fx.source,fx.dest);fx.source=null}
  }
  function shop(r,s,u){
    const fixed=Number.isInteger(s);
    dialog(fixed?'Установка · '+unit(s)+' / U'+two(u):'Оборудование',
      '<p>Доступно отделу <b>'+money(available())+'</b>. Оборудование занимает место вверх от выбранного юнита.</p>'+
      Object.entries(types).map(([k,t])=>{
        if(t.watts&&moduleInstalled(site(),k))return '';
        const ok=fixed?fits(r,{kind:k},s,u):[0,1].some(a=>Array.from({length:12},(_,i)=>fits(r,{kind:k},a,i+1)).some(Boolean));
        return command('buy-'+k+(fixed?'-'+s+'-'+u:''),'<span>'+t.title+' · '+t.size+'U<small>'+t.info+(t.watts?' · '+t.watts+' Вт · постоянный модуль':'')+'</small></span><b>'+(!ok?'Нет места':money(t.price))+'</b>','action dcChoice'+(ok?'':' dim'))
      }).join('')+close())
  }
  function place(r,x,s,u){
    const t=types[x.kind];
    if(!fits(r,x,s,u))return reject('Нужно '+t.size+'U подряд вверх от выбранной позиции. Попробуй другой юнит.');
    if(!x.id){
      if(t.watts&&moduleInstalled(site(),x.kind))return reject('Модуль уже установлен');
      if(!purchase(t.price))return;
      x=equipment(x.kind,s,u,++r.seq);r.items.push(x)
    }
    x.r=s;x.u=u;chosen=x.id;
    if(x.kind==='gateway')defense.expand();
    fx={room:r,dest:x.id,until:performance.now()+1050};
    finish(r,name(x)+' установлен в '+unitNum(x));showSelection()
  }
  function vmForm(r,x,v){
    const max=v?sum([free(r,x),v.cap]):free(r,x);
    const cap=v?.cap||[4,8,200].map((n,i)=>Math.min(max[i],n));
    dialog((v?'Настроить ВМ':'Создать ВМ')+' · '+name(x),
      '<p>Доступно для ВМ<br><b>'+stats(max)+'</b></p><label>Имя машины<input id="dcName" maxlength="18" value="'+(v?.name||'VM-'+two(r.vmSeq+1))+'"></label>'+
      fields(['vCPU','RAM, ГБ','SSD, ГБ'],cap)+'<p>'+(v?.services.length?'Минимум для сервисов · '+stats(required(v.services)):'Можно перенести сервис после создания ВМ.')+'</p>'+
      command('savevm-'+x.id+'-'+(v?.id||0),v?'Сохранить':'Создать ВМ','action primary')+(v&&!v.services.length?command('removevm-'+v.id,'Удалить пустую ВМ','action'):'')+close())
  }
  function moveForm(r,v,id){
    const whole=!id,cost=whole?v.cap:needs(id);
    dialog(whole?'Миграция · '+v.name:'Перенос · '+serviceName(id),
      '<p>Нужно <b>'+stats(cost)+'</b>. Имя и адрес сервиса сохранятся. Ниже указаны свободные ресурсы.</p>'+
      (whole?hosts(r).filter(x=>x.id!==v.host):r.vms.filter(y=>y!==v)).map(y=>{
        const x=whole?y:item(r,y.host),space=whole?free(r,x):minus(y.cap,required(y.services));
        const why=x.off?'Выключен':!fit(cost,space)?'Мало ресурсов':'Выбрать';
        return command(whole?'migrate-'+v.id+'-'+x.id:'transfer-'+id+'-'+y.id,
          '<span>'+(whole?unitNum(x)+' · '+name(x):y.name+' · '+name(x))+'<small>'+stats(space)+'</small></span><b>'+why+'</b>','action dcChoice'+(why==='Выбрать'?'':' dim'))
      }).join('')+close())
  }
  function action(arg){
    const r=selectRoom(),[a,b,c,d]=arg.split('-'),i=+b,j=+c,x=item(r,i),v=vmBy(r,i);
    if(a==='loc'){
      const vm=locationOf(r,i);if(!vm)return;
      panel='racks';tab='room';chosen=vm.host;placing=null;update();window.scrollTo(0,0);showSelection();return
    }
    if(a==='racks'||a==='monitor'){panel=a;placing=null}
    if(a==='cancel')placing=null;
    if(a==='show'&&x){chosen=i;panel='racks';placing=null}
    if(a==='pick'&&x){chosen=i;placing=null}
    if(a==='move'&&x)placing=x;
    if(a==='shop')return shop(r);
    if(a==='buy'&&types[b]){
      if(types[b].watts&&moduleInstalled(site(),b))return reject('Модуль уже установлен');
      if(d)return place(r,{kind:b},j,+d);
      if(available()<types[b].price)return reject('Недостаточно денег в бюджете отдела.');
      if(![0,1].some(s=>Array.from({length:12},(_,i)=>fits(r,{kind:b},s,i+1)).some(Boolean)))return reject('Нет места. Сначала освободи нужное число юнитов.');
      panel='racks';placing={kind:b};dlg.close()
    }
    if(a==='slot')return placing?place(r,placing,i,j):shop(r,i,j);
    if(a==='upgrade'){
      if(!x||!isHost(x)||!costs[j]||j===2&&x.cores)return;
      const [size,price,label]=costs[j];
      if(!purchase(price))return;
      const key=['ram','ssd','cores'][j];x[key]=(x[key]||0)+size;
      fx={room:r,dest:x.id,until:performance.now()+1050};return finish(r,name(x)+' · '+label+' · −'+money(price))
    }
    if(a==='new')return vmForm(r,x);
    if(a==='edit')return vmForm(r,item(r,v.host),v);
    if(a==='savevm'){
      const vm=vmBy(r,j),label=$('#dcName').value.trim(),cap=[0,1,2].map(value);
      if(!/^[A-Za-zА-Яа-яЁё0-9_-]{1,18}$/u.test(label))return reject('Введи от 1 до 18 букв, цифр, тире или подчёркиваний.');
      if(r.vms.some(y=>y!==vm&&y.name.toLowerCase()===label.toLowerCase()))return reject('ВМ с таким именем уже есть.');
      if(cap.some(n=>!Number.isInteger(n)||n<1)||!fit(cap,sum([free(r,x),vm?.cap||[0,0,0]])))return reject('Укажи целые положительные значения в пределах свободных ресурсов.');
      if(vm&&!fit(required(vm.services),cap))return reject('Сервисам этой ВМ нужно больше ресурсов.');
      if(vm)Object.assign(vm,{name:label,cap});
      else r.vms.push({id:++r.vmSeq,name:label,cap,host:i,services:[]});
      return finish(r,label+' · '+name(x)+' · '+stats(cap))
    }
    if(a==='removevm'&&!v.services.length){r.vms=r.vms.filter(y=>y!==v);return finish(r,v.name+' удалена')}
    if(a==='vm')return moveForm(r,v);
    if(a==='service')return moveForm(r,locationOf(r,i),i);
    if(a==='transfer'||a==='migrate'){
      const whole=a==='migrate',from=whole?v:locationOf(r,i),to=vmBy(r,j),dest=item(r,whole?j:to.host);
      if(dest.off||item(r,from.host).off)return reject('Сначала запусти оба хоста.');
      if(whole?!fit(v.cap,free(r,dest)):!fit(needs(i),minus(to.cap,required(to.services))))return reject('Недостаточно ресурсов. Увеличь выделенные ресурсы или выбери другую цель.');
      fx={room:r,source:from.host,dest:dest.id,until:performance.now()+1550};
      if(whole)from.host=j;
      else{from.services=from.services.filter(k=>k!==i);to.services.push(i)}
      for(const k of whole?from.services:[i])recordHost('s'+k,'Перенос · '+location('s'+k));
      chosen=dest.id;
      return finish(r,(whole?from.name:serviceName(i))+' → '+(whole?'':to.name+' · ')+name(dest))
    }
    if((a==='remove'||a==='discard')&&types[x.kind].watts)return reject('Постоянный модуль можно переставить');
    if(a==='remove'&&!guests(r,x).length)return dialog('Списать '+name(x)+'?','<p>Оборудование исчезнет без возврата денег.</p>'+command('discard-'+i,'Списать','action')+close());
    if(a==='discard'&&!guests(r,x).length){r.items=r.items.filter(y=>y!==x);chosen=r.items[0]?.id;return finish(r,name(x)+' списан')}
    if(a==='stop')return dialog('Отключить '+name(x)+'?','<p>Станут недоступны · '+(names(nodesOn(r,x))||'нет сервисов')+'. Сотрудники пришлют заявки.</p>'+command('off-'+i,'Отключить хост','action')+close());
    if(a==='off'){trip(r,site(),x,'Отключён вручную');return finish(r)}
    if(a==='start'&&x.off){
      x.off=false;x.hot=0;recover(r,site());return finish(r,name(x)+' запущен')
    }
    if(a==='cool'){r.mobile=i;return finish(r,'Передвижной кондиционер до конца смены · '+unit(i))}
    if(a==='drill')return dialog('Учения в серверной','<p>Учения начнутся сразу. Сбои и заявки сохранятся. Учебные заявки не влияют на премию, доверие и процент закрытия.</p><p>ИБП должен покрывать всю нагрузку стойки. При нагреве от 80 °C у тебя 5 минут на охлаждение.</p>'+
      [0,1].map(s=>['power','heat'].map(t=>command('fire-'+s+'-'+t,eventTitle({type:t,r:s}),'action')).join('')).join('')+close());
    if(a==='fire'){
      if(c==='heat'&&r.plan?.type==='heat'&&r.plan.at<=state.min+12)return reject('Скоро начнётся плановое событие. Проведи учения после него.');
      if(r.problem&&c==='heat')return reject('Дождись окончания текущей жары.');
      const planned=r.plan;r.plan={type:c,r:i,manual:true};fire(r,site());r.plan=planned;
      return finish(r)
    }
    if(a==='limits')return dialog('Пороги оповещений','<p>'+firm().tag+' · уведомления попадут в журнал смены. Защитное отключение при 80 °C действует независимо от порогов.</p>'+
      fields(['CPU, %','RAM, %','SSD, %','Нагрев, °C'],r.limit)+command('apply','Сохранить пороги','action primary')+close());
    if(a==='apply'){
      const limits=[0,1,2,3].map(value);
      if(limits.some(n=>!Number.isInteger(n)||n<1||n>100))return reject('Допустимы целые числа от 1 до 100.');
      r.limit=limits;for(const h of hosts(r)){h.alert='';h.cooldown=0}
      return finish(r,'Пороги сохранены')
    }
    if(a==='guide')return dialog('Серверная за минуту','<p>Выбери сервер. Внутри — виртуальные машины (ВМ). У каждой свой запас ядер, памяти и диска. Нажми на сервис для переноса или на «Миграция», чтобы перенести всю ВМ.</p><p>Перетаскивай оборудование или выбери «Переставить», затем нижний свободный юнит. Перестановка и перенос в игре мгновенные.</p><p>Контроллер открывает две площадки в обороне компании. Шейпер замедляет цели в середине маршрута. Эти модули остаются в стойках.</p><p>Базовый бонус X32 составляет 10%. Замена CPU даёт 15%, первые два расширения RAM и SSD дают по 5% каждое. Максимальное сокращение времени составляет 40%. Результат округляется до минуты.</p><p>Серверная работает в фоне с первого посещения или со следующей смены после подключения компании. Следи за питанием и нагревом. За предотвращённый плановый простой отдел получит 350 ₽. При отказе запусти хост, чтобы закрыть связанные заявки.</p>'+btn('close','Всё понятно','action primary'));
    update();
    if(panel==='racks'&&['show','pick'].includes(a))showSelection();
    if(placing&&innerWidth<=1090)document.querySelector('.dcPair')?.scrollIntoView({block:'start'})
  }
  function trunk(s){
    const paths=['#60d7ff','#f2a854','#c593ff','#42eacc','#ff897a'];
    return '<svg class="dcTrunk" viewBox="0 0 34 380" preserveAspectRatio="none" aria-hidden="true">'+paths.map((color,i)=>{
      const x=8+i*4,end=80+i*62;
      const d='M1 '+(13+i*5)+' C'+x+' '+(13+i*5)+' '+x+' 62 '+x+' 74 V'+(end-18)+' Q'+x+' '+end+' 1 '+end;
      return '<path d="'+d+'" stroke="#0a1121" stroke-width="5"/><path d="'+d+'" stroke="'+color+'" stroke-width="2.7"/><path class="dcFlow" d="'+d+'" stroke="white" stroke-width="1" style="animation-delay:-'+(i+s)*.7+'s"/>'
    }).join('')+'<path d="M2 62H29 M2 128H29 M2 202H29 M2 266H29" stroke="#1b2b48" stroke-width="8"/><path d="M2 59H29 M2 125H29 M2 199H29 M2 263H29" stroke="#677696" stroke-width="2"/></svg>'
  }
  function animateMove(from,to){
    requestAnimationFrame(()=>{
      const plane=document.querySelector('.dcPair'),dev=id=>plane?.querySelector('[data-id="'+id+'"]')?.getBoundingClientRect();
      const a=dev(from),b=dev(to);
      if(!a||!b||freezeArt||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const box=plane.getBoundingClientRect(),x=a.left-box.left+a.width*.55,y=a.top-box.top+a.height/2,u=b.left-box.left+b.width*.55,v=b.top-box.top+b.height/2;
      const arc=Math.abs(u-x)<20?'C'+(x+112)+' '+(y-80)+' '+(u+112)+' '+(v+36):'Q'+((x+u)/2)+' '+Math.max(4,Math.min(y,v)-112);
      const path='M'+x+' '+y+' '+arc+' '+u+' '+v;
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('class','dcFlight');
      svg.innerHTML='<path d="'+path+'" stroke="#0b1837" stroke-width="6"/><path d="'+path+'" stroke="#63fff4" stroke-width="2.5" stroke-dasharray="6 4"/>'+[0,.21,.42].map(delay=>'<g opacity="0"><animate attributeName="opacity" values="0;1;1;0" dur=".86s" begin="'+delay+'s"/><rect x="-8" y="-6" width="16" height="12" rx="3" fill="#87fff0" stroke="#052e43" stroke-width="2"/><animateMotion dur=".86s" begin="'+delay+'s" path="'+path+'"/></g>').join('');
      plane.append(svg);setTimeout(()=>svg.remove(),1400)
    })
  }
  function cabinet(r,s,g){
    const rack=g.racks[s],items=r.items.filter(x=>x.r===s);
    const cover=rack.ups>=rack.watts;
    const slots=Array.from({length:12},(_,i)=>{
      const u=12-i,can=placing&&fits(r,placing,s,u);
      return '<div class="dcSlot" data-zone="'+s+'" data-u="'+u+'"><small>'+two(u)+'</small>'+
      command('slot-'+s+'-'+u,can?'＋ Установить':'＋','dcBay'+(can?' can':''),'Стойка '+unit(s)+' · U'+two(u))+'</div>'
    }).join('');
    const devices=items.map(x=>{
      const t=types[x.kind],y=g.rows.find(row=>row.id===x.id);
      const lights=x.off?'#ff8088':t.color;
      const face=t.watts?'<span class="dcPorts">'+('<i></i>'.repeat(6))+'</span>':y?'<span class="dcGrille"></span><span class="dcDisk">'+('<i></i>'.repeat(x.kind==='pro'?8:4))+'</span>':
        x.kind==='fan'?'<span class="dcFans">'+('<i></i>'.repeat(5))+'</span>':'<span class="dcGrille"></span><span class="dcCell"></span>';
      const label=t.watts?(x.kind==='gateway'?'+2':'−25%'):y?(x.off?'OFF':y.values[3]+'°C'):x.kind==='fan'?'−16°':'1.2 kW';
      return '<button draggable="true" data-id="'+x.id+'" data-do="dc:pick-'+x.id+'" class="dcDevice '+x.kind+
        (fx?.room===r&&fx.dest===x.id&&fx.until>performance.now()?' dcInstalled':'')+(x.id===chosen?' picked':'')+(x.off?' offline':'')+'" style="--light:'+lights+';top:calc('+ (13-x.u-t.size)+' * var(--u) + 2px);height:calc('+t.size+' * var(--u) - 4px)" title="'+t.title+' · '+unitNum(x)+'">'+
        '<span class="dcModel"><b>'+name(x)+'</b>'+(y?'<small>'+guests(r,x).length+' ВМ · '+y.watts+' Вт</small>':'')+'</span>'+face+'<strong>'+label+'</strong></button>'
    }).join('');
    return '<section class="dcCab">'+trunk(s)+'<div class="dcRoof"><b>'+ic('server')+'Стойка '+unit(s)+'</b><small>'+items.reduce((a,x)=>a+height(x),0)+' / 12 U</small></div>'+
      '<div class="dcFrame">'+slots+devices+'</div><div class="dcFoot"><div><b>⚡ '+rack.watts+' Вт</b><span class="'+(cover?'safe':'risk')+'">'+(rack.ups?'ИБП '+rack.ups+' Вт':'Без ИБП')+'</span></div>'+
      '<div><span>Охлаждение</span><b>'+(rack.fan||r.mobile===s?'−'+(rack.fan*16+(r.mobile===s?36:0))+' °C':'Пассивное')+'</b></div></div></section>'
  }
  function inspector(r,x,g){
    if(placing)return '<h2>'+types[placing.kind].title+'</h2><p>Выбери нижний юнит на стойке. Нужно '+height(placing)+'U. '+(!placing.id?'Стоимость · '+money(types[placing.kind].price):'')+'</p>'+command('cancel','Отмена','action');
    if(!x)return '<h2>Пустые стойки</h2>'+command('shop','Купить оборудование','action');
    let html='<div class="dcLine"><h2>'+name(x)+'</h2><small>'+unitNum(x)+' · '+height(x)+'U</small>'+command('move-'+x.id,'Переставить')+'</div>';
    if(types[x.kind].watts)return html+ '<div class="dcModule"><span>'+ic('server',24)+companies[site()].tag+' · '+types[x.kind].watts+' Вт</span><h3>'+types[x.kind].title+'</h3><p>'+types[x.kind].info+'</p><small>Постоянный модуль можно переставить</small></div>'+btn('td:sector',ic('network',18)+'К обороне','action primary');
    if(!isHost(x))return html+'<p>'+types[x.kind].info+'</p>'+command('remove-'+x.id,'Списать','dcBtn');
    const y=g.rows.find(k=>k.id===x.id),vms=guests(r,x);
    html+='<div class="dcSub">'+types[x.kind].title+' · '+y.watts+' Вт · '+(x.off?x.off:'CPU '+y.values[0]+'% · '+y.values[3]+' °C')+'</div>';
    if(x.off)html+=command('start-'+x.id,'Запустить хост','action primary');
    html+='<div class="dcBars">'+used(r,x).map((n,i)=>'<div>'+['vCPU','RAM, ГБ','SSD, ГБ'][i]+'<b>'+n+' / '+capacity(x)[i]+'</b><div><i style="width:'+100*n/capacity(x)[i]+'%"></i></div></div>').join('')+'</div>'+
      '<div class="dcRate"><b>Время операций'+(efficiency(x)?' −'+efficiency(x)+'%':'')+'</b><small>20 мин → '+Math.round((100-efficiency(x))/5)+' мин</small></div>'+
      '<div class="dcUpgrades">'+costs.map((t,i)=>{
        const installed=i===2&&x.cores;
        const extra=Math.min(40-efficiency(x),i===2?15:x[i?'ssd':'ram']>=t[0]*2?0:5);
        return installed?'<span>CPU · +8 ядер ✓</span>':command('upgrade-'+x.id+'-'+i,'<b>'+t[2]+'</b><small>'+money(t[1])+(extra?' · −'+extra+'%':'')+'</small>')
      }).join('')+'</div><small class="dcSpeedNote">Бонус действует на новые операции с сервисами хоста и перезапуск служб. Время округляется до минуты. Подключение к филиалу занимает столько же.</small>'+
      '<div class="dcLine"><b>Виртуальные машины</b>'+(x.off?'':command('new-'+x.id,'＋ Создать ВМ','dcBtn primary'))+'</div>';
    html+=vms.map(v=>'<div class="dcVm"><div class="dcLine"><b>'+v.name+'</b>'+(x.off?'':command('edit-'+v.id,ic('settings',15),'plain','Настроить '+v.name)+command('vm-'+v.id,'Миграция →','plain'))+'</div><small>'+stats(v.cap)+'</small><div class="dcServices">'+
      (v.services.map(k=>x.off?serviceName(k):command('service-'+k,serviceName(k)+' ⇄','dcBtn','Перенести '+serviceName(k))).join(' ')||'Нет сервисов')+'</div></div>').join('');
    return html+'<div class="dcSub">'+(x.off?'После запуска хоста можно переносить сервисы.':'Нажми на сервис для переноса в другую ВМ.')+'</div><div class="dcTools">'+
      (x.off?'':command('stop-'+x.id,'Отключить хост','plain'))+(!vms.length?command('remove-'+x.id,'Списать','plain'):'')+command('monitor',ic('diag',16)+'Графики','plain')+'</div>'
  }
  const suffix=i=>i===3?' °C':'%';
  function graph(r,x,y){
    const points=r.samples.filter(p=>p.data[x.id]),t=state.min;
    const X=time=>44+620*(time-Math.max(0,t-60))/60,Y=value=>228-2*value;
    const series=keys.map((k,i)=>{
      const line=points.map(p=>X(p.at).toFixed(1)+','+Y(p.data[x.id][i])).join(' ');
      return '<polyline fill="none" stroke="'+colors[i]+'" stroke-linejoin="round" stroke-width="3" points="'+line+'"/><circle cx="'+X(t)+'" cy="'+Y(y.values[i])+'" r="4" fill="'+colors[i]+'"/>'
    }).join('');
    return '<div class="dcScope"><div class="dcLine"><h2>'+name(x)+' · '+unitNum(x)+'</h2><small>'+(x.off?'Отключён':y.watts+' Вт')+' · '+clock(t)+'</small></div>'+
      '<div class="dcLegend">'+keys.map((k,i)=>'<span style="color:'+colors[i]+'">'+k+'<b>'+y.values[i]+suffix(i)+'</b></span>').join('')+'</div>'+
      '<svg viewBox="0 0 680 264" role="img" aria-label="График показателей за час">'+
      [0,25,50,75,100].map(v=>'<path d="M44 '+Y(v)+'H664"/><text x="5" y="'+(Y(v)+4)+'">'+v+'</text>').join('')+
      [0,15,30,45,60].map(min=>{const time=Math.max(0,t-60)+min;return '<path d="M'+X(time)+' 28V228"/><text text-anchor="middle" x="'+(X(time)-5)+'" y="252">'+clock(time)+'</text>'}).join('')+
      series+'</svg><div class="dcLine"><small>Шаг 1 мин · CPU, RAM, SSD в % · Нагрев в °C</small>'+btn('skip','К событию · N','dcBtn')+'</div></div>'
  }
  function monitor(r,g){
    let x=item(r,chosen);if(!x||!isHost(x))x=hosts(r)[0];
    if(!x)return command('racks','Установи сервер в стойку');
    chosen=x.id;
    const table=g.rows.map(y=>{
      const h=item(r,y.id);
      return command('pick-'+h.id,'<b>'+name(h)+'</b>'+y.values.map((n,i)=>'<span class="'+(n>=r.limit[i]?'dcHigh':'')+'">'+(h.off?'—':n+suffix(i))+'</span>').join('')+'<b>'+(h.off?'OFF':y.watts+' Вт')+'</b>','dcRow'+(h===x?' active':''))
    }).join('');
    return '<div class="dcGrid"><div>'+graph(r,x,g.rows.find(y=>y.id===x.id))+'<section class="frame dcTable"><div class="dcRow"><b>Хост</b><span>CPU</span><span>RAM</span><span>SSD</span><span>Нагрев</span><span>Питание</span></div>'+table+'</section></div>'+
      '<section class="frame dcInspect"><div class="dcLine"><h2>Пороги</h2>'+command('limits',ic('settings',16)+'Изменить')+'</div><div class="dcLimits">'+
      keys.map((k,i)=>'<div>'+k+'<b>'+r.limit[i]+suffix(i)+'</b></div>').join('')+'</div>'+
      '<div class="dcLine"><b>События смены</b><small>'+r.alarms.length+'</small></div>'+
      (r.alarms.slice(0,7).map(e=>'<div class="dcAlert '+(e.bad?'bad':'')+'"><b>'+e.at+'</b><span>'+e.text+'</span></div>').join('')||'<p class="dcSub">Событий пока нет. Данные собираются каждую игровую минуту.</p>')+
      command('racks','Открыть стойки','action')+'</section></div>'
  }
  function view(){
    const r=selectRoom(),g=metrics(r,site()),x=item(r,chosen);
    const e=r.plan,hot=hosts(r).filter(h=>h.hot).sort((a,b)=>b.hot-a.hot)[0],s=hot?.r??r.problem?.r;
    const warnings=hosts(r).filter(h=>h.off);
    return '<div class="dcPage"><div class="dcLine dcTop"><div class="dcTabs">'+
      command('racks',ic('server')+'Стойки','dcBtn'+(panel==='racks'?' primary':''))+command('monitor',ic('diag')+'Мониторинг','dcBtn'+(panel==='monitor'?' primary':''))+'</div>'+
      '<span class="dcStress">Стресс <b>'+Math.round(state.stress)+'%</b></span><span>Бюджет отдела <b>'+money(available())+'</b></span>'+command('guide',ic('help',17),'plain','Как играть')+command('drill','Учения')+command('shop','＋ Оборудование','dcBtn primary')+'</div>'+
      (placing?'<div class="dcNotice">Выбери нижний юнит · '+types[placing.kind].title+' · '+height(placing)+'U'+command('cancel','Отмена')+'</div>':'')+
      (warnings.length?'<div class="dcNotice bad">Отключены '+warnings.map(h=>command('show-'+h.id,name(h))).join('')+'</div>':'')+
      (s!=null?'<div class="dcNotice bad">Нагрев · стойка '+unit(s)+(hot?' · до отключения '+(6-hot.hot)+' мин':'')+(r.mobile===s?' · работает кондиционер':command('cool-'+s,'Подкатить кондиционер'))+'</div>':'')+
      (e?'<div class="dcNotice'+(e.at-state.min<=25?' bad':'')+'">'+ic('clock',16)+'<b>'+clock(e.at)+'</b> '+eventTitle(e)+'<span>'+(e.type==='heat'?'Проверь охлаждение':'Проверь резерв ИБП')+' · за профилактику +350 ₽</span></div>':'')+
      (panel==='racks'?'<div class="dcGrid"><div><div class="dcPair">'+cabinet(r,0,g)+cabinet(r,1,g)+'</div><div class="dcSub">Перетащи устройство или нажми «Переставить». Для покупки выбери свободный юнит.</div></div><section class="frame dcInspect">'+inspector(r,x,g)+'</section></div>':monitor(r,g))+'</div>'
  }
  document.addEventListener('dragstart',e=>{
    const el=e.target.closest('.dcDevice');if(!el)return;
    dragging=item(room(),+el.dataset.id);e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',el.dataset.id)
  });
  const clean=()=>document.querySelectorAll('.dcSlot.over,.dcSlot.invalid').forEach(el=>el.classList.remove('over','invalid'));
  document.addEventListener('dragover',e=>{
    if(!dragging)return;
    e.preventDefault();clean();const el=e.target.closest('.dcSlot');
    if(el)el.classList.add(fits(room(),dragging,+el.dataset.zone,+el.dataset.u)?'over':'invalid')
  });
  document.addEventListener('drop',e=>{
    if(!dragging)return;
    e.preventDefault();clean();
    const el=e.target.closest('.dcSlot'),x=dragging;dragging=false;
    if(el)place(room(),x,+el.dataset.zone,+el.dataset.u)
  });
  document.addEventListener('dragend',()=>{dragging=false;clean()});
  return {timeFor,extraPads,slow,minute,next,newDay,blocked,unavailable,location,link,warn,view,action,drag:()=>!!dragging}
})();
