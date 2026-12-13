const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
async function run(channel){
 const browser=await chromium.launch({channel,headless:true,args:['--disable-gpu']});
 try{
  const p=await browser.newPage({offline:true,viewport:{width:1366,height:768}});
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  await p.goto(pathToFileURL(resolve(__dirname,'Adminskaya.html')).href);
  await p.evaluate(()=>{
   const ok=(value,message)=>{if(!value)throw Error(message)};
   function setup(companies=1,roles=[]){
    if(dlg.open)dlg.close();
    state=init();state.day=17;state.next=550;state.scripted=false;state.contracts=Array.from({length:companies},()=>contract());
    Object.assign(state.career,{level:25,fund:10000,skills:[3,3,3,3,3,3],staff:roles.map(role=>({role,xp:210,zone:-1,on:true,todayXP:0,policy:2,job:null,closed:0,earned:0}))});
    initGroup();defense.init();state.defense.dayWave=5;tab='tickets';state.filterSite=-1;mode='main';update()
   }
   for(const [id,expected] of [['linux',26],['deploy',15],['walfull',19],['tx',14],['tls',14]]){
    setup(3);switchSite(1);addTicket(id,31);state.sel=state.num;
    for(const cmd of labs[id].steps){
     const q=open(),host=labTarget(q),shown=opMinutes(cmd,host);
     runOp(cmd,host);
     ok(state.job.len===shown,cmd+' duration');
     advance(state.job.left);finishJob();if(dlg.open)closeDialog()
    }
    ok(state.min===expected&&!state.queue.length&&!state.late,id+' remote repair')
   }
   setup();addTicket('mic',0);const q=open();q.limit=duration('choice');
   act('fix',q.slot);jump();
   ok(!state.late&&state.solved===1,'on time at exact deadline');
   setup(3,[0,1]);addTicket('linux',1);advance(1);
   ok(activeFor(open())===1&&staffBill()===550,'specialist first');
   const expected=remainingMinutes(open(),1);
   ok(nextEvent()[0]>state.min+expected,'automatic steps stay in background');
   advance(expected);ok(!open()&&state.career.daily===4&&state.career.teamBonus===200,'delegated income');
   setup(1,[0]);addTicket('printer',1);addTicket('mouse',2);
   state.queue[1].limit=stepMinutes(state.queue[1],0);
   advance(1);ok(assigned(2)===0,'least slack first');advance(state.queue[1].limit-1);
   ok(!state.late&&!ticketByNo(2),'on time staff');
   setup();newLab('mic');ok(open().training&&bonusStatus().total===0,'practice excluded');
   act('fix',open().slot);jump();
   ok(state.solved===0&&state.career.daily===20&&!state.career.bonus&&!state.contracts[0].solved,'practice pays XP only');
   setup(3);nextDay();
   ok(state.rooms.length===3&&state.rooms.every(r=>r.active&&r.plan),'all rooms scheduled');
   setup();addTicket('restorefile',0);tab='network';focus='s7';noc.nodes();render();
   const menu=document.querySelector('details.operations');
   menu.open=true;menu.querySelector('summary').focus();render();
   ok(document.querySelector('details.operations').open&&document.activeElement.tagName==='SUMMARY','inspection stays open');
   const windows=state.l3Windows;
   ok(windows.length===3&&windows.every((t,i)=>Math.abs(t-100-i*150)<=15),'stable L3 windows');
   save()
  });
  await p.reload();
  await p.evaluate(()=>{language='en';localShell();tab='terminal';update()});
  for(const cmd of ['ssh root@192.0.2.17','run recoverfile','wait']){
   await p.locator('#cmdline').fill(cmd);await p.locator('#cmdline').press('Enter')
  }
  const lines=await p.locator('#transcript').innerText();
  assert.match(lines,/Estimate.xlsx/);
  const contrast=await p.locator('.consoleBox').evaluate(box=>{
   const luminance=rgb=>rgb.match(/\d+/g).slice(0,3).reduce((sum,c,i)=>{
    const x=c/255;
    return sum+[0.2126,0.7152,0.0722][i]*(x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4)
   },0);
   const bg=luminance(getComputedStyle(box).backgroundColor);
   return Math.min(...[...box.querySelectorAll('#transcript pre')].map(el=>(luminance(getComputedStyle(el).color)+0.05)/(bg+0.05)))
  });
  assert(contrast>=4.5,'terminal output contrast');
  assert.doesNotMatch(lines,/[а-яё]/i);
  assert.deepEqual(errors,[]);console.log(channel,'v1.4 balance, scheduling, training, UI and EN terminal PASS')
 }finally{await browser.close()}
}
(async()=>{for(const channel of ['chrome','msedge'])await run(channel)})().catch(err=>{console.error(err);process.exitCode=1});
