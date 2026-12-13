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
  await ev("state=init();state.day=6;state.next=550;state.career.level=14;initGroup();defense.init();sign(1);sign(2);if(dlg.open)dlg.close();state.career.fund=10000;tab='security';update()");
  await td('pad-0');await td('build-2');await td('up');await td('up-1');await td('priority');
  await ev("localStorage.removeItem(key);localStorage.setItem('adminskaya-v11',JSON.stringify(state))");
  await p.reload();await click('tab:security');
  await check("state.defense.slots[0].paid===2100&&available()===7900&&countSites()===3");
  const hover=async d=>p.locator('[data-do="td:'+d+'"]').first().hover();
  await hover('pad-0');await check("$('#tdTip').textContent.includes('по вирусу 128')");
  await td('pad-0');await td('info-0');await check("dlg.open&&dlg.textContent.includes('×2')");await click('close');
  await td('pad-1');
  for(let i=0;i<6;i++){await hover('build-'+i);await check("!!$('#tdTip .intelTitle')")}
  for(let i=0;i<5;i++){
    await hover('foe-'+i);await check("$('#tdTip').querySelectorAll('.counter b').length===2");
    await td('foe-'+i);await check("document.querySelectorAll('.threatGuide .counter b').length===2&&document.querySelectorAll('.tdItem.suggested').length===2");
  }
  await td('zoom-0');await td('pad-0');
  await ev("state.min=30;defense.minute();update()");await td('over');await td('move');
  await check("document.querySelectorAll('.destinations').length===3&&document.querySelectorAll('.openPad').length===24");
  await p.locator('.transferSite[data-do="td:zoom-2"]').click();
  await p.locator('.targetSlot[data-do="td:pad-22"]').click();
  await check("state.defense.wave.pad===22&&state.defense.slots[22].heavy&&state.defense.slots[22].branch===1&&!state.defense.slots[0]&&available()===7750");
  await td('move');await td('pad-13');await click('close');await check("available()===7750");
  await td('pad-13');await td('swap-13');
  await check("available()===7600&&state.defense.slots[22].kind===0&&state.defense.slots[13].kind===2&&state.defense.wave.pad===13");
  await td('sell');await check("dlg.textContent.includes('90%')");await td('confirm');
  await check("available()===9490&&!state.defense.slots[13]&&state.defense.wave.over===0");
  await td('zoom-9');
  await ev("advance(4);update()");
  const map=await p.locator('#perimeter').boundingBox();
  await p.mouse.move(map.x+map.width*221/1280,map.y+map.height*86/814);
  await check("$('#tdTip')?.textContent.includes(' HP')&&$('#tdTip').textContent.includes('Анти-DDoS')");
  await check("Array.from(document.querySelectorAll('.threatBtn b')).reduce((a,b)=>a+Number(b.textContent.slice(1)),0)===state.defense.wave.units.length");
  await td('zoom-1');
  await check("Array.from(document.querySelectorAll('.threatBtn b')).reduce((a,b)=>a+Number(b.textContent.slice(1)),0)===state.defense.wave.units.filter(e=>e.zone===1).length");
  await td('zoom-9');await td('foe-4');
  await ev("state.queue=state.queue.slice(0,1);state.solved=4;state.career.bonus=400;state.career.level=11;state.defense.hp=100;state.defense.health[1]=100;state.defense.health[2]=100;update()");
  await check("basePay()===6500&&basePay(16)===9500&&basePay(25)===14000&&Array.from({length:26},(_,i)=>basePay(i+2)>basePay(i+1)).every(Boolean)");
  await check("bonusStatus().amount===0&&!bonusStatus().done");
  await ev("state.solved=5;state.defense.health[2]=80");
  await check("bonusStatus().done&&!bonusStatus().healthy&&bonusStatus().amount===0");
  await ev("state.defense.health[2]=81;state.defense.hp=80");
  await check("bonusStatus().amount===0");
  await ev("state.defense.hp=90;state.day=10;update()");
  await click('tab:career');await click('salary');await check("dlg.textContent.includes('Ведущий инженер')");await click('close');
  await check("bonusStatus().amount===2025&&daysOff()===13000&&!!$('.bonusBox')");
  for(const width of [320,375,410,660,760,860,980,1100,1221,1280,1440]){
    await p.setViewportSize({width,height:810});
    for(const t of ['career','security']){
      await click('tab:'+t);
      assert(await ev("document.documentElement.scrollWidth<=innerWidth"),t+' overflow '+width);
    }
  }
  await ev("state.min=540;summary()");await check("state.career.slip.bonus===2025&&state.career.slip.net===21525&&state.career.cash===21525");
  await p.reload();await check("state.career.cash===21525&&dlg.textContent.includes('премия начислена')");
  await click('next');await ev("state.solved=8;state.queue=[];addTicket('mouse',0);addTicket('zoom',1);state.career.bonus=800;state.min=540;summary()");
  await check("state.career.slip.bonus===0&&state.career.slip.net===6500&&dlg.textContent.includes('не начислена')");
  await ev("state=init();initGroup();defense.init()");await check("bonusStatus().amount===0");
  assert.deepEqual(errors,[]);console.log(channel,'tower guide, transfer, exchange, resale, salary and strict bonus gates PASS');
 }finally{await b.close()}
}
(async()=>{for(const channel of ['chrome','msedge'])await test(channel)})().catch(err=>{console.error(err);process.exitCode=1});
