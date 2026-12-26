// Kink Jar by ANXI · Run with node surprise-test.cjs. Fictional data, no network.
const create=require("./surprise.js"),assert=require("node:assert/strict");
let time=90000000,jobs=new Set();
const clock={Date:{now:()=>time},setTimeout(fn,delay){const j={at:time+delay,fn};jobs.add(j);return j},clearTimeout(j){jobs.delete(j)}};
async function advance(n){
 const end=time+n*60000;
 for(;;){
  const job=[...jobs].sort((a,b)=>a.at-b.at)[0];
  if(!job||job.at>end)break;
  time=job.at;jobs.delete(job);await job.fn();
 }
 time=end;
}
let pair="ballroom",counter=0,invalidate,rows=[],allow=true;
function fresh(){rows.push({pair,private:true,role:"user",id:rows.length+1,at:time,text:"private fixture "+rows.length})}
const host={
 provider:"test",pairId:()=>pair,authorized:()=>allow,
 onInvalidate(fn){invalidate=fn;return ()=>{invalidate=null}},
 recentPrivate:async()=>rows,
 async rank(data){
   counter++;assert(data.chat.length<=8);assert(!JSON.stringify(data).includes("EXCLUDE"));return {picks:[1],reason:"never shown"}
 }
};
const s=create(host,clock),plan={language:"中文",wish:"期待",candidates:[{title:"露台",body:"猜身份",preferences:["EXCLUDE"]}],diary:"EXCLUDE"};
const grant={read:true,rank:true,deliver:true,pair,provider:"test"},event={pair,private:true,realReply:true};
(async()=>{
 for(const k of ["read","rank","deliver"])assert.throws(()=>s.start(plan,{...grant,[k]:false}));
 for(let i=0;i<12;i++)fresh();
 rows.push({pair,private:true,role:"system",at:time,text:"EXCLUDE"},{pair,private:true,role:"user",at:0,text:"EXCLUDE"});
 s.start(plan,grant);await advance(1);assert.equal(counter,1);
 for(const e of [{group:true},{private:false},{pair:"other"},{realReply:false}])assert.equal(s.take({...event,...e}),null);
 let text=s.take(event);assert(text.includes("露台")&&!/never shown|private fixture|EXCLUDE/.test(text));
 assert.equal(s.take(event),null);
 await advance(6);assert.equal(counter,1);
 fresh();await advance(6);assert.equal(counter,2);await advance(31);assert.equal(s.take(event),null);
 fresh();await advance(6);invalidate();assert.equal(s.take(event),null);
 s.start(plan,grant);await advance(1);allow=false;assert.equal(s.take(event),null);allow=true;
 s.start(plan,grant);rows.push({pair:"other",private:true});await advance(1);assert(!s.status().until);rows.pop();
 s.start(plan,grant);await advance(240);assert(!s.status().until);assert.equal(s.take(event),null);
 host.rank=async()=>{s.stop();return {picks:[1]}};
 s.start(plan,grant);await advance(1);assert.equal(s.take(event),null);
 host.rank=async()=>{pair="another";return {picks:[1]}};
 s.start(plan,grant);await advance(1);assert.equal(s.take(event),null);assert(!s.status().until);
 pair="ballroom";host.rank=async()=>({picks:[99]});s.start(plan,grant);await advance(1);assert.equal(s.take(event),null);s.stop();
 assert.equal(jobs.size,0);console.log("PASS: permissions, context bounds, one-shot delivery, deduplication, expiry, revocation, isolation, stop, invalid picks");
})().catch(e=>{console.error(e);process.exitCode=1});
