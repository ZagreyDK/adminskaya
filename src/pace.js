const loadLevel=()=>Math.min(25,Math.max(1,state.career.level));
const intensity=()=>(loadLevel()-1)/24;
const urgentStress=()=>intensity()*(5-2*intensity());
function ticketInterval(base){
  return Math.round(base*(1-.67*intensity()))
}
function deadline(q){
  if(q.limit!=null)return q.limit;
  const priority=cases[q.id].prio,complex=!!labs[q.id];
  const normal=[175,125,90][priority],hard=[82,52,30][priority];
  return Math.round(normal+(hard-normal)*intensity())+(complex?15:0)
}
function workMinute(){
  let changed=false;
  for(const q of state.queue){
    if(!q.overdue&&q.age>=deadline(q)){
      q.overdue=true;
      if(q.training){changed=true;continue}
      if(state.contracts?.[tenant(q)])state.contracts[tenant(q)].late++;
      state.late=(state.late||0)+1;
      changeStress(1+3*intensity());
      log('Нарушен срок · №'+q.n,ticketTitle(q),'bad');
      changed=true
    }
  }
  return changed
}
function workRelief(count,delegated){
  const n=intensity();
  return Math.max(.5,8-6.5*n)*(delegated?1-.6*n:1)*(1+(count-1)*(1-.7*n))
}
function trustScore(){
  const c=state.career;
  const old=c.trust??70;
  const office=state.contracts?.[0],late=countSites()>1?office.late:state.late||0,leaks=countSites()>1?office.leaks:state.defense?.leaks||0;
  const solved=countSites()>1?office.solved:state.solved;
  const reward=(solved>=5?4:solved>=2?2:0)+(state.defense?.wins===5?3:0);
  const penalty=Math.min(14,late*2+Math.min(5,state.miss-(state.practiceErrors||0))+Math.min(5,leaks));
  c.trust=Math.max(0,Math.min(100,old+reward-penalty));
  return {old,value:c.trust,late:state.late||0,penalty,reward}
}
function workGrant(){
  const score=state.career.trust??70;
  return score>=85?1500:score<40?750:1000
}
function trustUI(){
  const score=state.career.trust??70;
  return '<section class="frame opsSummary"><div><small>Нагрузка</small><b>'+loadLevel()+' / 25</b></div><div><small>Интервал заявок</small><b>'+groupInterval(39)+'–'+groupInterval(53)+' мин</b></div><div><small>Просрочено сегодня</small><b>'+(state.late||0)+'</b></div><div><small>Доверие руководства</small><b>'+score+'%</b></div>'+btn('workinfo','Как считается','improve')+'</section>'
}
function workInfo(){
  modal('Нагрузка и доверие','<p>Нагрузка растёт с уровнем администратора до 25-го. Новые заявки приходят чаще, растёт доля сложных ремонтов и усиливаются волны. Срок и сложность уже начавшейся задачи не меняются.</p><p>На текущем уровне новые заявки приходят примерно раз в '+groupInterval(39)+'–'+groupInterval(53)+' мин. Очередь и атаки повышают стресс. При нескольких компаниях заявки в работе у помощников дают небольшую нагрузку на координацию. Доверие офиса учитывает его заявки, общий итог обороны и ошибки смены. Новая срочная заявка из обычной очереди добавляет ещё '+(urgentStress()/countSites()).toFixed(1)+' ед. Закрытие одной задачи снимает '+workRelief(1,false).toFixed(1)+' ед., у помощника — '+workRelief(1,true).toFixed(1)+' ед.</p><h3>Итоги смены</h3><p>От двух закрытых заявок дают +2 к доверию, от пяти +4. За пять волн без прорыва ещё +3. Просрочка стоит 2 пункта, ошибки и прорывы — по одному, до пяти за каждый вид. Общий штраф ограничен 14 пунктами.</p><p>Финансирование утром · ниже 40% — 750 ₽, от 40% — 1 000 ₽, от 85% — 1 500 ₽. На личную зарплату это не влияет.</p>'+btn('close','Понятно','action primary'))
}
function deadlineText(q){
  const left=deadline(q)-q.age;
  return '<span class="timeLeft '+(left<=10?'urgent':'')+'">'+(left<=0?'Просрочено на '+(-left):'До срока '+left)+' мин</span>'
}
