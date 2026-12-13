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
const toggle=async k=>{await click('wire:'+k);await click('apply:'+k)};
const toEnd=async()=>{for(let x=0;x<8&&await ev('!!state.job&&!dlg.open');x++)await click('skip');assert(await ev('dlg.open'));await click('close')};
const op=async id=>{if(await p.locator('.operations:not([open])').count())await p.locator('.operations summary').click();await click('op:'+id);await click('execute:'+id);await toEnd()};
assert.equal(await ev('state.queue.length'),3);
await click('node:p3');await toggle('usb-3');await toEnd();
assert(await ev('state.solved===1&&playing&&autoAudio'));
await click('node:s2');await click('inspect:name');assert(await ev('results[0].body.includes("не удалось")||results[0].body.includes("Не удалось")'));await click('testnet:ip');assert(await ev('results[0].body.includes("4/4")'));
await p.selectOption('#dest','s1');await click('testnet:logs');assert(await ev('results[0].body.includes("остановлена")'));
await click('node:s1');await toggle('dns-0');await toEnd();assert(await ev('!state.queue.length&&state.solved===3'));await click('skip');
await click('node:d2');assert.equal(await p.locator('.socket').count(),12);
assert.equal(await p.locator('.storm,.amber,.led,.issue,.red').count(),0);
await click('inspect:logs');assert(await ev('results[0].body.includes("MAC flapping")'));await p.selectOption('#dest','p4');await click('testnet:ip');assert(await ev('results[0].body.includes("50%")'));
await click('node:p4');await click('node:d2');await p.locator('[data-do^="cable:"]').first().click();await click('apply:loop-4');await toEnd();
assert(await ev('!loopIn(2)'));
await click('tab:tickets');await click('catalog');await click('challenge:tx');await click('tab:network');await click('node:s9');await op('slow');await p.reload();
assert(await ev('state.queue.find(x=>x.id==="tx").step===1'));
await click('tab:network');await click('node:s9');await op('unlock');await click('node:s2');await op('pool');await op('http');
assert(await ev('!has("tx")'));console.log(channel,'interactive OK');
await click('tab:diag');
for(const width of [320,390,768,881,900,980,1024,1100,1280,1600]){
await p.setViewportSize({width,height:800});assert(await ev('document.documentElement.scrollWidth<=innerWidth'),width+' overflow')}
const n=await ev(`(()=>{for(let id of regularCases()){
state=init();state.scripted=false;state.next=550;addTicket(id,3);let q=open();q.checked=true;locate(scope(id,3));
if(id.startsWith('offline')){
if(!stopped(scope(id,3)))throw Error('not stopped');serviceJob(scope(id,3),'restart');jump();closeDialog();if(state.queue.length)throw Error('unresolved service');continue
}
if(labs[id]){
for(let cmd of labs[id].steps){let key=labTarget(q);locate(key);if(!document.querySelector('[data-do="op:'+cmd+'"]'))throw Error('Missing '+cmd+' '+key);if(!entries(q).length)throw Error('No clues');runOp(cmd);while(state.job)jump();if(!dlg.open)throw Error('no modal '+cmd);closeDialog()}
if(state.queue.length||state.solved!==1)throw Error('unresolved lab '+id);
continue
}
let w=id==='loop'?document.querySelector('[data-do^="cable:"]'):document.querySelector('[data-do^="wire:'+faultName(id)+'-"]')||document.querySelector('[data-do="legacy:'+id+'"]');
if(!w)throw Error('missing control '+id);w.click();document.querySelector('[data-do^="apply:"]').click();
while(state.job)jump();if(!dlg.open||state.queue.some(t=>t.id===id))throw Error('not fixed '+id);closeDialog();
if(!manualIds.includes(id)){state=init();state.scripted=false;addTicket(id,3);q=open();act('fix',(q.slot+1)%3);jump();if(state.miss!==1)throw Error(id+' no consequence');closeDialog();act('fix',q.slot);while(state.job)jump();closeDialog();if(state.queue.some(t=>t.id===id))throw Error(id)}
}return regularCases().length})()`);
console.log(channel,'resolved',n);
const ver=await ev(`(()=>{state=init();state.scripted=false;addTicket('nic',2);if(!probe('s0','p2','ip').includes('0/4'))throw Error('NIC');
addTicket('stale',4);if(!probe('s0','s3','name').includes('192.0.2.201'))throw Error('A');addTicket('loop',4);addTicket('usb',3);
for (let key of allHosts){for(let how in tests){if(!probe('s0',key,how))throw Error(key+how)}}
return allHosts.length})()`);console.log('endpoints',ver);
await ev('state=init();state.stress=75;update();');await click('music');await click('autoplay');await click('close');
for(const v of [75,95]){
await ev('state.stress='+v+';update();window.an=audio.createAnalyser();bus.connect(an)');
await p.waitForFunction(()=>{let a=new Float32Array(an.fftSize);an.getFloatTimeDomainData(a);return Math.max(...a)>0.001},null,{timeout:5000,polling:50});
assert.equal(await ev('track'),v===75?3:4)
}
await ev('state=init();state.stress=95;addTicket("printer",1);addTicket("dns",0);window.savedRand=Math.random;Math.random=()=>.10;jump();Math.random=window.savedRand');
assert(await ev('state.min===1&&!!state.burst&&!!document.querySelector("#movie")'));
await click('endmovie');assert(await ev('state.away.length===1&&state.stress===55&&has("wreck")'));
await ev('state=init();state.stress=99.99;addTicket("dns",0);addTicket("printer",1);addTicket("share",2);Math.random=()=>.99;jump();Math.random=window.savedRand');
assert(await ev('state.min===1&&state.burst.level===100&&dlg.open'));await click('endmovie');
await click('settings');await click('demo');await click('endmovie');assert(await ev('state.away.length===1'));
await ev('state=init();state.scripted=false;state.min=539;state.next=550;addTicket("mouse",2);locate("p2");update()');
await toggle('mouse-2');await click('skip');await click('next');assert(await ev('state.job.left===1&&state.day===2'));
await click('speed:4');await p.waitForTimeout(800);assert(await ev('dlg.open&&!state.job&&!fault("mouse",2)'));

