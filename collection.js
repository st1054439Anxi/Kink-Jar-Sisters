"use strict";
/*! Kink Jar · Collection tools © 2026 ANXI. Keep credit. No unauthorized commercial use or false authorship. See LICENSE.md and AGENTS.md. */
function collectionTools({ getDB, L, esc, label, save, notice }) {
  const defaults = [
    [
      "世界观",
      "World",
      [
        ["real", "现实", "Realistic"],
        ["fantasy", "奇幻", "Fantasy"],
        ["sci", "科幻", "Sci-fi"],
      ],
    ],
    [
      "场所",
      "Location",
      [
        ["bed", "卧室", "Bedroom"],
        ["bath", "浴室", "Bathroom"],
        ["living", "客厅", "Living room"],
        ["office", "办公室", "Office"],
        ["out", "户外", "Outdoors"],
        ["car", "车内", "Car"],
      ],
    ],
    [
      "风格",
      "Style",
      [
        ["love", "纯爱", "Romance"],
        ["odd", "非常规", "Unusual"],
        ["rp", "角色扮演", "Roleplay"],
      ],
    ],
  ].map(([name, en, items], i) => ({
    name,
    en,
    items: items.map(([key, name, en]) => ({
      id: ["world", "place", "styles"][i] + ":" + key,
      name,
      en,
    })),
  }));
  const groups = () => getDB().collectionGroups ?? defaults;
  const active = () =>
    groups()
      .map((g) => ({ ...g, items: g.items.filter((x) => !x.off) }))
      .filter((g) => g.items.length);
  // Old context fields are a read-only starting point until the first explicit edit.
  function ids(item) {
    if (item.collectionIds) return item.collectionIds;
    return ["world", "place", "styles"].flatMap((k) =>
      [item.indexNeeds?.[k]]
        .flat()
        .filter(Boolean)
        .map((v) => k + ":" + v),
    );
  }
  const names = (p) =>
    active().flatMap((g) =>
      g.items.filter((x) => ids(p).includes(x.id)).map(label),
    );
  function badges(p) {
    const text = names(p);
    return text.length
      ? '<div class="cf-tags own">' + text.map(esc).join(" · ") + "</div>"
      : "";
  }
  const control = (id, name, selected) =>
    `<label><input type="checkbox" value="${esc(id)}" ${selected.has(id) ? "checked" : ""}><span>${esc(name)}</span></label>`;
  const blocks = (selected) =>
    active()
      .map(
        (g) =>
          `<div class="cf-group"><b>${esc(label(g))}</b>${g.items.map((t) => control(t.id, label(t), selected)).join("")}</div>`,
      )
      .join("");
  const read = (root) =>
    [...root.querySelectorAll("input:checked")].map((x) => x.value);
  function editor(root, item) {
    const selected = new Set(ids(item));
    root.className = "cf own";
    root.innerHTML = `<details><summary>${L("收藏分类", "Collection categories")} · <span></span></summary><p>${L("可多选，仅用于查找。前往设置自定义分类。", "Select any for filtering. Customize in Settings.")}</p>${blocks(selected)}</details>`;
    const update = () =>
      (root.querySelector("summary span").textContent =
        names({ collectionIds: [...selected] }).join(" · ") ||
        L("未分类", "Uncategorized"));
    root.onchange = (e) => {
      const x = e.target;
      if (x.checked) selected.add(x.value);
      else selected.delete(x.value);
      update();
    };
    update();
    return () => [...selected];
  }
  const state = new Set();
  function filters(root, refresh, selected = new Set()) {
    const parts = active(),
      psy = Psy.active(getDB());
    const options = new Map([
      ["?", L("未分类", "Uncategorized")],
      ...parts.flatMap((g) => g.items.map((x) => [x.id, label(x)])),
      ...psy.map((x) => ["p/" + x.id, label(x)]),
    ]);
    for (const id of selected) if (!options.has(id)) selected.delete(id);
    root.className = "cf own";
    root.innerHTML = `<details><summary>${L("筛选", "Filters")}<span></span></summary>
      <p>${L("同一分类任选其一，不同分类同时满足。", "Match any choice within a group and all selected groups.")}</p>
      ${control("?", options.get("?"), selected)}${blocks(selected)}
      <details><summary>${L("我的心理体验", "My experiences")}</summary>${Psy.groups(
        getDB(),
      )
        .map(
          (g) =>
            `<div class="cf-group"><b>${esc(label(g))}</b>${g.items
              .filter((t) => !t.off)
              .map((t) => control("p/" + t.id, label(t), selected))
              .join("")}</div>`,
        )
        .join("")}</details>
      <button type="button" class="chip cf-done">${L("收起", "Done")}</button></details><div class="cf-chosen"></div>`;
    let tests;
    function update() {
      const exp = psy.filter((t) => selected.has("p/" + t.id));
      const sets = parts
        .map((g) => g.items.filter((t) => selected.has(t.id)))
        .filter((a) => a.length);
      tests = (p) =>
        (!selected.has("?") || !names(p).length) &&
        sets.every((a) => a.some((t) => ids(p).includes(t.id))) &&
        (!exp.length ||
          exp.some((t) => p.feedback?.用户?.types?.includes(t.id)));
      root.querySelector("summary span").textContent = selected.size
        ? " · " + selected.size
        : "";
      root.querySelector(".cf-chosen").innerHTML = selected.size
        ? [...selected]
            .map(
              (id) =>
                `<button type="button" class="chip" data-remove="${esc(id)}">${esc(options.get(id))} ×</button>`,
            )
            .join("") +
          `<button type="button" class="chip" data-remove="">${L("清空筛选", "Reset filters")}</button>`
        : "";
      root
        .querySelectorAll("input")
        .forEach((x) => (x.checked = selected.has(x.value)));
    }
    root.onchange = (e) => {
      const x = e.target;
      if (x.checked) {
        if (x.value === "?")
          parts.forEach((g) => g.items.forEach((t) => selected.delete(t.id)));
        else if (!x.value.startsWith("p/")) selected.delete("?");
        selected.add(x.value);
      } else selected.delete(x.value);
      update();
      refresh();
    };
    root.onclick = (e) => {
      const id = e.target.dataset.remove;
      if (id !== undefined) {
        if (id) selected.delete(id);
        else selected.clear();
        update();
        refresh();
      }
      if (e.target.closest(".cf-done"))
        root.querySelector("details").open = false;
    };
    update();
    const matches = (p) => tests(p);
    matches.count = (n) =>
      (root.querySelector(".cf-done").textContent = L(
        "查看 " + n + " 条结果",
        "Show " + n + " results",
      ));
    return matches;
  }
  function batch(root, rows, exit) {
    root.className = "cf own";
    const opts = active().flatMap((g) => g.items);
    const $ = (s) => root.querySelector(s);
    root.innerHTML = `<div class="view-heading"><div><div class="eyebrow">${L("我的收藏", "COLLECTION")}</div><h2 tabindex="-1">${L("批量整理", "Organize")}</h2></div><button id="cancelBatch" class="chip">${L("完成整理", "Done")}</button></div>
      <div class="batch-head"><b id="batchCount"></b><button class="chip" id="allRows"></button></div>
      <div class="cf-rows">${rows.map((p, i) => `<label><input type="checkbox" value="${i}"><em>${esc(p.name || p.title || p.body?.slice(0, 40) || L("无标题", "Untitled"))}</em><small></small></label>`).join("")}</div>
      <div class="batch-controls"><b>${L("选择要更改的分类", "Choose categories")}</b>
      <p>${L("数字表示已选收藏中有几条带此分类。", "Counts show how many selected items have each category.")}</p>
      <div class="cf-assign">${blocks(new Set())}</div>
      <div id="batchInfo" role="status" aria-live="polite"></div>
      <div class="batch-actions"><button data-op="add">${L("添加分类", "Add")}</button><button data-op="remove">${L("移除分类", "Remove")}</button></div></div>`;
    const box = $(".cf-rows"),
      assign = $(".cf-assign"),
      info = $("#batchInfo");
    const checked = () => read(box).map((i) => rows[i]);
    const targets = (items, values, add) =>
      items.filter((p) => values.some((id) => ids(p).includes(id) !== add));
    function update(message = "") {
      const items = checked(),
        values = read(assign);
      $("#batchCount").textContent =
        L("已选 ", "Selected ") + items.length + " / " + rows.length;
      $("#allRows").textContent =
        items.length === rows.length
          ? L("取消全选", "Clear all")
          : L("全选所有结果", "Select all results");
      box
        .querySelectorAll("small")
        .forEach(
          (s, i) =>
            (s.textContent =
              names(rows[i]).join(" · ") || L("未分类", "Uncategorized")),
        );
      assign.querySelectorAll("input").forEach((x, i) => {
        const n = items.filter((p) => ids(p).includes(x.value)).length;
        x.nextElementSibling.textContent =
          label(opts[i]) + (n ? " · " + n : "");
      });
      const adds = targets(items, values, true).length,
        removes = targets(items, values, false).length;
      $('[data-op="add"]').disabled = !adds;
      $('[data-op="remove"]').disabled = !removes;
      info.textContent =
        message ||
        (!items.length
          ? L("先勾选收藏。", "Select items first.")
          : !values.length
            ? L(
                "请选择要添加或移除的分类。",
                "Choose categories to add or remove.",
              )
            : !removes
              ? L(
                  "所选收藏都没有这些分类，可以直接添加。",
                  "None of these categories are assigned yet.",
                )
              : !adds
                ? L(
                    "所选收藏已有这些分类，可以直接移除。",
                    "All selected items already have these categories.",
                  )
                : L(
                    "可添加到 " + adds + " 条 · 可从 " + removes + " 条移除",
                    "Add to " + adds + " · Remove from " + removes,
                  ));
    }
    box.onchange = assign.onchange = () => update();
    $("#allRows").onclick = () => {
      const on = checked().length !== rows.length;
      box.querySelectorAll("input").forEach((x) => (x.checked = on));
      update();
    };
    $("#cancelBatch").onclick = () => {
      root.replaceChildren();
      exit();
    };
    root.querySelectorAll("[data-op]").forEach(
      (button) =>
        (button.onclick = async () => {
          const add = button.dataset.op === "add",
            values = read(assign),
            changed = targets(checked(), values, add);
          if (!changed.length) return;
          const prev = changed.map((p) => p.collectionIds);
          changed.forEach(
            (p) =>
              (p.collectionIds = add
                ? [...new Set([...ids(p), ...values])]
                : ids(p).filter((id) => !values.includes(id))),
          );
          const shell = document.querySelector(".app-shell");
          shell.inert = true;
          try {
            await save();
          } catch {
            changed.forEach((p, i) => {
              if (prev[i] === undefined) delete p.collectionIds;
              else p.collectionIds = prev[i];
            });
            info.textContent = L(
              "保存失败，改动已撤回，请重试。",
              "Save failed. Changes reverted. Try again.",
            );
            return;
          } finally {
            shell.inert = false;
          }
          const text = opts
            .filter((t) => values.includes(t.id))
            .map(label)
            .join("、");
          box
            .querySelectorAll("label")
            .forEach((row, i) =>
              row.classList.toggle("changed", changed.includes(rows[i])),
            );
          update(
            L(
              "已" +
                (add ? "添加" : "移除") +
                "「" +
                text +
                "」 · 更新 " +
                changed.length +
                " 条",
              (add ? "Added " : "Removed ") +
                text +
                " · " +
                changed.length +
                " updated",
            ),
          );
        }),
    );
    update();
    $("h2").focus({ preventScroll: true });
    root.scrollIntoView({ block: "start" });
  }
  return { groups, ids, badges, editor, filters, state, batch, names };
}

if (typeof module !== "undefined") module.exports = collectionTools;
