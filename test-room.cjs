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
  const ev=s=>p.evaluate(s),click=d=>p.locator('[data-do="'+d+'"]').first().click(),dcClick=a=>click('dc:'+a);
  const check=async s=>assert(await ev(s),s);
  await ev("state=init();state.career.fund=9000;state.career.cash=12121;state.next=550;state.scripted=false;initGroup();defense.init();state.career.fund=9000;addTicket('offlines6',2);localStorage.removeItem(key);localStorage.setItem('adminskaya-v10',JSON.stringify(state))");
  await p.reload();await click('tab:room');
  await check("state.career.cash===12121&&state.rooms[0].vms.length===6&&dc.location('s2').includes('HV-01')");
  await p.locator('[data-id="6"].dcDevice').dragTo(p.locator('.dcSlot[data-zone="1"][data-u="12"]'));
  await check("state.rooms[0].items[5].r===1");
  await dcClick('move-6');await dcClick('slot-0-12');
  await dcClick('shop');await dcClick('buy-pro');
  await dcClick('slot-0-8');await check('state.career.fund===9000');
  await dcClick('slot-1-2');await check('state.career.fund===5900&&state.rooms[0].items.length===7');
  await dcClick('upgrade-7-0');await dcClick('upgrade-7-1');
  await check('state.career.fund===5160&&state.equipment===3840');
  await dcClick('new-7');await p.fill('#dcName','VM-01');await dcClick('savevm-7-0');
  await check("dlg.open&&state.rooms[0].vms.length===6");
  await p.fill('#dcName','VM-TEST');await p.fill('#dc0','35');await dcClick('savevm-7-0');
  await check("dlg.open&&state.rooms[0].vms.length===6");
  await p.fill('#dc0','4');await dcClick('savevm-7-0');
  await dcClick('pick-1');await dcClick('service-2');await dcClick('transfer-2-1');
  await check("dlg.open&&dc.location('s2').includes('VM-02')");
  await dcClick('transfer-2-7');await check("dc.location('s2').includes('VM-TEST')");
  await dcClick('edit-7');await p.fill('#dc1','2');await dcClick('savevm-7-7');await check('dlg.open');await click('close');
  await dcClick('vm-7');await dcClick('migrate-7-2');
  await check("dc.location('s2').includes('HV-02')");
  await click('tab:network');await click('node:s2');await dcClick('loc-2');
  await dcClick('stop-2');await dcClick('off-2');
  await check("state.queue.length===4&&state.queue.filter(q=>q.id==='rack').every(reserved)&&dc.blocked('s2')&&disconnected('s2')&&!dc.blocked('s3')&&serviceJob('s2','restart').includes('Нет связи')");
  await p.reload();await check("dc.blocked('s2')&&state.rooms[0].items.length===7");
  await click('sel:4');await dcClick('loc-2');await dcClick('start-2');
  await check("state.queue.length===1&&has('offlines6')&&stopped('s6')&&!disconnected('s2')");
  await dcClick('drill');await dcClick('fire-1-power');
  await check("dc.blocked('s3')&&dc.blocked('s7')&&state.queue.length===3");
  for(const id of [3,4,7]){await dcClick('show-'+id);await dcClick('start-'+id)}
  await dcClick('slot-1-1');await dcClick('buy-ups-1-1');await check("dlg.open&&state.career.fund===5160");await click('close');
  await dcClick('slot-1-11');await dcClick('buy-ups-1-11');
  await dcClick('drill');await dcClick('fire-1-power');await check("!dc.blocked('s3')&&!state.prevented");
  await dcClick('monitor');await dcClick('limits');await p.fill('#dc0','0');await dcClick('apply');await check('dlg.open');
  await p.fill('#dc0','12');await dcClick('apply');
  await ev('advance(65);update()');
  await check("state.rooms[0].samples.length===61&&state.rooms[0].alarms.some(e=>e.text.includes('CPU'))&&document.querySelectorAll('.dcScope polyline').length===4");
  await ev("state.min=149;advance(1);update()");
  await check('state.prevented===350&&state.rooms[0].items.every(x=>!x.off)');
  await ev("state.min=540;summary()");
  await check('state.career.slip.opening===8000&&state.career.slip.equipment===4590&&state.career.slip.prevented===350');
  await click('next');await check("state.rooms[0].plan.type==='heat'&&!state.equipment&&!state.prevented");
  await ev("state=init();state.next=550;state.scripted=false;initGroup();defense.init();tab='room';update()");
  await dcClick('racks');await dcClick('drill');await dcClick('fire-1-heat');
  await ev("advance(1);update()");await check("state.rooms[0].items[2].hot===1");
  await dcClick('cool-1');await ev("advance(11);update()");
  await check("!state.queue.length&&!state.prevented&&!state.rooms[0].items[2].hot");
  await ev("state.rooms[0].mobile=null;state.rooms[0].plan={at:13,r:1,type:'heat'};advance(6);update()");
  await check("state.queue.length===2&&dc.blocked('s3')&&dc.blocked('s7')");
  await ev("advance(7);update()");await check("!state.prevented");
  await ev("state=init();state.career.level=14;state.next=550;state.scripted=false;initGroup();defense.init();sign(1);sign(2);if(dlg.open)dlg.close();switchSite(0);state.queue=[];tab='room';update()");
  await dcClick('racks');await click('pickSite:1');await click('pickSite:2');
  await check("site()===2&&state.rooms[2].vms.length===12&&dc.location('s17').includes('HV-04')");
  await dcClick('drill');await dcClick('fire-1-power');
  await check("state.queue.length===6&&state.queue.every(q=>tenant(q)===2)&&!dc.blocked('s3',0)&&dc.blocked('s3',2)");
  await click('tab:tickets');await check("document.querySelectorAll('.ticket').length===6");
  await click('tab:room');await click('pickSite:0');
  await ev("state.career.fund=100;update()");await dcClick('upgrade-1-0');await check('state.career.fund===100');
  for(const width of [320,390,768,1024,1130,1280]){
    await p.setViewportSize({width,height:860});
    for(const panel of ['racks','monitor']){
      await dcClick(panel);
      assert(await ev("document.documentElement.scrollWidth<=innerWidth"),panel+' '+width);
    }
  }
  assert.deepEqual(errors,[]);console.log(channel,'migration, rack placement, VM allocation, service and VM moves, failures, metrics, budget, 3 sites and layouts PASS')
 }finally{await b.close()}
}
(async()=>{for(const channel of ['chrome','msedge'])await test(channel)})().catch(err=>{console.error(err);process.exitCode=1});
