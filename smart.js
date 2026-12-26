// Kink Jar by ANXI · Personal use · See LICENSE.md
"use strict";
let stopJarSession=()=>{};
function mountSmart({root,L,readSelection,paper}){
  const bridge=window.jarBridge;
  const host=window.jarHost;
  const $=id=>root.querySelector("#"+id);
  const slot=document.createElement("details");
  slot.id="smart";
  slot.innerHTML=`<summary>${L("智能陪伴","Smart companion")} · ${bridge?L("API 已配置","API configured"):L("可离线试用","Offline demo")}</summary>
    <p id="provider"></p>
    <p>${L("先在上面勾选候选。模型帮你挑选，伴侣接住你的灵感。你可以先看纸条，再决定发不发。","Select candidates above. A model picks ideas. You review the note and choose whether to share it with your companion.")}</p>
    <label>${L("这会儿聊到哪了？（可选）","What’s happening now? (optional)")}
    <textarea id="moment" maxlength="5300" rows="3" placeholder="${L('只写愿意分享的部分，每行一句，取最后 8 行','Share only what you choose. Last 8 lines.')}" autocomplete="off"></textarea></label>
    <label>${L("挑选偏好（可选）","Selection style (optional)")}<input id="styleHint" maxlength="400" placeholder="${L('例如，选一点能自然接上话的反差感','For example, a playful surprise')}"></label>
    <label><input id="prefsOpt" type="checkbox"> ${L("附上所选条目的双方偏好摘录，仅供挑选","Include preference excerpts for ranking only")}</label>
    <label id="hostOpt" hidden><input id="useHost" type="checkbox"> ${L("读取已授权的当前私聊，取代手填内容","Use authorized private chat instead of typed context")}</label>
    <details><summary>${L("查看本次候选和上下文","Inspect input")}</summary><pre id="requestData"></pre></details>
    <p>${L("单次推荐可留空上下文。限时模式首次约 1 分钟后检查，此后约每 6 分钟一次，只有上下文非空且变化才推荐。最长 4 小时，切页或关闭即停。","One-off picks need no context. Timed mode checks after 1 minute, then every 6 minutes for up to 4 hours. Only new nonempty context triggers a pick. Leaving this view stops it.")}</p>
    <label id="consentRow" hidden><input type="checkbox" id="consent"> ${L("同意将上列内容及后续更新的上下文交给所示模型，可能按次收费。不含日记。","Allow the shown model to process these fields and updated context. Calls may cost money. Diaries excluded.")}</label>
    <div class="smartButtons"><button class="primary" id="once"></button><button class="chip" id="startTimed"></button><button id="stopTimed" class="chip" hidden>${L("停止并清空推荐","Stop & clear")}</button></div>
    <p role="status" id="smartStatus"></p><div id="selectedIdeas" hidden><strong></strong><p></p><button class="primary" id="reviewSmart">${L("预览给伴侣的纸条","Preview companion note")}</button></div>`;
  root.querySelector(".tm-paper").after(slot);
  $("provider").textContent=bridge?bridge.provider+" · "+bridge.model+" · "+L("调用可能收费。","Calls may cost money."):L("本地演示 · 按关键词试选，不联网。真实推荐需要自接 API，见包内「开始使用.md」。","Local keyword demo only. For model recommendations, configure your own API as described in the setup guide.");
  $("once").textContent=bridge?L("推荐一次","Pick once"):L("演示一次","Try demo");
  $("startTimed").textContent=bridge?L("开启限时陪伴","Start timed session"):L("限时演示","Timed demo");
  $("consentRow").hidden=!bridge;
  const integrated=typeof host?.recentPrivate==="function" && typeof host?.pairId==="function";
  $("hostOpt").hidden=!integrated;
  const minute=60000;
  let until=0,tick,expiry,deadline,ctrl,last="",generation=0,preview="",expires=0;
  const status=s=>$("smartStatus").textContent=s;
  const lines=()=> $("moment").value.split(/\n/).map(x=>x.trim()).filter(Boolean).slice(-8).map(x=>x.slice(0,650));
  function input(){
    const {theme,wish,chosen}=readSelection();
    return {language:L("中文","English"),theme,wish,style:$("styleHint").value,
      candidates:chosen.map((item,i)=>{
        const c={number:i+1,category:item.category,title:item.title,body:item.body};
        if($("prefsOpt").checked)c.preferences=["用户","AI"].map(a=>String(item.feedback?.[a]?.note||"").slice(0,180));
        return c;
      }),chat:$("useHost").checked?[]:lines()};
  }
  function inspect(){
    $("requestData").textContent=JSON.stringify(input(),null,2)+($("useHost").checked?L("\n调用时加上当天私聊，最多 8 条，每条最多 650 字。","\nPlus up to 8 private messages from the last day, 650 characters each."):"")
  }
  function clear(){
    clearTimeout(expiry);preview="";expires=0;$("selectedIdeas").hidden=true;
    $("selectedIdeas").querySelector("strong").textContent="";
    $("selectedIdeas").querySelector("p").textContent="";
  }
  function stop(){
    generation++;ctrl?.abort();clearTimeout(tick);clearTimeout(deadline);clear();until=0;last="";
    $("once").disabled=$("startTimed").disabled=false;$("stopTimed").hidden=true;
    $("consent").checked=false;status("")
  }
  stopJarSession=()=>{stop();stopJarSession=()=>{}};
  $("stopTimed").onclick=()=>{stop();status(L("已停止。已发出的请求无法撤回。","Stopped. Sent requests cannot be recalled."))};
  const pair=integrated?host.pairId():null;
  const validPair=()=>!$("useHost").checked||(pair&&pair===host.pairId());
  function reset(){stop();inspect()}
  function onEdit(e){
    if(e.target===$("consent")){if(!e.target.checked)stop();return}
    if(e.target===$("moment")&&until){generation++;ctrl?.abort();clear();inspect();status(L("内容已更新，等待下一次检查。","Updated. Waiting for next check."));schedule();return}
    if(e.target===$("useHost"))$("moment").disabled=e.target.checked;
    reset()
  }
  slot.addEventListener("input",onEdit);
  root.querySelector(".tm-paper").addEventListener("input",onEdit);
  root.querySelector("#themePick").addEventListener("change",reset);
  root.querySelector("#roll").addEventListener("click",reset);
  inspect();
  function schedule(){
    clearTimeout(tick);
    if(until>Date.now())tick=setTimeout(()=>run(true),6*minute);
  }
  async function run(timed){
    if(!slot.isConnected||!validPair()||(timed&&Date.now()>=until)){stop();return}
    const version=++generation;
    const live=()=>slot.isConnected&&version===generation&&validPair()&&(!timed||Date.now()<until);
    ctrl=new AbortController();
    try{
      const data=input();
      if($("useHost").checked){
        const messages=await host.recentPrivate({pair,limit:8,since:Date.now()-86400000,signal:ctrl.signal});
        if(!live())return;
        data.chat=messages.filter(m=>m.pair===pair&&m.private===true&&m.at>=Date.now()-86400000&&m.at<=Date.now()&&typeof m.text==="string"&&m.text.trim()).slice(-8).map(m=>m.text.slice(0,650));
      }
      const stamp=JSON.stringify(data.chat);
      if(timed&&(!data.chat.length||last===stamp)){status(L("没有新内容，未调用模型。","No new context. No call."));return}
      if(!live())return;
      if(JSON.stringify(data).length>24000)throw Error();
      last=stamp;clear();
      let result;
      if(bridge){
        if(!$("consent").checked)throw Error();
        status(L("正在挑选…","Choosing…"));
        const response=await fetch("/pick",{method:"POST",redirect:"error",signal:ctrl.signal,
          headers:{"Content-Type":"application/json","X-Jar-Session":bridge.secret},body:JSON.stringify(data)});
        if(!response.ok)throw Error();
        result=await response.json()
      }else{
        const query=[data.wish,...data.chat,data.style].join(" ").toLowerCase();
        const best=data.candidates.find(c=>c.title&&query.includes(c.title.toLowerCase()));
        result={picks:[(best||data.candidates[0]).number],reason:best?L("演示 · 标题出现在本轮内容中。","Demo · A matching title."):L("演示 · 暂无标题匹配，展示首项。","Demo · No match. Showing first idea.")}
      }
      if(!live())return;
      const picks=result.picks.map(i=>data.candidates[i-1]);
      if(!picks.length){status(L("这次没有合适的候选。","No match this time."));return}
      preview=[L("这次想让你带我玩。顺着现在的气氛挑个开场，也可以换个方向，给我留点接话的空间。","Take the lead this time. Use these ideas or improvise, and leave me room to respond."),data.theme,data.wish,...picks.map(c=>[c.title,c.body].filter(Boolean).join(" · "))].filter(Boolean).join("\n");
      const card=$("selectedIdeas");card.hidden=false;
      card.querySelector("strong").textContent=picks.map(c=>c.title||c.body?.slice(0,35)).join(" · ");
      card.querySelector("p").textContent=result.reason;
      expires=Math.min(Date.now()+(timed?30:15)*minute,until||Infinity);
      expiry=setTimeout(clear,expires-Date.now());
      status(L("推荐保留至 ","Available until ")+new Date(expires).toLocaleTimeString()+L("，未发给伴侣。",". Not sent."))
    }catch{
      if(live())status(L("推荐未完成，请核对模型、连接、候选长度和返回格式。不会自动重试同一段内容。","Check model, connection, input length and response format. No automatic retry for this context."))
    }finally{
      if(version===generation){
        if(!live())stop();
        else if(timed)schedule();
        else{$("once").disabled=$("startTimed").disabled=false;$("stopTimed").hidden=!preview;$("consent").checked=false}
      }
    }
  }
  $("reviewSmart").onclick=()=>{if(preview&&Date.now()<expires&&validPair())paper(preview);else stop()};
  function start(timed){
    if(!validPair())return status(L("请重新确认当前私聊授权。","Check the current chat permission."));
    if(!input().candidates.length)return status(L("先勾选至少一个候选元素。","Select at least one idea."));
    if(bridge&&!$("consent").checked)return status(L("请先核对模型与数据并勾选同意。","Review data and confirm first."));
    clear();$("once").disabled=$("startTimed").disabled=true;$("stopTimed").hidden=false;
    if(!timed)return run(false);
    until=Date.now()+240*minute;last="";
    status(L("已开启，约一分钟后首次检查，截止 ","First check in one minute. Ends ")+new Date(until).toLocaleTimeString());
    deadline=setTimeout(stop,240*minute);tick=setTimeout(()=>run(true),minute);
  }
  mountJarSurprise(slot,host,L,input,pair,stop);
  $("once").onclick=()=>start(false);$("startTimed").onclick=()=>start(true)
}
addEventListener("pagehide",()=>stopJarSession());
