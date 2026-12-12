const {chromium}=require('playwright');
const {pathToFileURL}=require('url'),assert=require('node:assert/strict');
async function test(channel){
let b=await chromium.launch({channel,headless:true,args:['--disable-gpu']});
try {
const p=await b.newPage({viewport:{width:1366,height:768},offline:true});const errors=[];
p.setDefaultTimeout(3000);
p.on('pageerror',e=>{errors.push(e.message);console.error(e)});p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
await p.goto(pathToFileURL(require('node:path').join(__dirname,'Adminskaya.html')).href);
const click=a=>p.locator('[data-do="'+a+'"]').first().click(),ev=s=>p.evaluate(s);
const toggle=async k=>{await click('wire:'+k);await click('apply:'+k)};
const toEnd=async()=>{for(let x=0;x<8&&await ev('!!state.job&&!dlg.open');x++)await click('skip');assert(await ev('dlg.open'));await click('close')};
assert.equal(await ev('state.queue.length'),3);
await click('ask');await click('test');await click('node:p3');await toggle('usb-3');
assert.equal(await ev('state.job.left'),4);
await p.reload();assert.equal(await ev('state.job.left'),4);
await p.keyboard.press('n');assert(await ev('state.min===12&&!fault("usb",3)&&!!loopIn(2)&&dlg.open'));
await click('close');await click('sel:4');await click('node:d2');
assert.equal(await p.locator('.socket').count(),12);
assert.equal(await p.locator('.storm').count(),2);
assert.equal(await p.locator('.pcrow .unit').count(),8);
await toggle('lan-2');await toEnd();assert(await ev('!!fault("lan",2)&&!!loopIn(2)'));
await p.locator('.storm').first().click();await click('apply:loop-4');await toEnd();
assert(await ev('!!fault("lan",2)&&!loopIn(2)'));
await toggle('lan-2');await toEnd();assert(await ev('!fault("lan",2)'));
await click('tab:tickets');await click('sel:2');await click('choose');await click('fix:'+await ev('open().slot'));
assert(await ev('!!state.job&&state.min===24'));await click('skip');assert(await ev('state.min===30&&state.job.left===4'));
await toEnd();assert(await ev('state.min===34&&!state.queue.length&&state.solved===5'));
await click('skip');assert(await ev('state.queue.length>0&&state.min>=51'));
await click('tab:users');assert.equal(await p.locator('.card').count(),30);
await click('node:p23');await toggle('keys-23');await toEnd();await p.selectOption('#host','p22');await toggle('keys-22');await toEnd();
assert(await ev('!!fault("keys",23)&&!!fault("keys",22)'));
await toggle('keys-22');await toEnd();assert(await ev('!!fault("keys",23)&&!fault("keys",22)'));
await click('node:s1');await toggle('dns-0');await toEnd();assert(await ev('!!fault("dns",0)&&state.queue.some(q=>q.id==="share")'));
await toggle('dns-0');await toEnd();assert(await ev('!fault("dns",0)'));
await click('tab:network');
for(const width of [320,390,768,881,900,980,1024,1100,1280,1600]){
await p.setViewportSize({width,height:800});assert(await ev('document.documentElement.scrollWidth<=innerWidth'),width+' overflow')}
const n=await ev(`(()=>{for(let id in cases){
state=init();state.scripted=false;addTicket(id,3);let q=open();q.checked=true;locate(scope(id,3));
let w=id==='loop'?document.querySelector('.storm'):document.querySelector('[data-do^="wire:'+faultName(id)+'-"]');
if(!w)throw Error('missing control '+id);w.click();document.querySelector('[data-do^="apply:"]').click();
while(state.job)jump();if(!dlg.open||state.queue.some(t=>t.id===id))throw Error('not fixed '+id);closeDialog();
if(!manualIds.includes(id)){state=init();state.scripted=false;addTicket(id,3);q=open();act('fix',(q.slot+1)%3);jump();if(state.miss!==1)throw Error(id+' no consequence');closeDialog();act('fix',q.slot);while(state.job)jump();closeDialog();if(state.queue.some(t=>t.id===id))throw Error(id)}
}return Object.keys(cases).length})()`);
await ev('state=init();state.scripted=false;state.min=539;state.next=550;addTicket("mouse",2);locate("p2");update()');
await toggle('mouse-2');await click('skip');await click('next');assert(await ev('state.job.left===1&&state.day===2'));
await click('speed:4');await p.waitForTimeout(800);assert(await ev('dlg.open&&!state.job&&!fault("mouse",2)'));
assert.deepEqual(errors,[]);console.log(channel,'PASS scenarios',n)
}finally{await b.close()}
}
(async()=>{for(const ch of ['chrome','msedge'])await test(ch)})().catch(e=>{console.error(e);process.exitCode=1})
