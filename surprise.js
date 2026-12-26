// Kink Jar by ANXI · Personal use · See LICENSE.md
// Run ONE controller in the trusted host, outside the jar's transient view.
"use strict";
function createJarSurprise(host, clock = globalThis) {
  const minute = 60000, now = () => clock.Date.now();
  let active = null, error = "";
  function live(s) {
    if (!s || s !== active) return false;
    try {
      if (now() < s.until && host.pairId() === s.pair &&
          host.provider === s.provider && host.authorized(s.pair) === true) return true;
    } catch {}
    stop();
    return false;
  }
  function stop() {
    const s = active;
    active = null;
    if (!s) return;
    clock.clearTimeout(s.timer);
    clock.clearTimeout(s.deadline);
    s.note = null;
    s.controller.abort();
    s.unsubscribe?.();
  }
  function schedule(s, delay) {
    if (live(s) && now()+delay < s.until)
      s.timer=clock.setTimeout(()=>check(s),delay);
  }
  async function check(s) {
    if(!live(s))return;
    const signal=AbortSignal.any([s.controller.signal,AbortSignal.timeout(60000)]);
    try {
      const rows=await host.recentPrivate({pair:s.pair,since:now()-1440*minute,limit:8,signal});
      if(!live(s)||signal.aborted)return;
      if(!Array.isArray(rows)||rows.some(m=>!m || m.pair!==s.pair || m.private!==true || m.group===true)) {
        stop();error="scope";return;
      }
      const messages=rows.filter(m=>Number.isFinite(m.at)&&m.at>=now()-1440*minute&&m.at<=now()&&
        ['user','assistant'].includes(m.role)&&typeof m.text==="string"&&m.text.trim()&&!m.system&&!m.hidden)
        .sort((a,b)=>a.at-b.at).slice(-8);
      if(!messages.length)return;
      const stamp=JSON.stringify(messages.map(m=>[m.id,m.at,m.role,m.text.slice(0,650)]));
      if(stamp===s.last)return;
      s.last=stamp;
      s.note=null;
      const data={...s.plan,chat:messages.map(m=>m.role+": "+m.text.slice(0,650))};
      if(JSON.stringify(data).length>24000)throw Error();
      const {picks}=await host.rank(structuredClone(data),{signal,pair:s.pair});
      if(!live(s)||signal.aborted)return;
      if(!Array.isArray(picks)||picks.length>2||new Set(picks).size!==picks.length||
        picks.some(n=>!Number.isInteger(n)||n<1||n>data.candidates.length))throw Error();
      error="";
      if(!picks.length)return;
      const content=[data.theme,data.wish,...picks.map(n=>{
        const c=data.candidates[n-1];return [c.title,c.body].filter(Boolean).join(" · ");
      })].filter(Boolean);
      if(!content.length)return;
      s.note={expires:Math.min(s.until,now()+30*minute),text:
        (data.language==="中文"?"这是可选的约会灵感。合适时用你自己的方式自然带出，也可以跳过。尊重当下的意愿，不必念出纸条。":"Optional inspiration. Improvise in your own voice if appropriate or skip it. Respect current boundaries. No need to quote the note.")+"\n"+content.join("\n")};
    }catch{if(live(s))error="unavailable"}
    finally{schedule(s,6*minute)}
  }
  function start(plan,grant){
    if(grant?.read!==true||grant.rank!==true||grant.deliver!==true||
       !grant.pair||grant.pair!==host.pairId()||!host.provider||host.provider!==grant.provider||
       host.authorized(grant.pair)!==true||!Array.isArray(plan.candidates)||!plan.candidates.length) throw Error("permission");
    const clean=v=>typeof v==="string"?v:"";
    const candidates=plan.candidates.map((c,i)=>{
      const item={number:i+1,category:clean(c.category),title:clean(c.title),body:clean(c.body)};
      if(grant.preferences===true&&Array.isArray(c.preferences))item.preferences=c.preferences.slice(0,2).map(v=>clean(v).slice(0,180));
      return item;
    });
    stop();error="";
    const s=active={until:now()+240*minute,pair:grant.pair,provider:grant.provider,
      plan:{language:clean(plan.language),theme:clean(plan.theme),wish:clean(plan.wish),style:clean(plan.style),candidates},
      last:null,note:null,controller:new AbortController()};
    try{
      s.unsubscribe=host.onInvalidate(()=>{if(active===s)stop()});
      if(!live(s))throw Error("scope");
      s.deadline=clock.setTimeout(()=>{if(active===s)stop()},240*minute);
      schedule(s,minute);
    }catch(e){stop();throw e}
  }
  // Call only when assembling a real private reply, never on preview or token counts.
  function take({pair,private:isPrivate,realReply,group=false}={}){
    const s=active;
    if(!live(s)||pair!==s.pair||isPrivate!==true||group||realReply!==true||!s.note)return null;
    const note=s.note;s.note=null;
    return now()<note.expires?note.text:null;
  }
  return {start,stop,take,status:()=>({until:live(active)?active.until:0,error})};
}
if(typeof module!=="undefined")module.exports=createJarSurprise;
// Kink Jar by ANXI · Personal use · See LICENSE.md
function mountJarSurprise(slot,host,L,input,pair,stopManual) {
  const service=host?.surprise;
  const box=document.createElement("details");
  box.id="surprise";
  box.innerHTML=`<summary>${L("惊喜模式 · 自动递给伴侣","Surprise · private delivery")}</summary><p id="surpriseInfo"></p>`;
  slot.before(box);
  const info=box.querySelector("p");
  if(!service || !host.provider || !pair){
    info.textContent=L("需要酒馆或小手机的宿主适配。独立网页无法读取其他应用的私聊，也不能自动递送。请把 Kink-Jar.txt 交给编程助手获取源码。","Requires a host integration. This standalone page cannot access other apps or deliver notes. Give Kink-Jar.txt to a coding assistant to fetch the source.");
    return;
  }
  const provider=host.provider;
  box.insertAdjacentHTML("beforeend",`
    <fieldset>
      <label><input type="checkbox" id="grantRead"> ${L("允许读取此一对一会话近 24 小时最多 8 条，每条最多 650 字。","Allow up to 8 private messages from the last day, 650 characters each.")}</label>
      <label><input type="checkbox" id="grantRank"> ${L("允许所示模型处理这些消息、主题、感受、挑选偏好及勾选的候选，可能收费。","Allow the indicated model to rank selected ideas using these messages, theme, wishes and style. Charges may apply.")}</label>
      <label><input type="checkbox" id="grantDeliver"> ${L("自动把灵感交给此伴侣的下一次回复。无需逐条预览，不代我发送消息。","Privately pass inspiration to this companion’s next reply without per-note review. Never send as me.")}</label>
    </fieldset>
    <p>${L("仅使用开启时的选择，不含日记、手填聊天或双方偏好摘录。约 1 分钟后首次检查，此后约每 6 分钟检查变化。宿主运行期间可离开罐子，最长 4 小时。改选请先停止。","Uses a snapshot of your choices. No diaries, typed chat or preference excerpts. First check in 1 minute, then about every 6 minutes for up to 4 hours while the host runs. Stop before changing the plan.")}</p>
    <button class="primary" id="startSurprise">${L("本轮开启惊喜","Start surprise")}</button>
    <button class="chip" id="endSurprise">${L("停止并撤掉未用纸条","Stop & discard pending note")}</button>
    <p role="status"></p>`);
  const get=s=>box.querySelector(s),status=get('[role=status]'),start=get('#startSurprise'),end=get('#endSurprise');
  const checks=[...box.querySelectorAll('input')];
  const name=host.pairLabel?.()||L("当前私聊","Current private chat");
  info.textContent=name+" · "+provider;
  function render(){
    const {until,error}=service.status();
    start.hidden=!!until;end.hidden=!until;get('fieldset').hidden=!!until;
    status.textContent=until?L("惊喜已开启，截止 ","Active until ")+new Date(until).toLocaleTimeString()+
      (error?L(" · 本轮未完成"," · Check failed"):""):error?L("授权或会话变化，请重新检查。","Check the conversation and permissions."):"";
    if(until)box.open=true;
    slot.hidden=!!until;
  }
  render();
  const monitor=setInterval(()=>{
    if(!box.isConnected){clearInterval(monitor);return}
    if(end.hidden===Boolean(service.status().until))render()
  },3000);
  box.ontoggle=()=>{if(box.open)render()};
  start.onclick=()=>{
    const plan=input();
    if(!checks.every(c=>c.checked)||!plan.candidates.length){status.textContent=L("请选好候选并确认以上三项。","Choose ideas and confirm all three permissions.");return}
    try{
      stopManual();
      service.start(plan,{read:true,rank:true,deliver:true,pair,provider,preferences:false});
      checks.forEach(c=>c.checked=false);render()
    }catch{status.textContent=L("未开启。请重新核对当前伴侣及授权。","Not started. Verify the active companion and permissions.")}
  };
  end.onclick=()=>{service.stop();render();status.textContent=L("已停止。已处理的信息无法撤回。","Stopped. Processed data cannot be recalled.")};
}
