const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
async function test(channel){
 const b=await chromium.launch({channel,headless:true,args:['--disable-gpu']});
 try{
  const p=await b.newPage({offline:true,viewport:{width:1366,height:945}}),errors=[];
  p.setDefaultTimeout(4800);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await p.goto(pathToFileURL(resolve(__dirname,'Adminskaya.html')).href);
  const ev=s=>p.evaluate(s),click=d=>p.locator('[data-do="'+d+'"]').first().click(),td=a=>click('td:'+a);
  const check=async s=>assert(await ev(s),s);
  await ev(`state=init();state.day=5;state.career.level=6;state.career.fund=10000;state.career.cash=20000;state.career.xp=130;
    state.scripted=false;state.next=550;defense.init();addTicket('offlines6',2);
    delete state.contracts;delete state.letters;
    localStorage.removeItem(key);localStorage.setItem('adminskaya-v09',JSON.stringify(state))`);
  await p.reload();
  await check("countSites()===1&&people.length===30&&!state.letters[1]&&state.career.cash===20000&&has('offlines6')");
  await ev("grantXP([{id:'mouse'}]);update()");
  await check("state.letters[1]==='new'&&state.career.level===7");
  await click('tab:group');await click('letter:1');await click('plan:1');await p.locator('dialog [data-do="letter:1"]').click();await click('defer:1');
  await p.reload();await check("state.letters[1]==='later'&&countSites()===1");
  await click('tab:group');await click('letter:1');await click('sign:1');
  await check("countSites()===2&&people.length===75&&state.defense.slots.length===20&&!state.letters[2]");
  await ev("state.career.level=14;checkMail();update()");
  await click('letter:2');await click('sign:2');
  await check("people.length===150&&new Set(people.map(x=>x.name)).size===150&&state.defense.slots.length===30&&state.career.fund===16000&&Object.keys(cases).length===55");
  await check("Object.keys(cases).every(id=>messages[id]?.ar&&messages[id]?.en&&messages[id]?.emoji)&&people.filter(x=>x.lang).length===8");
  await click('desk:1');await check("site()===1&&document.querySelectorAll('.ticket').length===3&&!!document.querySelector('[lang=en]')&&!!document.querySelector('.rebus')");
  await click('pickSite:2');await check("site()===2&&!!document.querySelector('.intl [lang=ar][dir=rtl]')");
  await click('tab:tickets');await check("state.filterSite===-1&&document.querySelectorAll('.ticket').length===7");
  await click('sel:5');await click('tab:network');await check("site()===2&&specialKeys().length===6&&nodeId('MES.plant.test')==='s12'&&nodeId('WMS')==null&&nodeId('MAIL.cargo.test')==null");
  // Isolate this single-service assertion from random duplicate reports.
  await ev('state.next=550');
  await click('node:s12');await click('unit:s12');await click('waitUnit');await check("!stopped('s12')&&state.contracts[2].solved===1");
  await click('close');
  await ev("addTicket('offlines6',84);addTicket('offlines6',48);update()");
  await click('node:s6');await click('unit:s6');
  await ev(`(()=>{
    const random=Math.random;
    try{Math.random=()=>0;if(!moreReports())throw Error('missing duplicate')}finally{Math.random=random}
  })()`);
  await check("localQueue().filter(q=>q.id==='offlines6').length===2");
  await click('pickSite:1');
  await ev("while(state.job)jump()");await click('close');
  await check("state.contracts[2].solved===3&&!atSite(2,()=>stopped('s6'))&&atSite(1,()=>stopped('s6'))&&atSite(0,()=>stopped('s6'))&&!atSite(1,()=>hostLog('s6')).includes('active (running)')");
  await click('pickSite:1');await click('node:s10');await click('shellnode');await p.keyboard.press('Enter');
  await check("cli.remote==='s10'&&executeLine('hostname -f')==='WMS.cargo.test'");
  await ev("executeLine('systemctl start wms');executeLine('wait')");
  await check("!stopped('s10')&&state.contracts[1].solved===1");
  await click('tab:security');await check("document.querySelectorAll('.tdPad').length===30");
  await td('pad-13');await td('move');await td('pad-22');await check("!state.defense.slots[13]&&state.defense.slots[22].kind===0");
  await td('zoom-2');await check("document.querySelectorAll('.tdPad').length===10");await td('zoom-9');
  await ev("state.min=429;state.next=550;state.defense.wave=null;state.defense.dayWave=4;state.defense.count=4;state.defense.slots.fill(null);state.min++;defense.minute();update()");
  await check("state.defense.wave.units.filter(e=>e.kind===4).length===3");
  await ev("state.defense.wave.units=state.defense.wave.units.filter(e=>e.zone===1&&e.kind===4);Object.assign(state.defense.wave.units[0],{delay:0,pos:2000});defense.minute();update()");
  await check("state.defense.health[1]===60&&state.defense.hp===100&&state.defense.health[2]===100&&atSite(1,()=>has('offlines10'))");
  await ev("state.min=540;summary()");
  await check("state.career.slip.weekend===basePay()*2&&state.career.slip.contracts.length===2");
  const cash=await ev('state.career.cash'),fund=await ev('state.career.fund');
  await p.reload();assert.equal(await ev('state.career.cash'),cash);assert.equal(await ev('state.career.fund'),fund);
  await click('nextCareer');await click('hire:3');await click('hire:2');await click('hire:0');
  await click('territory:0,1');await click('ladder:0');await click('close');await p.reload();
  await check("state.prep&&state.day===5&&state.min===540&&state.career.staff.length===3&&staffAt(0)[0].includes('Ася')&&!dlg.open");
  await click('beginShift');await check("!state.prep&&state.day===6&&state.min===0&&calendar().date==='08.01.2029'&&calendar(24).months===1&&calendar(24).days===0");
  await ev("state.queue=[];state.next=550;addTicket('offlines6',2);addTicket('offlines6',31);state.career.staff.slice(1).forEach(w=>w.on=false);advance(1);update()");
  await check("tenant(ticketByNo(state.career.staff[0].job.n))===1&&staffBill()===650");
  await ev("advance(21);update()");
  await check("atSite(0,()=>stopped('s6'))&&!atSite(1,()=>stopped('s6'))&&state.contracts[1].solved===1");
  await ev("state.min=540;summary()");await check('state.career.slip.weekend===0');await click('next');
  await check("state.day===7&&state.min===0&&state.filterSite===-1&&tab==='tickets'");
  for(const width of [320,390,768,1280]){
    await p.setViewportSize({width,height:800});
    for(const t of ['tickets','group','network','security','career']){
      await click('tab:'+t);
      if(t==='network'){await click('pickSite:2');await click('node:d2')}
      if(t==='career')await click('pane:staff');
      const scroll=await ev("document.documentElement.scrollWidth");
      assert(scroll<=width,width+' overflow '+t+' '+scroll)
    }
  }
  await ev(`(()=>{
    const ok=(x,msg)=>{if(!x)throw Error(msg)};
    const old=state.career.fund;
    sign(2);ok(state.career.fund===old,'double sign');
    for(let n=1;n<3;n++){
      switchSite(n);state.next=550;state.queue=[];state.career.staff=[];state.job=null;
      for(const sys of specialKeys()){
        const host='s'+sys;
        ok(addTicket('offline'+host,firm().start+2),'add '+host);
        ok(stopped(host)&&nodeId(stationName(host))===host,'host '+host);
        cli=newCli();executeLine('ssh root@'+addr(host));
        executeLine('systemctl start '+units[host][0]);ok(state.job?.site===n,'service '+host);
        finishJob();if(dlg.open)dlg.close();ok(!stopped(host),'resolve '+host)
      }
    }
    for(const n of [0,1,2])atSite(n,()=>{addTicket('restorefile',firm().start+2);addTicket('dns',firm().start)});
    switchSite(1);runOp('recoverfile','s7');finishJob();if(dlg.open)dlg.close();
    ok(!has('restorefile')&&state.queue.filter(q=>q.id==='restorefile').length===2,'restore isolation');
    ok(calendar(262).date==='01.01.2030','year boundary');
    state.contracts[2].trust=19;ok(priceFor(2)===0,'suspended');
    state.contracts[2].trust=95;state.contracts[2].from=270;ok(priceFor(2)===2000,'partial premium')
  })()`);
  assert.deepEqual(errors,[]);console.log(channel,'group, email, calendar, inbox, staffing, network isolation, defense and mobile PASS')
 }finally{await b.close()}
}
(async()=>{for(const channel of ['chrome','msedge'])await test(channel)})().catch(err=>{console.error(err.message);process.exitCode=1});
