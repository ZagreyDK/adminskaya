const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
async function run(channel){
  const b=await chromium.launch({channel,headless:true,args:['--disable-gpu']});
  try{
    const p=await b.newPage({offline:true,viewport:{width:1366,height:840}}),errors=[];
    p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(4500);
    await p.goto(pathToFileURL(resolve(__dirname,'Adminskaya.html')).href);
    const click=k=>p.locator('[data-do="'+k+'"]').first().click();
    await p.evaluate(()=>{
      state=init();state.day=17;state.min=0;state.career.level=25;
      state.scripted=false;state.next=550;initGroup();defense.init();state.career.fund=30000;tab='room';update()
    });
    await click('dc:shop');await click('dc:buy-gateway');await click('dc:slot-1-8');
    await click('dc:slot-0-8');await click('dc:buy-shaper-0-8');
    await p.evaluate(()=>{
      if(state.equipment!==4000||available()!==26000||dc.extraPads(0)!==2||dc.slow(0)!==25)throw Error('rack purchase');
      dc.action('buy-gateway-0-11');dc.action('discard-7');
      if(available()!==26000||dc.extraPads(0)!==2)throw Error('unique permanent module');
    });
    await click('tab:security');assert.equal(await p.locator('.tdPad').count(),12);
    await click('td:pad-31');await click('td:build-0');
    await p.evaluate(()=>{
      const check=(test,msg)=>{if(!test)throw Error(msg)};
      check(state.defense.slots[31]?.kind===0,'extra pad build');
      sign(1);sign(2);if(dlg.open)dlg.close();tab='security';update();
      check(!dc.extraPads(1)&&!dc.slow(2),'isolated networks');
      check(state.defense.slots[31]?.kind===0&&state.defense.slots[23],'survive group expansion');
      state.defense.slots.fill(null);state.min=50;defense.action('start');speed=0;
      const w=state.defense.wave;
      w.units=[0,1,2].map(zone=>({...w.units[0],zone,id:zone*100,delay:0,pos:500,prev:500,kind:0}));
      state.min++;defense.minute();
      const [a,b,c]=w.units.map(e=>e.pos-500);
      check(b>0&&b===c&&Math.abs(a/b-.75)<.00001,'shaping only on equipped route '+[a,b,c]);
      state.defense.wave=null;state.defense.dayWave=5;state.queue=[];switchSite(0);tab='room';update();
      const fix=opMinutes('recoverfile','s7');
      const old=dc.timeFor(10,'s2');
      dc.action('upgrade-1-2');dc.action('upgrade-1-0');dc.action('upgrade-1-1');
      check(dc.timeFor(10,'s2')<old&&dc.timeFor(10,'s2',1)===old,'host-local speed');
      check(dc.timeFor(10,'p2')===10&&opMinutes('recoverfile','s7')===fix,'other hosts');
      const funds=available();dc.action('upgrade-1-2');
      check(available()===funds,'CPU cannot be purchased twice');
      serviceJob('s2','restart');check(state.job.len===4,'service restart');
      const before=state.job.left;
      dc.action('upgrade-1-0');dc.action('upgrade-1-1');
      check(state.job.left===before,'work in progress unaffected');state.job=null;
      dc.action('migrate-2-3');
      check(dc.timeFor(10,'s2')===10&&dc.timeFor(10,'s4')===7,'VM relocation updates time');
      dc.action('upgrade-4-2');
      addTicket('restorefile',0);state.sel=state.num;
      const shown=opMinutes('recoverfile','s7');runOp('recoverfile','s7');
      check(state.job.len===shown&&shown<fix,'backup operation time');
      state.job=null;state.queue=[];switchSite(2);tab='room';update();
      state.career.fund=100;dc.action('buy-shaper-1-11');
      check(dc.slow(2)===0&&available()===100,'no overspending');
      state.career.fund=10000;dc.action('buy-gateway-1-11');dc.action('buy-shaper-1-12');
      tab='security';update();save()
    });
    await p.reload();await click('tab:security');
    assert.equal(await p.locator('.tdPad').count(),34);
    await click('td:pad-35');await click('td:build-1');
    assert.equal(await p.evaluate(()=>state.defense.slots[35]?.kind),1);
    await click('td:racks');
    assert(await p.evaluate(()=>tab==='room'&&site()===2));
    await click('dc:pick-7');await click('td:sector');
    assert(await p.evaluate(()=>tab==='security'&&document.querySelector('[data-do="td:pad-34"]').ariaPressed==='true'));
    for(const width of [320,390,768,1024,1366]){
      await p.setViewportSize({width,height:844});
      await p.evaluate(()=>{
        language='en';localShell();
        for(const target of ['security','room']){
          tab=target;update();
          if(document.documentElement.scrollWidth>innerWidth)throw Error('overflow '+target+' '+innerWidth)
        }
        dc.action('shop');
        if(dlg.scrollWidth>dlg.clientWidth+1)throw Error('shop overflow');
        if(/[а-яё]/i.test(dlg.innerText))throw Error(dlg.innerText);
        dlg.close()
      })
    }
    assert.deepEqual(errors,[]);console.log(channel,'rack purchases, expansion, lane speed, VM and service timing, save, layouts PASS')
  }finally{await b.close()}
}
(async()=>{for(const channel of ['chrome','msedge'])await run(channel)})().catch(err=>{console.error(err);process.exitCode=1});
