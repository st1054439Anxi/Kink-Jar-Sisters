"use strict";
function masquerade(L,uid,db) {
  const names=[
    ["舞厅","Ballroom","乐队开始演奏，灯光暗下来。人群给两位陌生人让出了一支舞的位置。","The lights dim. The crowd makes room for two strangers on the dance floor."],
    ["猜身份","Guess identities","轮流给一条关于自己的线索。猜错的人要回答对方一个问题，猜对了才能摘下面具。","Trade clues about yourselves. A wrong guess costs an answer to a question. A right one earns the unmasking."],
    ["羽毛面具","Feather mask","一枚藏在面具边缘的小小金扣，或许有人认得它。","Someone might recognize the tiny gold clasp on the edge of this mask."],
    ["露台","Terrace","隔着一道玻璃门，舞曲变得很轻。这里刚好能听清两个人的悄悄话。","Music fades behind the glass doors. Out here, whispers carry."],
    ["交换秘密","Trade secrets","各说一个只有对方才知道的细节，看看谁先忍不住叫出对方的名字。","Each share a detail only the other would know. Who will say the other’s name first?"],
    ["密封的邀请函","Sealed invitation","蜡封还完好，信封背面有一行熟悉的字迹。约定午夜才能拆开。","The seal is intact, the handwriting familiar. You agreed to open it at midnight."]
  ];
  const title=L("假面舞会","Masquerade");
  const plays=names.map(([cn,en,body,text],i)=>({
    id:uid(),title:L(cn,en),body:L(body,text),category:["场景","玩法","道具"][i%3],
    date:new Date().toLocaleDateString("sv-SE"),tags:[title],feedback:{}
  }));
  const active=Psy.active(db);
  const sets=[["陌生人的邀约","A stranger’s invitation",["好奇心","期待感"]],["心照不宣的秘密","An unspoken secret",["专属感","反差感"]]]
    .map(([cn,en,keys],i)=>({id:uid(),name:L(cn,en),ids:plays.slice(i*3,i*3+3).map(x=>x.id),
      types:keys.map(k=>active.find(t=>t.id==="psy:"+k && t.name===k)?.id).filter(Boolean)}));
  const theme={id:uid(),template:"masquerade-v1",name:title,sets,tags:[],collectionIds:["styles:rp"],feedback:{},
    note:L("午夜钟响之前，谁都不能透露自己的身份。即使一眼就认出了彼此，也请装作第一次见面。","No names until midnight. Even if you recognize each other at first sight, pretend you’ve never met.")};
  return {plays,themes:[theme],diaries:[],trash:[],psychology:db.psychology,collectionGroups:db.collectionGroups};
}

