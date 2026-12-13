const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']});
 try{
 const p=await b.newPage({offline:true});
 p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>console.error(e));await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'Adminskaya.html')).href);
 const results=await p.evaluate(()=>{
 const runs={};
 for(const level of [1,6,13,19,25,40]){
 let result=[];
 for(let seed=1;seed<=5;seed++){
 let x=seed; Math.random=()=> (x=x*16807%2147483647)/2147483647;
 state=init();state.day=7;state.scripted=false;state.stress=0;state.next=ticketInterval(38);
 Object.assign(state.career,{level,fund:30000,skills:[3,3,3,3,3,3],items:[0,1,2,3],staff:[0,1].map(()=>({on:true,xp:210,todayXP:0,policy:2,job:null,closed:0}))});
 defense.init();const g=state.defense;g.auto=true;g.slots=g.slots.map((_,i)=>({level:5,paid:900,cd:0,kind:[1,0,1,2,2,5,4,3,5,5][i],branch:1}));
 let max=0;
 for(let j=0;j<540&&!state.burst;j++){advance(1);max=Math.max(max,state.stress);state.career.level=level}
 result.push([state.num,state.solved,Math.round(max),g.leaks,state.min]);
 }
 runs[level]=result
 }
 return runs
 });
 console.log('Level · [tickets, solved, peak stress, leaks, minutes]');console.log(results);
 assert.deepEqual(results[25],results[40]);
 assert(results[25].every(([n,done,stress,leaks,min])=>n===done&&stress>=70&&min===540&&!leaks));}finally{await b.close()}
})()
