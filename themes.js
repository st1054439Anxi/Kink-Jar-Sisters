"use strict";
let expiryTimer;
function cancelCompanionTimer() {
  clearTimeout(expiryTimer);
  stopJarSession();
}
/*! Kink Jar · Themes and presets © 2026 ANXI. Keep credit. No unauthorized commercial use or false authorship. See LICENSE.md and AGENTS.md. */
function themesUI({
  roleLabel, kinHtml,
  db,
  L,
  esc,
  save,
  uid,
  notice,
  picker,
  choices,
  psyName,
  go,
  admin,
  collection,
  local,
  paper,
  createTheme,
  entry,
}) {
  const root = document.querySelector("#view"),
    $ = (s) => root.querySelector(s),
    all = (s) => [...root.querySelectorAll(s)];
  let themes = db.themes || [],
    plays = db.plays,
    by = (id) => plays.find((p) => p.id === id),
    name = (p) => p.title || p.body?.slice(0, 46) || L("未命名", "Untitled");
  const cat = (p) =>
    ({
      玩法: L("玩法", "Activities"),
      场景: L("场景", "Scenes"),
      道具: L("道具", "Props"),
    })[p.category] || "";
  const types = (ids) =>
    Psy.active(db)
      .filter((x) => ids.includes(x.id))
      .map(psyName);
  const btn = (id, text, css = "secondary") =>
    `<button id="${id}" class="${css}">${text}</button>`;
  const line = (id, title, sub) =>
    `<button class="tm-line" id="${id}"><strong>${esc(title)}</strong><small>${esc(sub)}</small></button>`;
  function page(title, body, back) {
    root.innerHTML = `<section class="ix tm"><div class="view-heading"><div><div class="eyebrow">INSPIRATION • KINK JAR</div><h2>${title}</h2></div>${back ? btn("tmBack", L("返回", "Back")) : ""}</div>${body}</section>`;
    if (back) $("#tmBack").onclick = back;
    window.scrollTo(0, 0);
  }
  async function commit(change, next) {
    const old = { ...db },
      shell = document.querySelector(".app-shell");
    shell.inert = true;
    try {
      Object.assign(db, change);
      await save();
    } catch {
      for (const k in change)
        if (k in old) db[k] = old[k];
        else delete db[k];
      const msg = L(
        "保存失败，输入已保留，请检查浏览器存储或重新打开核对。",
        "Could not save. Your input is still here. Check storage or reopen to verify.",
      );
      if ($("#saveError")) $("#saveError").textContent = msg;
      else notice(msg);
      return;
    } finally {
      shell.inert = false;
    }
    next();
    notice(L("已保存", "Saved"));
  }
  const findTheme = (id) => themes.find((t) => t.id === id);
  const list = () => (entry === "index" ? session() : go("plays"));
  function upsert(rows, item) {
    const index = rows.findIndex((x) => x.id === item.id);
    if (index < 0) return [...rows, item];
    return rows.map((x) => (x.id === item.id ? item : x));
  }

  function edit(t, back = list) {
    const blank = () => ({ id: uid(), name: "", types: [], ids: [] });
    if (!t.sets.length) t.sets.push(blank());
    let current = 0;
    page(
      L(
        findTheme(t.id) ? "编辑主题" : "收藏一个主题",
        findTheme(t.id) ? "Edit theme" : "New theme",
      ),
      `<div class="tm-paper"><label>${L("主题名称", "Theme name")}<input id="tn" maxlength="80" value="${esc(t.name)}"></label>
    <label>${L("主题内容", "Description")}<textarea id="desc" rows="4">${esc(t.note)}</textarea></label>
    <label>${L("标签 · 逗号分隔", "Tags · comma separated")}<input id="ttags" value="${esc((t.tags || []).join("，"))}"></label>
    <div id="themeCategories"></div><details id="prefs"><summary>${L("个人偏好", "Personal notes")}</summary>
    ${["用户", "AI"].map((a, i) => `<label>${roleLabel(a)}<textarea rows="2" id="note${i}" ${i && !admin ? "readonly" : ""} placeholder="${L(i && !admin ? "只读" : "喜欢这个主题的地方", i && !admin ? "Read only" : "What you like about this theme")}">${esc(t.feedback?.[a]?.note)}</textarea></label>`).join("")}</details></div>
    <div id="setEditor"></div>
    <button id="addSet" class="chip">＋ ${L("添加另一套预设", "Add another preset")}</button>
    ${btn("saveTheme", L("保存主题", "Save theme"), "primary")}<small id="saveError" role="alert"></small>`,
      back,
    );
    const categoryIds = collection.editor($("#themeCategories"), t);
    function sync() {
      const s = t.sets[current];
      if ($("#sn")) s.name = $("#sn").value.trim();
      s.types = choices("preset");
    }
    function show() {
      const s = t.sets[current],
        multi = t.sets.length > 1;
      $("#setEditor").innerHTML =
        (multi
          ? `<h3>${L("主题预设", "Presets")}</h3><div class="setTabs">${t.sets.map((x, i) => `<button class="chip ${i === current ? "active" : ""}" data-set="${i}">${esc(x.name || L("预设 ", "Preset ") + (i + 1))}</button>`).join("")}</div>
      <label>${L("预设名称", "Preset name")}<input id="sn" maxlength="80" value="${esc(s.name)}" placeholder="${L("预设 ", "Preset ") + (current + 1)}"></label>`
          : "") +
        picker("preset", s.types) +
        `<details id="elementBox"><summary>${L("关联元素", "Linked elements")} · <b id="countElements"></b></summary><p>${L("与你的偏好标签匹配的元素排在前面。", "Matches with your preference tags appear first.")}</p><div id="links"></div></details><div id="selectedNames"></div>`;
      function changed(ids) {
        s.ids = ids;
        $("#countElements").textContent = ids.length + " / 10";
        $("#selectedNames").textContent = ids
          .map((id) => name(by(id)))
          .join(" · ");
      }
      changed(s.ids.filter(by));
      $(".psy").onchange = select(
        s.ids,
        () => choices("preset"),
        10,
        null,
        changed,
      );
      all("[data-set]").forEach(
        (b) =>
          (b.onclick = () => {
            sync();
            current = Number(b.dataset.set);
            show();
          }),
      );
      if (multi)
        $("#sn").oninput = () =>
          (all("[data-set]")[current].textContent =
            $("#sn").value.trim() || L("预设 ", "Preset ") + (current + 1));
    }
    show();
    $("#addSet").onclick = () => {
      sync();
      current = t.sets.length;
      t.sets.push(blank());
      show();
      $("#sn").focus();
    };
    $("#saveTheme").onclick = () => {
      sync();
      const error = (input, msg) => {
        input.setCustomValidity(msg);
        input.reportValidity();
        input.oninput = () => input.setCustomValidity("");
        input.focus();
      };
      t.name = $("#tn").value.trim();
      if (
        !t.name ||
        themes.some(
          (x) => x.id !== t.id && Psy.norm(t.name) === Psy.norm(x.name),
        )
      )
        return error(
          $("#tn"),
          L("请填写不重复的主题名称", "Use a unique theme name"),
        );
      const seen = new Set();
      for (const [i, x] of t.sets.entries()) {
        if (!x.name) x.name = L("预设 ", "Preset ") + (i + 1);
        if (seen.has(Psy.norm(x.name))) {
          current = i;
          show();
          return error(
            $("#sn"),
            L("请更换重复的预设名称", "Choose another preset name"),
          );
        }
        seen.add(Psy.norm(x.name));
      }
      t.collectionIds = categoryIds();
      t.note = $("#desc").value.trim();
      t.tags = [
        ...new Set(
          $("#ttags")
            .value.split(/[,，]/)
            .map((x) => x.trim())
            .filter(Boolean),
        ),
      ];
      t.feedback ??= {};
      for (const [i, a] of ["用户", "AI"].entries())
        if (!i || admin)
          t.feedback[a] = {
            ...t.feedback[a],
            note: $("#note" + i).value.trim(),
          };
      commit({ themes: upsert(themes, t) }, () => {
        themes = db.themes;
        back();
      });
    };
  }

  function select(ids, desired, max, label, done) {
    const picked = new Set(ids.filter(by));
    $("#links").innerHTML =
      `<input id="findP" type="search" placeholder="${L("搜索标题、正文或标签", "Search titles, notes or tags")}"><div id="elementFilters"></div><div class="tm-tools"><b id="picked"></b><label><input type="checkbox" id="only">${L("只看已选", "Selected only")}</label></div><div id="matches"></div>${label ? btn("finish", label, "primary") : ""}`;
    const matchesCategory = collection.filters($("#elementFilters"), refresh);
    function refresh() {
      const target = desired(),
        q = Psy.norm($("#findP").value);
      $("#picked").textContent =
        L("已选 ", "Selected ") + picked.size + (max ? " / " + max : "");
      const items = plays
        .filter(
          (p) =>
            matchesCategory(p) &&
            (!$("#only").checked || picked.has(p.id)) &&
            Psy.norm([p.title, p.body, ...(p.tags || [])].join(" ")).includes(
              q,
            ),
        )
        .map((p) => ({
          p,
          hits: types(
            (p.feedback?.用户?.types || []).filter((x) => target.includes(x)),
          ),
        }))
        .sort((a, b) => b.hits.length - a.hits.length);
      matchesCategory.count(items.length);
      $("#matches").innerHTML =
        items
          .map(
            ({ p, hits }, i) =>
              `<label class="tm-row"><input type="checkbox" data-pos="${i}" ${picked.has(p.id) ? "checked" : ""}><span>${esc(name(p))}<small>${[cat(p), ...collection.names(p), ...hits].map(esc).join(" · ")}</small></span></label>`,
          )
          .join("") || L("没有符合条件的收藏", "No matches");
      all("[data-pos]").forEach(
        (b, i) =>
          (b.onchange = () => {
            const id = items[i].p.id;
            if (b.checked && max && picked.size >= max) {
              b.checked = false;
              return notice(L("每个预设最多关联 10 条", "Up to 10 per preset"));
            }
            if (b.checked) picked.add(id);
            else picked.delete(id);
            if (!label) done([...picked]);
            refresh();
          }),
      );
    }
    $("#findP").oninput = refresh;
    $("#only").onchange = refresh;
    if (label) $("#finish").onclick = () => done([...picked]);
    refresh();
    return refresh;
  }

  function session(){
    const sets=themes.flatMap(t=>t.sets.map(s=>({t,s})));
    page(L("陪伴纸条","Companion notes"),`<section class="tm-paper">
    <h3>${L("今晚，换你来邀请我","Your turn to invite me")}</h3>
    <label>${L("主题和预设","Theme & preset")}<select id="themePick"><option value="">${L("自由组合","Mix your own")}</option>${sets.map(({t,s},i)=>'<option value="'+i+'">'+esc([t.name,s.name].filter(Boolean).join(' · '))+'</option>').join('')}</select></label>
    <div class="tm-experience"><label>${L("今天想要的感受","Today’s wishes")}<input id="wish" maxlength="240"></label></div>
    <div id="ideas"></div>
    <p>${L("勾选想分享的元素。普通纸条不含日记和偏好，复制后发给伴侣。","Plain notes exclude diaries and preferences. Copy and share with your companion.")}</p>
    ${btn('roll',L("随机搭配","Shuffle"),'chip')} ${btn('make',L("预览纸条","Preview note"),'primary')}</section>
    <div id="reviewNote" hidden><small id="reason"></small><p id="noteText"></p><button></button></div>`,()=>go('jar'));
    const select=$('#themePick'), wish=$('#wish');
    const current=()=>sets[select.value];
    $('#ideas').innerHTML=plays.map((p,i)=>'<label style="display:block"><input type="checkbox" value="'+i+'"> '+cat(p)+' · '+esc(name(p))+'</label>').join('')||L('先去 Play 添加收藏，或只填写今天的感受。','Add a Play or enter a wish.');
    const boxes=all('#ideas input');
    select.onchange=()=>{const s=current()?.s;wish.value=types(s?.types||[]).join(' · ');boxes.forEach((b,i)=>b.checked=!!s?.ids.includes(plays[i].id))};
    if(local&&sets.length){select.value=String(Math.max(0,sets.findIndex(x=>x.s.id===db.companion?.preset)));select.onchange()}
    $('#roll').onclick=()=>{select.value='';boxes.forEach(b=>b.checked=false);for(const c of ['场景','玩法','道具']){
      const pool=boxes.filter(b=>plays[b.value].category===c);if(pool.length)pool[Math.floor(Math.random()*pool.length)].checked=true
    }};
    if(!local)mountSmart({root,L,paper,readSelection:()=>({
      theme:[current()?.t.name,current()?.s.name].filter(Boolean).join(" · "),
      wish:wish.value,chosen:boxes.filter(b=>b.checked).map(b=>plays[b.value])
    })});
    $('#make').onclick=()=>paper([L('请你用这些灵感给我一个自然的开场，给我留一点回应的空间。','Start us off with these ideas and leave me room to respond.'),current()?.t.name,current()?.s.name,wish.value,...boxes.filter(b=>b.checked).map(b=>[plays[b.value].title,plays[b.value].body].filter(Boolean).join(' · '))].filter(Boolean).join('\n'))
  }
  if(entry==='index')session();
  else if (typeof entry === "object")
    edit(
      entry.create
        ? { id: uid(), name: "", note: "", sets: [] }
        : structuredClone(findTheme(entry.id)),
      list,
    );
}