/*! Kink Jar · First Invitation © 2026 ANXI. Keep credit. No unauthorized commercial use or false authorship. See LICENSE.md and AGENTS.md. */
function firstInvitation({L,esc,sample,draw,close,direct,existing,local,psyName,picker,chooseLanguage}) {
  let started=false;
  const theme=sample.themes[0],root=document.querySelector("#view");
  const $=s=>root.querySelector(s);
  let pick=0,busy=false;
  // Keep tour choices separate from the two presets saved on import.
  const trial=theme.sets.map(s=>s.types.slice());
  const wishes=()=>trial[pick].map(id=>Psy.active(sample).find(t=>t.id===id)).filter(Boolean).map(psyName).join(" · ");
  function back(fn){
    $(".iv-top").insertAdjacentHTML("afterbegin",button("ivBack",L("‹ 上一步","‹ Back"),"chip"));
    $("#ivBack").onclick=()=>{if(!busy)fn();};
  }
  const examples=[
    [L("我喜欢已经认出对方，却还要忍住不笑的那几秒。","I like trying not to laugh when I already know who it is."),L("我会故意露出一点破绽，看看你什么时候发现。","I’d leave a little clue to see when you notice.")],
    [L("我喜欢一句只有我们俩能听懂的暗号。","I like a code only the two of us understand."),L("我想把第一次见面时记住的小事说给你听。","I’d tell you one tiny thing I remember from our first meeting.")]];
  const feelings=()=>Psy.active(sample).filter(t=>theme.sets[pick].types.includes(t.id)).map(psyName).join(" · ");
  const action=sampleIndex=>sample.plays[sampleIndex*3+1];
  const button=(id,text,css="primary")=>'<button type="button" class="'+css+'" id="'+id+'">'+text+'</button>';
  function page(step,title,tip,body="",next="",fn=null) {
    root.innerHTML=`<section class="invitation">
      <div class="iv-top"><small>${step ? "✦　0"+step+" / 04" : "KINK JAR　✦"}</small>
      ${button("exitTour",direct?L("返回","Back"):L("跳过引导","Skip tour"),"chip")}</div>
      <h2 tabindex="-1">${title}</h2><p class="iv-tip">${tip}</p>
      <div id="ivStage">${body}</div>
      <div class="iv-actions">${next?button("ivNext",next):""}</div>
      <small id="ivStatus" role="status"></small></section>`;
    if(!step || step===2){
      const tag=document.createElement("span");
      tag.className="iv-style";
      tag.textContent=L("角色扮演 · 示例风格","Roleplay · Sample style");
      if($(".iv-letter")||step===2)$("h2").after(tag);
    }
    if($(".iv-letter")){
      $(".iv-letter").insertAdjacentHTML("afterend",'<p class="iv-guide">'+L("舞会只是其中一种玩法。所有功能的详细说明都在「设置 → 用户指南」。","The ball is just one way to play. See Settings → User guide for all features.")+'</p>');
    }
    $("#exitTour").onclick=()=>finish(false);
    if(fn)$("#ivNext").onclick=fn;
    $("h2").focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  async function finish(keep,completed=false){
    if(busy)return;
    busy=true;
    root.inert=true;
    try{await close(keep,completed?(pick?"terrace":"dance"):null);}
    catch{if($("#ivStatus"))$("#ivStatus").textContent=L("未能保存，请重新打开核对。","Could not save. Reopen to check.");}
    finally{busy=false;root.inert=false;}
  }
  function afterMidnight(){
    const story=pick ? L([
      "露台上起了风。她刚伸手去压裙摆，身后的玻璃门就轻轻响了一声。",
      "「小姐，能陪我找一下袖扣吗？」",
      "她差点笑出声。第一次约会快结束时，她舍不得走，谎称丢了耳环。两个人在路灯下找了好久，直到他伸手碰了碰她的耳垂。",
      "她低头看了看。他的袖扣好端端的，两颗都在。",
      "「丢在哪儿了？」她问。",
      "他朝花园深处指了指，顺手牵住了她。「挺远的。得找一晚上。」"
    ],[
      "A breeze caught her skirt on the terrace. The glass door clicked behind her.",
      "“Miss, would you help me find a cufflink?”",
      "She nearly laughed. On their first date, unwilling to go home, she’d invented a lost earring. They searched under the streetlights until he reached up and touched her earlobe.",
      "She glanced down. Both his cufflinks were right where they belonged.",
      "“Where did you lose it?”",
      "He pointed deep into the garden and slipped his hand into hers. “Quite a way off. Might take us all night.”"
    ]) : L([
      "舞曲刚起，一个戴着羽毛面具的男人朝她伸出手。",
      "「猜猜我是谁。猜对了，我就摘下面具。」",
      "才走了三步，他就踩了她一脚。第四步，又是一下。",
      "「你学了三个月的舞，就为了装得跟我们初见那天一样笨？」",
      "他笑了，摘下面具，俯身凑到她耳边。",
      "「第一脚是装的。」"
    ],[
      "As the music began, a man in a feather mask offered her his hand.",
      "“Guess who I am and I’ll take off the mask.”",
      "Three steps in, he trod on her foot. On the fourth, he did it again.",
      "“Three months of dance lessons just to pretend you’re as clumsy as the day we met?”",
      "He laughed, took off his mask and leaned close to her ear.",
      "“The first one was on purpose.”"
    ]);
    const entry=pick?L("原来他一直知道耳环没丢。今晚风很大，我们把整座花园找了两遍。第二遍是我提的。","He knew about the earring all along. It was so windy tonight. We searched the whole garden twice. The second lap was my idea."):L("我本来打算多猜几次的。可他一笑，我就忍不住喊了他的名字。脚还有点疼，明天换我教他跳。","I meant to keep guessing. Then he laughed and his name just slipped out. My foot still hurts a little. Tomorrow I’ll teach him myself.");
    page(0,pick?L("露台上的风","A breeze on the terrace"):L("第四步","The fourth step"),
      L("纸条上只有几个点子。接下来，是他自己想的。","The note held a few ideas. The rest was his."),
      `<div class="iv-story">${story.map(line=>"<p>"+line+"</p>").join("")}
      <aside><small>✦　${L("她的事后日记 · 故事示例","Her diary · Story sample")}</small>
      <p>${entry}</p><b># ${action(pick).title}　·　${theme.name}</b></aside></div>
      <p class="iv-info">${L("这页日记留在故事里。你们的第一篇，等你来写。","This diary stays in the story. The first entry in your jar is yours to write.")}</p>`,
      L("把邀请函翻到背面　›","Turn the invitation over　›"),()=>cover(true));
    back(()=>preview(true));
  }
  function cover(end=false){
    const recap=direct||end;
    page(0,end?L("下一封，写给你们","Your turn"):direct?L("假面舞会","Masquerade"):L("第一封邀请函","Your first invitation"),
      end?L("收藏后，去「陪伴」选择预设，预览并复制纸条给 AI。","After saving, choose a preset in Companion. Preview and copy the note to your AI."):recap?L("一场舞会，两种开场。要把它们留在罐子里吗？","One ball, two beginnings. Keep them in your jar?"):L("恋爱久了，每次她说「我们试试这个吧」，他都会笑着说好。可偶尔，她也想听他先说一句「跟我来」。","After years together, he still smiled and said yes to every idea she had. Sometimes, though, she wished he’d be the one to say, “Come with me.”"),
      `${recap?"":"<p class=iv-opening>"+L("她写下「想让他再追我一次」，把纸条塞进罐子。第二天，罐口多了一封请柬。","“I want him to court me again,” she wrote, slipping the note into the jar. By morning, an invitation rested on its rim.")+"</p>"}<div class="iv-letter ${end?"iv-back":""}"><div class="iv-mask"></div><small>✦　MASQUERADE　✦</small><h3>${theme.name}</h3><p>${theme.note}</p></div>
      ${recap?theme.sets.map((s,i)=>'<div class="iv-set"><b>'+s.name+'</b><br>'+sample.plays.slice(i*3,i*3+3).map(p=>p.title).join(" · ")+'</div>').join(""):""}
      <p class="iv-info">${recap?(existing?L("这套模板已经收藏过了，不会重复添加。","Already saved. No duplicate will be added."):L("添加 1 个主题、2 套预设和 6 个元素。只保留你亲手写的偏好。","Adds 1 theme, 2 presets and 6 elements. Only preferences you wrote are kept.")+(local?L(" 本地预览刷新后清空。"," Local preview resets on reload."):"")):L("体验约两分钟 · 不读取聊天、不调用模型，也不会给 AI 发消息。","A two-minute tour. No chat access, AI or messages to your AI.")}</p>`,
      recap?(existing?L("返回收藏","Back to collection"):L("✦ 收藏假面舞会","✦ Save masquerade")):L("✦ 开启假面舞会","✦ Enter the ball"),recap?()=>finish(true,end):cards);
    if(!direct){
      $("#exitTour").hidden=true;
      if (!end && !started) chooseLanguage($(".iv-top"));
      if(end)back(afterMidnight);
      $(".iv-actions").insertAdjacentHTML("beforeend",button("solo",end?L("不收藏，结束引导","Finish without saving"):L("我想自己探索","Explore on my own"),"iv-link"));
      $("#solo").onclick=()=>finish(false,end);
    }
  }
  function cards(){
    started=true;
    const row=draw("cards");
    page(1,L("先翻开那本书","Open the book"),L("点亮「主题」牌。一本书里，可以装下好几种场景、玩法和道具。","Tap Themes. A single theme can bring together scenes, activities and props."));
    back(()=>cover());
    $("#ivStage").append(row);
    row.querySelectorAll("button").forEach((b,i)=>{b.disabled=!!i;b.onclick=e=>{e.stopPropagation();presets();};});
  }
  function presets(){
    const editor=draw("sets");
    page(2,theme.name,theme.note,'<p>'+L("试着切换两套预设，看看关联元素怎么变。","Switch presets to see the elements change.")+'</p>',L("看看玩法","Explore the activity"),preferences);
    back(cards);
    $("#ivStage").append(editor);
    if(pick)$('[data-set="1"]').click();
    const update=()=>{
      pick=Number($("[data-set].active").dataset.set);
      $("#selectedNames").insertAdjacentHTML("beforebegin",'<p class="iv-feel">'+esc(feelings()||L("未指定体验","No experience selected"))+'</p>');
      $("#ivNext").textContent=L("打开「","Open “")+action(pick).title+L("」","”");
    };
    editor.addEventListener("click",e=>{if(e.target.closest("[data-set]"))update();});
    update();
  }
  function preferences(){
    const p=action(pick),panel=draw("preference",p);
    page(3,p.title,p.body,'<p>'+L("同一个玩法，喜欢的细节可以不同。试着写一句，或直接继续。","You may like different things. Write a line or just continue.")+'</p>',L("带着预设去陪伴页","Continue to Companion"),()=>{
      const note=$("textarea").value.trim();
      if(note)p.feedback.用户={note,types:[]};
      else delete p.feedback.用户;
      preview();
    });
    back(presets);
    $("#ivStage").append(panel);
    $("textarea").oninput=e=>{p.feedback.用户={note:e.target.value,types:[]};};
    $("textarea").setAttribute("aria-label",L("我的个人偏好","My preferences"));
    $("textarea").placeholder=examples[pick][0];
    panel.insertAdjacentHTML("beforeend",'<p class="iv-set">'+L("AI 的偏好 · 示例","AI’s preference · Example")+'<br>'+examples[pick][1]+'</p><small>'+L("平时可以在详情里邀请 AI 独立补充。这次只用示例。","Invite your AI from the detail page later. This is a sample.")+'</small>');
  }
  function preview(showNote=false){
    const s=theme.sets[pick];
    sample.companion={theme:theme.id,preset:s.id,ids:[]};
    const [panel,review]=draw("session");
    page(4,L("试着递一张纸条","Try a note"),L("这里已经带上你选的预设。编辑后可复制给 AI。","Review and copy your note to your AI."),"",L("预览模拟纸条","Preview a sample note"),()=>{
      const p=action(pick);
      $("#ivBack").onclick=()=>preview();
      $("#ivStage").replaceChildren(review);
      review.hidden=false;
      $("#reason").textContent=L("演示 · 未调用 AI，未发送","Demo · No AI or delivery");
      $("#noteText").textContent=[
        wishes() && L('想体验 · ','Wishes · ')+wishes(),L('主题 · ','Theme · ')+theme.name+" · "+s.name,
        L("灵感 · ","Ideas · ")+p.title+" · "+sample.plays[pick*3+2].title,
        p.feedback.用户?.note && L("我的偏好 · ","My notes · ")+p.feedback.用户.note,
        pick?L("试着用一个共同的小秘密开场，看对方会不会接上暗号。","Start with a shared secret. See if they finish the code."):L("可以故意露出一处破绽，看看对方怎么猜。","Let a clue slip and see what they guess."),
        L("根据对方的反应自由发挥，也可以跳过。","Adapt to their response or skip it.")
      ].filter(Boolean).join("\n");
      $("#ivNext").textContent=L("看看他怎么接　✦","See what he does　✦");
      $("#ivNext").onclick=afterMidnight;
    });
    back(preferences);
    panel.classList.add("iv-preview");
    panel.querySelectorAll("select").forEach(el=>el.disabled=true);
    review.querySelector("button").remove();
    $("#ivStage").append(panel);
    const area=document.createElement("div");
    area.className="iv-choices";
    panel.querySelector(".tm-experience").replaceWith(area);
    area.innerHTML=`<strong>${L("想让 AI 带给你什么感觉？","What would you like to feel?")}</strong>
      <div id="ivWishes" aria-live="polite"></div>
      <details id="ivAdjust"><summary>${L("试着换一换 · 可多选","Try other experiences · Pick any")}</summary>
      ${picker("session",trial[pick])}
      <button type="button" id="ivReset" class="chip">${L("恢复预设","Reset preset")}</button></details>
      <small>${L("这次试选只影响模拟纸条。正式使用时，请在主题预设里调整体验。","Only the sample note changes. For a real session, edit the theme preset.")}</small>`;
    const explain=()=>{
      const last=trial[pick].at(-1);
      const example={
        "psy:好奇心": L("AI 可以藏起答案，让你循着线索猜。","Your AI could leave a trail of clues."),
        "psy:期待感": L("AI 可以先约定，等钟响才揭晓答案。","Your AI could promise to reveal the answer at midnight."),
        "psy:专属感": L("AI 可以说一句只有你们才懂的暗号。","Your AI could use a code only you two know."),
        "psy:反差感": L("AI 可以先客气地称你为陌生人，转身却点了你最爱的饮料。","Your AI might call you a stranger, then order your favorite drink."),
        "psy:安全感": L("AI 可以在人群里牵住你的手，让你知道身边有人。","Your AI could hold your hand in the crowd."),
        "psy:被关注": L("AI 可以主动提起你刚才一个不经意的小动作。","Your AI could notice a small gesture you made."),
        "psy:掌控感": L("AI 可以把定规则的权利交给你。","Your AI could invite you to set the rules.")
      }[last];
      $("#ivWishes").textContent=wishes()||L("未指定","None selected");
      $("#ivHint").textContent=!last?L("留空时，纸条会省略心理体验。","The note will omit experiences."):
        L("纸条会把你的选择放在最前面。","Your choices come first on the note. ")+(example||L("AI 可以据此调整开场和节奏。","Your AI can adapt the opening and pace."));
    };

    $("#ivAdjust").insertAdjacentHTML("afterend",'<span id="ivHint"></span>');
    $("#ivAdjust").onchange=e=>{
      const id=e.target.value;
      trial[pick]=trial[pick].filter(x=>x!==id);
      if(e.target.checked)trial[pick].push(id);
      explain();
    };
    $("#ivReset").onclick=()=>{trial[pick]=s.types.slice();preview();};
    explain();
    if(showNote)$("#ivNext").click();
  }
  cover();
}