await click('close');
await ev('fresh();speed=0;update()');
await click('tab:terminal');
const cmd=async text=>{await p.fill('#cmdline',text);await p.press('#cmdline','Enter');return ev('cli.lines.at(-1)?.text')};
assert((await cmd('help ssh')).includes('root@'));
assert((await cmd('ssh root@DB-01')).includes('имя не разрешилось'));
await cmd('ssh root@192.0.2.11');assert.equal(await ev('cli.remote'),'s1');
assert((await cmd('systemctl status named')).includes('inactive'));
assert((await cmd('journalctl -u named -n 8 | grep -i DNS')).includes('DNS'));
await p.fill('#cmdline','systemctl res');await p.press('#cmdline','Tab');assert.equal(await p.inputValue('#cmdline'),'systemctl restart named');
await p.press('#cmdline','Enter');assert(await ev('state.job.left===5'));
await cmd('wait');assert(await ev('state.solved===2&&state.min===5&&!state.job&&!dlg.open'));
assert((await cmd('systemctl is-active dns')).includes('active'));
await p.keyboard.press('ArrowUp');assert.equal(await p.inputValue('#cmdline'),'systemctl is-active dns');
await cmd('exit');await cmd('ssh root@BACKUP.office.test');await cmd('cd /var/log');
assert((await cmd('ls')).includes('syslog'));assert((await cmd('tail -n 4 syslog')).includes('backup-agent'));
await cmd('journalctl -f');assert(await ev('!!cli.follow'));await p.press('#cmdline','Control+c');assert(await ev('!cli.follow'));
await cmd('exit');await cmd('ssh root@PRINT');await cmd('service cups stop');await cmd('wait');assert(await ev('stopped("s4")&&has("offlines4")'));
await cmd('systemctl restart cups');await cmd('wait');assert(await ev('!stopped("s4")&&!has("offlines4")'));
assert((await cmd('ssh root@example.invalid')).includes('Нет такого'));
await cmd('nonsense <img src=x>');assert.equal(await p.locator('#transcript img').count(),0);
await click('tab:network');await click('node:s7');await click('shellnode');assert.equal(await p.inputValue('#cmdline'),'ssh root@192.0.2.17');
await p.press('#cmdline','Enter');await p.fill('#cmdline','journalctl -n ');await ev('render()');assert.equal(await p.inputValue('#cmdline'),'journalctl -n ');
const solved=await ev(`(()=>{let count=0;for(let id of [...expertPool,'dns','quota','lock','session','queue','mail','backup',...deskIds.filter(id=>id!=='camera')]){
if(['nic'].includes(id))continue;
state=init();state.scripted=false;state.next=550;addTicket(id,3);let q=open();let tries=0;
while(open()&&tries++<10){
let k=labs[id]?labTarget(q):scope(q.id,q.who);
executeLine('ssh root@'+addr(k));
let call=labs[id]?'run '+labs[id].steps[q.step]:id==='dns'||id.startsWith('offline')?'systemctl restart '+units[k][0]:'run '+id;
let msg=executeLine(call);if(!state.job)throw Error(id+' / '+call+' / '+msg);
executeLine('wait')
}
if(open())throw Error('still open '+id);count++
}
return count})()`);console.log('CLI solved',solved);

