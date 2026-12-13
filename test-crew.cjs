const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');

async function test(channel){
  const browser=await chromium.launch({channel,headless:true,args:['--disable-gpu']});
  try{
    const p=await browser.newPage({offline:true,viewport:{width:1280,height:850}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(4000);
    await p.goto(pathToFileURL(resolve(__dirname,'Adminskaya.html')).href);
    const click=key=>p.locator('[data-do="'+key+'"]').first().click();
    const ev=s=>p.evaluate(s);
    await ev(`state=init();state.day=4;state.next=550;state.scripted=false;
      state.career.level=5;state.career.cash=9000;state.career.fund=1600;
      careerAction('hire',0);careerAction('hire',1);
      for(const w of state.career.staff){delete w.xp;delete w.policy}
      addTicket('printer',3);addTicket('mouse',4);addTicket('mic',5);addTicket('usb',6);
      localStorage.setItem('adminskaya-v06',JSON.stringify(state));localStorage.removeItem(key)`);
    await p.reload();
    assert(await ev('state.career.staff.every(w=>w.xp===0&&w.policy===1)&&available()===2600'));
    await click('tab:career');await click('pane:staff');
    await click('policy:0,0');await click('policy:1,0');await click('ladder:0');
    assert.equal(await p.locator('.crewRank').count(),4);await click('close');
    await click('tab:tickets');await click('sel:4');await click('dispatch:4');
    assert.equal(await p.locator('.dispatchChoice:disabled').count(),2);await click('close');
    for(const n of [2,3,1]){
      await click('sel:'+n);await click('dispatch:'+n);await click('give:'+n+',0')
    }
    await click('skip');
    assert(await ev('assigned(2)===0&&staffBill()===350'));
    await p.reload();assert(await ev('pendingFor(0).map(q=>q.n).join(",")==="3,1"'));
    await ev('advance(35);update()');
    assert(await ev('state.solved===3&&crewLevel(state.career.staff[0])===2&&state.career.staff[1].xp===0'));
    await click('dispatch:4');await click('give:4,0');await click('skip');await click('skip');
    assert(await ev('state.solved===4&&state.career.staff[0].xp===50&&state.career.teamBonus===400'));
    const result=await ev(`(()=>{
      function reset(){
        state=init();state.day=5;state.next=550;state.scripted=false;
        const c=state.career;c.cash=10000;c.fund=1800;c.level=5;
        careerAction('hire',0);careerAction('hire',1);
        for(const w of c.staff){w.xp=210;w.policy=0}
        return c
      }
      function check(ok,label){if(!ok)throw Error(label)}
      for(const id of Object.keys(cases)){
        const c=reset(),w=c.staff[0];addTicket(id,3);
        const q=open(),minutes=remainingMinutes(q,0);
        check(assignTo(q,0),'assign '+id);
        advance(minutes-1);check(!state.solved&&ticketByNo(q.n),'early '+id);
        advance(1);
        check(state.solved===1&&!open()&&!w.job&&c.delegated===1,'finish '+id);
        check(w.xp===210+requiredLevel(id)*10&&c.daily===8&&c.bonus===0&&c.teamBonus===(labs[id]?200:100),'rewards '+id);
      }
      let c=reset();addTicket('driver',3);assignTo(open(),0);advance(7);
      check(open().step===1,'first step');assignTo(open(),1);
      check(!c.staff[0].job&&open().step===1,'handoff');
      advance(10);check(c.staff[1].xp===240&&c.staff[0].xp===210&&state.solved===1,'credit correct helper');
      c=reset();addTicket('dns',0);addTicket('share',2);assignTo(open(),1);
      c.staff[0].policy=2;advance(15);
      check(state.solved===2&&c.teamBonus===200&&c.staff[1].closed===2&&staffBill()===550,'shared DNS');
      c=reset();addTicket('driver',1);addTicket('paper',3);
      state.queue[0].step=2;state.queue[1].step=1;assignTo(open(),1);advance(5);
      check(c.teamBonus===400&&state.solved===2&&c.groups===1,'shared final step');
      check(payroll().helpers[1].xp===60&&receipt().includes('Вера · ур. 4'),'daily report');
      nextPayroll();check(!c.staff[1].todayXP&&c.staff[1].xp===270&&c.slip.helpers[1].xp===60,'xp rollover');
      c=reset();addTicket('mic',3);c.staff[0].policy=2;assignTo(open(),-1);advance(15);
      check(!staffBill()&&open(),'keep');assignTo(open(),-2);advance(1);check(assigned(1)===0,'automatic');
      assignTo(open(),-1);advance(15);check(open()&&!c.staff[0].job,'cancel');
      assignTo(open(),1);advance(1);act('fix',open().slot);advance(state.job.left);finishJob();closeDialog();
      check(!state.queue.length&&c.bonus===100&&!c.teamBonus,'player takeover');
      c=reset();addTicket('linux',1);c.staff[0].policy=2;state.min=538;advance(2);
      check(c.staff[0].job.left===4,'night');payroll();nextDay();state.next=550;state.queue=state.queue.filter(q=>q.id==='linux');
      advance(4);check(open().step===1&&c.staff[0].xp===210,'resume');
      c=reset();c.fund=250;addTicket('printer',4);check(!assignTo(open(),0),'insufficient funds');
      c.fund=900;open().self=true;assignTo(open(),0);advance(12);
      check(!c.teamBonus&&!c.daily&&c.staff[0].xp===210,'own mistake');
      c=reset();c.staff[0].xp=0;addTicket('linux',0);check(!assignTo(open(),0),'tier lock');
      c.staff[1].policy=1;advance(1);check(!staffBill(),'routine only');
      c.staff[1].policy=2;advance(1);check(assigned(1)===1,'auto by level');
      return Object.keys(cases).length
    })()`);
    assert.deepEqual(errors,[]);console.log(channel,'crew PASS',result,'types');
  }finally{await browser.close()}
}
(async()=>{for(const channel of ['chrome','msedge'])await test(channel)})().catch(err=>{console.error(err);process.exitCode=1});
