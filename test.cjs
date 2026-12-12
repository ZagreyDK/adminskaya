const {chromium}=require('playwright');
const {pathToFileURL}=require('url'),assert=require('node:assert/strict');
async function test(channel){
let b=await chromium.launch({channel,headless:true,args:['--disable-gpu']});
try {
const p=await b.newPage({viewport:{width:1366,height:768},offline:true});const errors=[];
p.setDefaultTimeout(2800);
p.on('pageerror',e=>{errors.push(e.message);console.error(e)});p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
await p.goto(pathToFileURL(require('node:path').join(__dirname,'Adminskaya.html')).href);
const click=a=>p.locator('[data-do="'+a+'"]').first().click(),ev=s=>p.evaluate(s);
assert.equal(await ev('state.queue.length'),3);

await click('tab:users');assert.equal(await p.locator('.card').count(),30);
await p.selectOption('#filter',{label:'Склад'});assert(await p.locator('.card').count()>0);await click('tab:network');assert.equal(await p.locator('.card').count(),9);
await click('tab:tickets');await click('ask');await click('test');assert.equal(await ev('state.min'),8);
await click('hint');await click('close');
await click('choose');await p.getByText('Перезагрузить сервер 1С',{exact:false}).click();
assert.equal(await ev('state.queue.length'),4);
assert.equal(await ev('state.awards.length'),1);await click('close');
await click('choose');await p.getByText('Запустить DNS на DC-01',{exact:false}).click();await click('close');
assert.equal(await ev('state.solved'),2);assert.equal(await ev('state.queue.length'),2);
await click('rest');assert.equal(await ev('state.rests'),1);
await p.reload();assert.equal(await ev('state.solved'),2);
await click('tab:log');await click('awards');await click('close');await click('tab:tickets');
await click('music');
for(let i=0;i<3;i++){
await click('song:'+i);
await ev('window.an=audio.createAnalyser();bus.connect(an)');
await p.waitForFunction(()=>{let a=new Float32Array(an.fftSize);an.getFloatTimeDomainData(a);window.measured=Math.max(...a);return measured>0.0001},null,{timeout:5000,polling:50});
const peak=await ev('measured');assert(peak>0.0001);console.log(channel,'track',i,'peak',peak)}
await click('song:2');assert.equal(await ev('playing'),false);await click('close');
let m=await ev('state.min');await click('speed:4');await p.waitForTimeout(640);await click('speed:0');assert(await ev('state.min')>m);
await ev('advance(300);update()');assert(await ev('state.stress')>=75);
await click('choose');let k=await ev('open().slot'),before=await ev('state.min');await click('fix:'+k);assert.equal(await ev('state.min'),before+15);await click('close');
await ev('advance(539-state.min);update()');await click('speed:4');await click('next');assert.equal(await ev('state.day'),2);assert(await ev('state.queue.length')>2);
await click('settings');await click('reset');await click('fresh');
await ev('state.next=80');
for(let j=0;j<2;j++){await click('choose');await click('fix:'+await ev('open().slot'));await click('close')}
await click('skip');assert.equal(await ev('state.min'),80);assert.equal(await ev('state.queue.length'),1);
for(const width of [320,390,768,900,1024,1280,1600]){
await p.setViewportSize({width,height:800});assert(await ev('document.documentElement.scrollWidth<=innerWidth'),width+' overflow')}
const n=await ev(`(()=>{for(let id in cases){state=init();addTicket(id);let q=open();if(choices(q)[q.slot][0]!==cases[id].fix)throw Error(id);for(let e of cases[id].errors)if(e[2]&&!cases[e[2]])throw Error(e[2]);act('fix',q.slot);closeDialog();if(state.queue.length)throw Error('not fixed '+id)}return Object.keys(cases).length})()`);
assert.deepEqual(errors,[]);console.log(channel,'PASS scenarios',n)
}finally{await b.close()}
}
(async()=>{for(const ch of ['chrome','msedge'])await test(ch)})().catch(e=>{console.error(e);process.exitCode=1})

