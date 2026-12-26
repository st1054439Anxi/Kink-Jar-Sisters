"use strict";
const Psy = (() => {
  const defaults = [
    [
      "权力与自主",
      "Power & agency",
      "掌控感|Control",
      "主导感|Taking the lead",
      "交出控制权|Letting go",
    ],
    [
      "身份与关系",
      "Identity & connection",
      "归属感|Belonging",
      "角色代入|Role immersion",
      "专属感|Exclusivity",
    ],
    [
      "反差与突破",
      "Contrast & challenge",
      "反差感|Contrast",
      "挑战感|Challenge",
      "突破常规|Breaking routines",
    ],
    [
      "关注与表达",
      "Attention & expression",
      "被关注|Attention",
      "被渴望|Being desired",
      "自我展示|Self-expression",
    ],
    [
      "未知与变化",
      "Novelty & surprise",
      "新鲜感|Novelty",
      "期待感|Anticipation",
      "意外感|Surprise",
      "好奇心|Curiosity",
    ],
    [
      "信任与依赖",
      "Trust & reliance",
      "安全感|Security",
      "被照顾|Feeling cared for",
      "依赖感|Dependence",
      "信任感|Trust",
    ],
  ].map(([name, en, ...words]) => ({
    name,
    en,
    items: words.map((w) => {
      const [name, en] = w.split("|");
      return { id: "psy:" + name, name, en };
    }),
  }));
  const groups = (db) => db.psychology ?? defaults;
  const all = (db) => groups(db).flatMap((g) => g.items);
  const active = (db) => all(db).filter((t) => !t.off);
  const norm = (s) => s.normalize("NFKC").trim().toLowerCase();
  function resolve(db, values = []) {
    if (!Array.isArray(values)) throw Error("心理类型请使用列表");
    const list = active(db);
    return [
      ...new Set(
        values.map((s) => {
          const item = list.find(
            (t) =>
              typeof s === "string" &&
              [t.name, t.en].some((x) => x && norm(x) === norm(s)),
          );
          if (!item)
            throw Error(
              "请从心理体验库选取或省略。可选：" +
                list.map((t) => t.name).join("、"),
            );
          return item.id;
        }),
      ),
    ];
  }
  const names = (db, ids = []) =>
    all(db)
      .filter((t) => ids.includes(t.id))
      .map((t) => t.name);
  return { groups, all, active, norm, resolve, names };
})();
if (typeof module !== "undefined") module.exports = Psy;
