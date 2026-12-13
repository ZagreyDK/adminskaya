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
  await check('available()===1900');
  await click('tab:security');await check('document.querySelectorAll(".tdPad").length===10');
  await td('pad-6');await check('document.querySelector(".tdBox").textContent.includes("закрыт")');
  await td('pad-0');await td('build-1');await check('available()===700');
  await td('sell');await click('close');await check('available()===700');
  await td('sell');await td('confirm');await check('available()===1540');
  await td('pad-3');await td('up');await td('up-1');
  await check('state.defense.slots[3].branch===1&&available()===340');
  await td('start');await click('speed:0');await td('skill-0');await td('skill-1');
  await check('state.defense.wave.freeze===24&&state.defense.wave.shield===3');
  await click('skip');await check('state.defense.wave.freeze===4');
  await p.reload();await check('state.defense.wave.freeze===4&&available()===340&&state.defense.count===1');
  await click('tab:security');
  for(const width of [320,375,410,660,760,860,980,1100,1221,1280,1440]){
   await p.setViewportSize({width,height:810});
   assert(await ev('document.documentElement.scrollWidth<=innerWidth'),width+' overflow');
  }
  await click('tab:terminal');await ev('state.next=550;state.queue=[];advance(70);update()');
  await check('!defense.active()&&state.defense.wins===1&&available()===490');
  await ev(`state=init();state.day=3;state.min=240;state.next=550;state.scripted=false;state.career.cash=5230;state.career.fund=1600;addTicket("restorefile",25);open().asked=true;localStorage.removeItem(key);localStorage.setItem("adminskaya-v07",JSON.stringify(state))`);
  await p.reload();await check('state.career.cash===5230&&available()===2600&&state.defense.dayWave===3&&open().asked');
  await click('tab:network');await click('node:s7');
  await p.locator('.operations summary').click();await click('op:recoverfile');
  assert.match(await p.locator('dialog').innerText(),/16:40/);
  await click('execute:recoverfile');await click('skip');
  await check('!state.queue.length&&state.solved===1&&state.career.bonus===200&&hostLog("s3").includes("оригинал сохранён")');
  await click('close');
  await ev(`addTicket('restorefile',5);open().step=1;executeLine('ssh admin@BACKUP');executeLine('run recoverfile');executeLine('wait')`);
  await check('state.solved===2&&state.career.bonus===400');
  await ev(`(()=>{
    const ok=(b,msg)=>{if(!b)throw Error(msg)};
    function reset(day=1){
      state=init();state.day=day;state.scripted=false;state.next=550;state.career.fund=20000;
      defense.init();speed=0;tab='tickets';return state.defense
    }
    const action=s=>defense.action(s);
    function run(minutes){for(let i=0;i<minutes;i++){state.min++;defense.minute()}}
    let g=reset(5);
    for(let i=0;i<6;i++){action('pad-'+[0,1,2,4,5,6][i]);action('build-'+i)}
    ok(g.slots.filter(Boolean).length===7,'all six types');
    action('pad-3');action('up');action('up-1');action('up');action('up');action('up');
    ok(g.slots[3].level===5&&g.slots[3].paid===5700,'level cap');
    action('auto');run(540);
    ok(g.wins===5&&g.leaks===0&&g.count===5&&!g.wave,'all defended');
    const before=available(),slip=payroll();payroll();
    ok(slip.defense.grant===3000&&slip.defense.clean===750&&available()===before+3750,'daily grant once');
    ok(g.income===1000+1000+1500+3750,'boss income');
    const last=available();nextDay();defense.init();
    ok(g.count===5&&g.dayWave===0&&g.slots[3].level===5&&available()===last+1000,'permanent towers, no double pay');
    g=reset();g.slots.fill(null);run(80);
    ok(g.leaks===7&&g.hp===30&&state.queue.length===1&&open().wave===1&&!g.wins,'breach');
    g=reset();g.slots.fill(null);action('auto');run(80);
    ok(g.leaks===4&&g.hp===60,'auto shield');
    g=reset();state.career.fund=1000;state.career.staff=[{worked:true,policy:0,on:true,job:null,xp:0,todayXP:0}];
    action('pad-0');action('build-3');ok(!g.slots[0]&&available()===650,'payroll protected');
    g=reset();g.autoBuild=true;g.factory=true;run(90);ok(g.slots[3].level===2,'autobuild');
    run(100);ok(g.slots[3].level===2,'manual branch');
    g=reset();action('pad-3');action('up');action('up-1');action('auto');run(445);
    ok(g.wave?.n===5&&g.wave.units.some(e=>e.kind===4),'boss wave');
    g.hp=30;ok(defense.danger(),'critical');
  })()`);
  assert.deepEqual(errors,[]);console.log(channel,'defense, finances, migration and restore PASS')
 }finally{await b.close()}
}
(async()=>{for(const channel of ['chrome','msedge'])await test(channel)})().catch(err=>{console.error(err);process.exitCode=1});
