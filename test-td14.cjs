const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
async function run(channel){
 const browser=await chromium.launch({channel,headless:true,args:['--disable-gpu']});
 try{
  const page=await browser.newPage({offline:true,viewport:{width:1366,height:768}});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto(pathToFileURL(resolve(__dirname,'Adminskaya.html')).href);
  const check=async expression=>assert(await page.evaluate(expression),expression);
  await page.evaluate(()=>{
    state=init();state.day=17;state.min=0;state.career.level=25;
    initGroup();defense.init();sign(1);sign(2);if(dlg.open)dlg.close();
    state.defense.slots.fill(null);state.queue=[];state.next=550;
    state.min=30;defense.minute();
    // Ten unshielded packets damage only the logistics site.
    const g=state.defense;
    g.wave.units=g.wave.units.filter(e=>e.zone===1).slice(0,10);
    for(const e of g.wave.units)Object.assign(e,{pos:2000,delay:0});
    state.min++;defense.minute();tab='security';update();
  });
  await check("defense.healths().join() === '100,100,100'");
  await check("defense.bonusHealths().join() === '100,0,100'");
  await check("document.querySelector('.tdDamage').textContent.includes('0%')");
  await page.evaluate(()=>{delete state.defense.damage;defense.init();save()});
  await check("defense.bonusHealths().join() === '100,0,100'");
  await page.reload();
  await check("defense.bonusHealths().join() === '100,0,100'");
  await page.evaluate(()=>{nextDay();tab='security';update()});
  await check("defense.bonusHealths().join() === '100,100,100'");
  await page.evaluate(()=>{
    state.defense.hp=90;state.defense.leaks=1;state.contracts[0].leaks=1;
    delete state.defense.damage;defense.init()
  });
  await check("defense.bonusHealths().join() === '90,100,100'");
  const samples=await page.evaluate(()=>{
    function test(layout,level,branch,rank){
      state=init();state.day=17;state.career.level=25;initGroup();defense.init();
      const g=state.defense;g.auto=true;g.slots.fill(null);
      g.systems.forEach(system=>system.rank=rank);
      for(const [i,kind] of layout)g.slots[i]={kind,level,branch,cd:0,paid:0};
      for(let t=1;t<=540;t++){
        state.min=t;defense.minute();
        state.queue=[];state.burst=null;state.stress=0
      }
      return g.leaks
    }
    const cloud=[[3,5],[4,5]],fire=[3,4,0,2,5,6].map(i=>[i,0]);
    return [test(cloud,5,0,0),test(fire,4,1,0),test(fire,4,1,3)]
  });
  assert(samples[0]>0 && samples[1]<samples[0] && samples[2]<samples[1],JSON.stringify(samples));
  assert.deepEqual(errors,[]);
  console.log(channel,'cumulative HP, migration and laboratory PASS',samples);
 }finally{await browser.close()}
}
(async()=>{for(const channel of ['chrome','msedge'])await run(channel)})().catch(err=>{console.error(err);process.exitCode=1});
