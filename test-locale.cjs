const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
async function test(channel){
 const b=await chromium.launch({channel,headless:true,args:['--disable-gpu']});
 try{
  const p=await b.newPage({offline:true,viewport:{width:1440,height:960}}),errors=[];
  p.setDefaultTimeout(6000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(resolve(__dirname,'Adminskaya.html')).href);
  const ev=s=>p.evaluate(s),click=d=>p.locator('[data-do="'+d+'"]').first().click();
  const clean=async()=>assert.deepEqual(await ev(String.raw`[document.body.innerText,...Array.from(document.querySelectorAll('[title],[aria-label],[placeholder]'),e=>[e.title,e.ariaLabel,e.placeholder].join(' '))].join('\n').replaceAll('Русский','').split('\n').filter(x=>/[а-яё]/i.test(x)).slice(0,8)`),[]);
  assert.equal(await ev('document.documentElement.lang'),'ru');
  await ev("state=init();state.day=4;state.career.level=14;state.next=550;state.scripted=false;initGroup();defense.init();sign(1);sign(2);if(dlg.open)dlg.close();state.queue=[];switchSite(0);addTicket('restorefile',0);addTicket('dns',1);addTicket('printer',2);tab='tickets';state.filterSite=-1;update();speed=0");
  const before=await ev('JSON.stringify(state.queue)');
  await click('settings');await click('lang:en');await clean();
  assert.equal(await ev('document.documentElement.lang'),'en');
  assert.equal(await ev("localText('Вт · 900 Вт')"),'Tue · 900 W');
  assert.match(await p.title(),/Admin Desk v1\.3\.1/);
  await click('close');
  assert.match(await p.locator('#workspace').innerText(),/Need yesterday's estimate/);
  await click('hint');await clean();await click('close');
  for(const tab of await ev('Object.keys(labels)')){
    await click('tab:'+tab);await clean();
    if(tab==='users'){
      await p.locator('#filter').selectOption({label:'Accounting'});
      assert.equal(await ev('filter'),'Бухгалтерия')
    }
    if(tab==='terminal'){
      for(const cmd of ['help','hosts Recount','hosts | grep Recount','ssh root@192.0.2.17','journalctl','ops']){
        await p.locator('#cmdline').fill(cmd);await p.locator('#cmdline').press('Enter');await clean();
      }
      assert.equal((await p.locator('#transcript').innerText()).split("Svetlana Recount").length,3);
      assert.match(await p.locator('#transcript').innerText(),/Restore a single file/);
    }
  }
  await click('help');await clean();await click('close');
  for(const width of [320,390,768,1280]){
    await p.setViewportSize({width,height:900});await click('settings');
    assert(await ev("dlg.getBoundingClientRect().right<=innerWidth+1&&dlg.scrollWidth<=dlg.clientWidth+2"),'settings width '+width);
    await click('close');
  }
  await p.reload();assert.equal(await ev('language'),'en');
  assert.equal(await ev('JSON.stringify(state.queue)'),before);
  await click('settings');await click('lang:ru');await click('close');
  assert.match(await p.locator('#workspace').innerText(),/Нужна вчерашняя смета/);
  assert.equal(await ev('JSON.stringify(state.queue)'),before);
  assert.deepEqual(errors,[]);console.log(channel,'OK');
 }finally{await b.close()}
}
(async()=>{for(const channel of ['chrome','msedge'])await test(channel)})().catch(err=>{console.error(err);process.exitCode=1});