await ev('fresh();speed=0;tab="tickets";update()');
await click('sel:2');await click('choose');await click('fix:'+await ev('open().slot'));await toEnd();
assert(await ev('state.career.level===2&&state.career.points===1&&state.career.daily===40'));
await click('tab:career');await click('learn:0');assert(await ev('testTime()===4&&state.career.points===0'));
await ev('state.min=540;summary()');
assert.equal(await ev('state.career.cash'),1900);await p.reload();assert.equal(await ev('state.career.cash'),1900);
await click('nextCareer');await click('pane:staff');await click('hire:0');
assert(await ev('state.career.staff.length===1&&state.career.cash===500'));
await click('beginShift');await ev('state.queue=[];addTicket("queue",3);advance(1);update()');assert(await ev('assigned(open().n)===0&&staffBill()===350'));
await p.reload();await click('skip');assert(await ev('state.career.delegated===1&&state.solved===1&&state.career.daily===8'));
await ev('state.min=540;summary()');assert.equal(await ev('state.career.cash'),2875);
assert(await ev('state.career.fund===2650 && available()===2650 && state.career.slip.teamBonus===100'));
await p.reload();assert(await ev('available()===2650&&state.career.cash===2875'));
await click('nextCareer');await click('pane:shop');await click('buy:0');assert(await ev('gear(0)&&state.career.cash===1925'));
await p.reload();assert(await ev('state.prep&&gear(0)&&testTime()===4&&state.career.cash===1925'));await click('beginShift');
const shared=await ev(`(()=>{
function reset(){state=init();state.scripted=false;state.next=550;tab='tickets';update()}
function check(pass,msg){if(!pass)throw Error(msg)}
reset();addTicket('driver',1);open().step=2;runOp('sample','s4');addTicket('paper',3);state.queue[1].step=1;addTicket('printip',6);addTicket('printer',11);jump();
check(state.solved===2&&has('printip')&&has('printer')&&state.queue.length===2,'last step shared');check(state.career.daily===90,'batch reward');closeDialog();
reset();addTicket('tx',1);open().step=3;addTicket('walfull',2);state.queue[1].step=3;addTicket('deploy',3);state.queue[2].step=4;runOp('http','s2');jump();check(state.solved===3&&!state.queue.length,'triple');closeDialog();
reset();addTicket('offlines4',1);addTicket('driver',2);state.queue[1].step=1;serviceJob('s4','restart');jump();check(state.solved===1&&open().step===2&&!stopped('s4'),'restart and advance');closeDialog();
reset();runOp('sample','s4');addTicket('paper',1);open().step=1;jump();check(state.solved===1,'new ticket during maintenance');closeDialog();
reset();addTicket('keys',3);addTicket('keys',7);startJob({kind:'wire',id:'keys',n:1,who:3,label:'Keyboard'},2);jump();check(state.solved===1&&open().who===7,'different PC');closeDialog();
reset();addTicket('driver',1);state.next=2;startJob({kind:'op',cmd:'driver',host:'s4',id:'driver',n:1,who:1,label:'Driver'},4);const saved=Math.random;Math.random=()=>.1;jump();Math.random=saved;check(state.queue.length===2,'linked complaints');jump();check(state.queue.every(q=>q.step===1)&&state.solved===0,'advance both');closeDialog();
reset();serviceJob('s1','stop');jump();closeDialog();serviceJob('s1','start');jump();check(state.career.daily===0&&state.career.bonus===0,'self');closeDialog();
reset();state.career.level=5;state.day=4;state.career.cash=10000;careerAction('hire','0');careerAction('hire','1');addTicket('printer',0);addTicket('mouse',1);addTicket('queue',4);advance(1);const jobs=state.career.staff.map(w=>w.job.n);check(jobs[0]!==jobs[1]&&jobs.includes(3),'urgent queue and unique staff');state.sel=jobs[1];act('fix',open().slot);check(assigned(state.sel)<0,'yield');advance(10);finishJob();closeDialog();advance(3);check(state.solved===3&&state.career.delegated===2&&staffBill()===900,'parallel staff and first-line speed bonus');
reset();state.career.points=18;for(let i=0;i<6;i++)for(let r=1;r<=3;r++)careerAction('learn',i);state.career.cash=50000;for(let i=0;i<4;i++)careerAction('buy',i);check(duration('choice')===4&&duration('mouse')===1&&testTime()===2&&askTime()===2&&opTime('mount')===1&&mugBenefit()===28,'modifier math');
reset();state.day=2;state.career.cash=1800;careerAction('hire',0);addTicket('cycle',2);jump();jump();check(state.career.delegated===1&&state.solved===1,'printer reboot');return true})()`);console.log('progress, team, batch OK',shared);
await ev(`(()=>{
function check(test,label){if(!test)throw Error(label)}
state=init();state.next=550;state.scripted=false;tab='tickets';
for(const id of regularCases()){
 const variants=new Set();
 for(let n=0;n<2;n++){
  addTicket(id,3);const q=open();const text=messageOf(q);
  check(text&&replyOf(q)&&state.history[0].body.includes(text),'log '+id);
  check(executeLine('ticket '+q.n).includes(text),'terminal '+id);
  check(messageOf(JSON.parse(JSON.stringify(q)))===text,'save '+id);
  variants.add(text);state.queue=[];
 }
 check(variants.size===2,'variants '+id)
}
check(new Set(people.map((p,who)=>followUp({who,id:'dns'}))).size===30,'reminders');
state=init();state.day=5;state.next=550;state.scripted=false;
const c=state.career;c.level=5;c.cash=10000;
careerAction('hire',0);careerAction('hire',1);
check(c.cash===5200&&available()===900,'hire source');
addTicket('mic',2);addTicket('pdf',3);advance(1);check(available()===0&&staffBill()===900,'reserve');
advance(11);check(c.teamBonus===200&&c.bonus===0&&c.daily===16&&available()===200,'two helpers');
grantXP([{id:'mouse'}]);check(c.bonus===100&&available()===200,'own bonus');
payroll();payroll();check(c.cash===15050&&c.slip.weekend===6000&&c.fund===200,'pay once');
nextPayroll();state.day++;addTicket('zoom',2);advance(1);
check(staffBill()===0&&assigned(open().n)===-1&&nextEvent()[0]>state.min+1,'low funds');
careerAction('refill',700);careerAction('refill',700);check(c.cash===14350&&available()===900,'transfer once');
open().self=true;advance(12);check(!open()&&c.teamBonus===0&&c.daily===0&&available()===550,'no farming');
check(payroll().fund===550&&c.slip.topUp===700,'carry');
nextPayroll();state.day++;check(payroll().fund===550&&c.slip.bill===0,'idle');
state=init();state.day=4;state.career.cash=2100;state.career.bonus=300;
delete state.career.fund;state.career.staff=[{on:true,worked:true,job:null}];
localStorage.removeItem(key);localStorage.setItem('adminskaya-v05',JSON.stringify(state))
})()`);
await p.reload();
assert(await ev('state.day===4&&state.career.cash===2100&&available()===1550&&state.career.bonus===300'));
await ev('state.career.fund-=1000;update()');await click('tab:career');await click('pane:staff');await click('refill:350');
await p.reload();assert(await ev('available()===900&&state.career.cash===1750&&state.career.staff[0].closed===0'));
await click('tab:tickets');await click('catalog');await click('challenge:mic');
assert(await ev('open().id==="mic"&&messageOf(open()).includes("капучино")'));
await click('ask');assert((await p.locator('.report').first().textContent()).includes('камере'));
console.log(channel,'migration, budget, 47 paired stories OK');
assert.deepEqual(errors,[]);console.log(channel,'PASS')
}finally{await b.close()}
}
(async()=>{for(const ch of ['chrome','msedge'])await test(ch)})().catch(e=>{console.error(e);process.exitCode=1})

