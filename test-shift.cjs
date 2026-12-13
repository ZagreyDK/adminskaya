const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
async function test(channel){
 const b=await chromium.launch({channel,headless:true,args:['--disable-gpu']});
 try{
  const p=await b.newPage({offline:true,viewport:{width:1280,height:840}}),errors=[];
  p.setDefaultTimeout(4000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await p.goto(pathToFileURL(resolve(__dirname,'Adminskaya.html')).href);
  const ev=s=>p.evaluate(s),click=d=>p.locator('[data-do="'+d+'"]').first().click(),td=a=>click('td:'+a);
  const check=async s=>assert(await ev(s),s);
  await ev("state=init();state.day=2;state.min=38;defense.init();state.min=0;state.next=540;addTicket('offlines6',2);state.min=38;addTicket('mail',3);state.min=40;locate('s6');update()");
  await check("stopped('s6')&&!hostLog('s6').includes('552')&&!serviceReport('s6').includes('552')&&hostLog('p3').includes('соединение отклонено')");
  await click('legacy:mail');await check('!state.job&&!dlg.open');
  await click('unit:s6');await check("state.job?.action==='start'&&!!$('#unitTime')");
  await click('waitUnit');await check("!stopped('s6')&&has('mail')&&hostLog('s6').includes(clock(state.min)+'  SMTP · 552')&&state.solved===1");
  await click('close');
  await click('legacy:mail');await click('apply:mail-3');await click('skip');await check('!state.queue.length&&state.solved===2');
  await click('close');await click('unit:s6');await check("state.job?.action==='restart'");
  await click('skip');await click('close');
  for(const key of ['s2','s3','s4','s7','s9']){
    await ev("state=init();state.next=540;addTicket('offline"+key+"',1);locate('"+key+"');update()");
    await click('unit:'+key);await click('skip');await check("!stopped('"+key+"')&&state.solved===1");await click('close')
  }
  await ev("cli=newCli();executeLine('ssh root@MAIL');");
  await check("cli.remote==='s6'&&promptText()==='root@mail:~#'&&executeLine('whoami')==='root'&&executeLine('pwd')==='/root'");
  await check("new Set([...people.map(x=>x.name),...staffList.map(x=>x[0])]).size===32");
  await ev("state=init();state.next=550;state.career.level=1;defense.init();tab='security';update()");
  await td('pad-3');await td('priority');await td('start');await click('speed:0');
  await td('over');await click('skip');await td('drop');await ev("defense.action('drop')");
  await check("state.defense.chips===1&&state.defense.slots[3].heavy&&state.defense.wave.over===4");
  await ev('advance(60);update()');
  await check('state.defense.systems[0].xp===1&&!defense.active()');
  await td('lab');await td('labup-0');await click('close');
  await check('state.defense.systems[0].rank===1');
  await td('sell');await td('confirm');await p.reload();
  await check("!state.defense.slots[3]&&state.defense.systems[0].rank===1");
  await ev("state=init();state.day=3;state.career.level=25;state.next=550;defense.init();advance(35);delete state.defense.systems;delete state.career.trust;addTicket('mail',20);delete open().limit;open().age=30;localStorage.removeItem(key);localStorage.setItem('adminskaya-v08',JSON.stringify(state))");
  await p.reload();await check("state.day===3&&state.defense.wave.clock===20&&state.defense.systems.length===6&&open().limit===112&&open().who===20");
  await ev(`(()=>{
    const ok=(x,msg)=>{if(!x)throw Error(msg)};
    function testLevel(level){
      state=init();state.career.level=level;state.next=550;defense.init();
      addTicket('offlines6',2);advance(30);
      const w=state.defense.wave;
      return [ticketInterval(39),ticketInterval(53),deadline(open()),state.stress,w.units.length,w.units[0].hp]
    }
    const a=testLevel(1),b=testLevel(13),c=testLevel(25);
    for(let i=0;i<6;i++)ok(i<3?a[i]>b[i]&&b[i]>c[i]:a[i]<b[i]&&b[i]<c[i],'difficulty '+i);
    ok(JSON.stringify(c)===JSON.stringify(testLevel(40)),'cap');
    ok(state.late===1&&open().overdue,'overdue');advance(1);ok(state.late===1,'late once');
    state.career.trust=86;state.solved=5;const receipt=payroll();payroll();
    ok(receipt.trust.value===88&&state.career.trust===88&&workGrant()===1500,'trust');
    state.career.trust=39;ok(workGrant()===750,'low trust')
  })()`);
  for(const width of [320,390,768,1280]){
    await p.setViewportSize({width,height:800});
    await ev("state=init();defense.init();tab='security';update()");
    await td('lab');await check("dlg.scrollWidth<=dlg.clientWidth+1");await click('close');
    for(const tab of ['users','network','career']){
      await click('tab:'+tab);
      if(tab==='network')await click('node:d2');
      await check("document.documentElement.scrollWidth<=innerWidth")
    }
  }
  assert.deepEqual(errors,[]);console.log(channel,'services, mail, root, lab, load, saves, viewport PASS')
 }finally{await b.close()}
}
(async()=>{for(const channel of ['chrome','msedge'])await test(channel)})().catch(err=>{console.error(err);process.exitCode=1});
