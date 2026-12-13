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
  const ev=s=>p.evaluate(s),click=d=>p.locator('[data-do="'+d+'"]').first().click(),op=a=>click('ops:'+a);
  const check=async s=>assert(await ev(s),s);
  await click('tab:network');await check("track===5&&playing&&songs[5].style.includes('Лоу-фай')&&stressTrack(44)===5&&stressTrack(75)===3&&stressTrack(95)===4");
  await ev("state=init();state.day=4;state.career.level=14;state.career.cash=20000;state.next=550;state.scripted=false;initGroup();defense.init();sign(1);sign(2);if(dlg.open)dlg.close();state.queue=[];state.next=550;switchSite(0);state.career.fund=10000;careerAction('hire',2);careerAction('hire',1);careerAction('hire',3);localStorage.removeItem(key);localStorage.setItem('adminskaya-v12',JSON.stringify(state))");
  await p.reload();await click('tab:network');await op('map');
  await check("countSites()===3&&state.fabric[0].links.length===5&&available()===10000&&state.career.staff.length===3");
  await op('isolate');await check("document.querySelectorAll('.opPath .lost').length===3&&!state.queue.length&&!disconnected('s2')");
  await op('clear');await op('line-24');await p.locator('.opTag').nth(1).uncheck();await op('apply');
  await check("disconnected('s2')&&!disconnected('s3')&&open().id==='uplink'&&reserved(open())&&atSite(1,()=>!disconnected('s2'))");
  await click('tab:tickets');await op('map');await op('undo');await check("!state.queue.length&&!disconnected('s2')");
  for(const i of [1,3,5]){await op('node-'+i);await op('buy-'+i)}
  await check('available()===7100&&state.opsSpent===2900');
  for(const [a,b] of [[1,3],[3,5],[5,7],[5,6],[5,8]]){
    await op('node-'+a);await op('connect');await op('node-'+b);await op('apply');
  }
  await op('node-4');await op('isolate');
  await check("!document.querySelector('.opPath .lost')&&document.querySelector('.opPaths').textContent.includes('CORE-B')");
  await p.reload();await click('tab:network');await op('map');await check("state.fabric[0].links.length===10&&available()===7100");
  await click('pickSite:1');await check('state.fabric[1].links.length===5');await click('pickSite:0');
  await op('case');await op('train');await op('scenario-0');await ev("open().root=2;update()");
  await check("open().training&&reserved(open())&&!document.querySelector('.opTests').textContent.includes('блокировки')");
  for(const i of [0,1,2]){await op('ask-'+i);await op('give-'+i+'-'+[0,2,1][i])}
  await op('ask-3');await op('give-3-me');
  await check("state.job.test===3&&open().probes.length===3&&staffBill()===1700");
  await p.reload();await click('tab:network');await op('case');
  for(let i=0;i<8&&await ev('!!state.job||!!open().probes.length');i++)await click('skip');
  await check("open().reports.length===4&&open().reports.some(e=>e.line.includes('блокировки'))&&state.career.staff.every(w=>w.todayXP===5)");
  await op('fix-1');await op('run-1');for(let i=0;i<8&&await ev('!!state.job');i++)await click('skip');
  await check("open().attempts===1&&state.miss===1");
  await op('fix-2');await op('run-2');await ev('advance(state.job.left);finishJob()');
  await check("!state.queue.length&&!state.opsReward&&state.fabric[0].history.length===2");
  await ev(`(()=>{
    const ok=(v,s)=>{if(!v)throw Error(s)};
    for(let i=0;i<3;i++)for(let root=0;root<4;root++){
      state=init();state.next=550;state.scripted=false;state.career.fund=9000;state.career.level=7;initGroup();defense.init();state.defense.dayWave=5;tab='network';noc.action('case');
      const rng=Math.random;Math.random=()=>.01;advance(state.l3Windows[0]);Math.random=rng;const q=open();
      ok(q.id==='crisis'&&!q.training,'scheduled');
      q.flow=i;q.root=root;q.line=i===2?2:46;
      const k='s'+[2,3,6][i];ok(dropping(k)===(root===0||root===3),'drops');
      ok(hostLog(k).includes(nodes[+k.slice(1)][0]),'log');
      for(const test of [0,1,2,3]){
        noc.action('ask-'+test);noc.action('give-'+test+'-me');advance(state.job.left);finishJob();
      }
      ok(q.reports.length===4,'observations');
      if(root===0){noc.action('map');noc.action('line-'+q.line);noc.action('replace')}
      else{noc.action('fix-'+root);noc.action('run-'+root);advance(state.job.left);finishJob()}
      ok(!ticketByNo(q.n)&&state.opsReward===600&&state.career.bonus===200&&state.career.daily===40,'solved '+i+' '+root);
      const bank=state.career.fund;payroll();payroll();ok(state.career.slip.opening===9000&&state.career.fund===bank,'settlement')
    }
  })()`);
  await ev("state=init();state.next=550;state.career.fund=5000;initGroup();defense.init();tab='network';noc.action('case');noc.action('train');noc.action('scenario-0');open().root=3;noc.action('map')");
  for(const key of [46,24,47]){
    await op('line-'+key);await p.selectOption('#opRate','10000');await op('apply');
  }
  await check('!state.queue.length&&state.opsSpent===900');
  await ev(`(()=>{
    const ok=(v,s)=>{if(!v)throw Error(s)};
    const reset=()=>{
      state=init();state.next=550;state.scripted=false;state.career.level=7;initGroup();defense.init();
      state.defense.dayWave=5;state.career.fund=0;tab='network';noc.action('map')
    };
    reset();const rng=Math.random;Math.random=()=>0;
    advance(state.l3Windows[0]);ok(open().root===0,'line');
    noc.action('line-'+open().line);noc.action('patch');advance(16);finishJob();
    ok(!state.queue.length&&state.opsReward===600,'manual repair');
    reset();
    const r=state.fabric[0];r.installed.push(1,3,5);
    for(const [a,b] of [[1,3],[3,5],[5,7],[5,6],[5,8]])r.links.push({a,b,rate:1000,mask:7});
    advance(state.l3Windows[0]);ok(!state.queue.length&&state.opsReward===600,'automatic failover');
    reset();Math.random=()=>.31;advance(state.l3Windows[0]);Math.random=rng;
    ok(open().root===1,'service cause');const host='s'+[2,3,6][open().flow];
    serviceJob(host,'restart');advance(state.job.left);finishJob();if(dlg.open)dlg.close();
    ok(!state.queue.length&&state.career.daily===40,'service restart');
    reset();state.career.fund=3000;state.career.cash=3000;state.day=3;careerAction('hire',0);
    addTicket('mouse',1);advance(1);const w=state.career.staff[0],left=w.job.left;
    noc.action('case');noc.action('train');noc.action('scenario-2');noc.action('ask-0');noc.action('give-0-0');
    advance(2);ok(w.job.left===left&&noc.busy(0),'pause worker');noc.action('cancel-0');advance(1);
    ok(w.job.left===left-1&&!noc.busy(0),'resume worker');update()
  })()`);
  for(const width of [320,390,768,1024,1130,1280]){
    await p.setViewportSize({width,height:860});
    for(const panel of ['case','map']){
      await op(panel);
      assert(await ev("document.documentElement.scrollWidth<=innerWidth"),panel+' '+width);
    }
  }
  assert.deepEqual(errors,[]);console.log(channel,'migration, route simulation, failover, VLAN, L3 x12, parallel probes, budget, music and layouts PASS');
 }finally{await b.close()}
}
(async()=>{for(const channel of ['chrome','msedge'])await test(channel)})().catch(err=>{console.error(err);process.exitCode=1});
