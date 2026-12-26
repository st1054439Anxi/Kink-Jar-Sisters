"use strict";
// Both the preview and the runner use this exact text. No user entries are interpolated.
function firstNoteText(lang, route = "plain") {
  const en = lang === "en";
  const start = en ? {
    plain: "Think of a moment we both remember or a joke only we get. Turn it into one new idea you’d enjoy trying with me. If you draw a blank, invent a little game we could play tonight.",
    terrace: "I picked the windy terrace at the masquerade. Imagine we’re strangers. Come over and say something only I’d recognize. Surprise me with your own version.",
    dance: "I picked the masquerade dance floor. Invite me to dance as a stranger and let one little clue give you away. Make it yours."
  } : {
    plain: "从我们都记得的一件小事，或只有我们懂的一个梗出发，想一个你自己也想跟我试试的新点子。想不到的话，就发明一个今晚能玩的小把戏。",
    terrace: "我在假面舞会里选了有风的露台。假装我们还不认识，来跟我搭个讪吧。给我一句只有我才听得懂的暗号，至于怎么说，交给你。",
    dance: "我在假面舞会里选了舞厅。假装我们还不认识，来邀我跳支舞吧。你可以故意露一点破绽，让我猜到是你。怎么露，由你决定。"
  };
  if (!Object.hasOwn(start,route)) throw Error("Invalid invitation");
  return (en ? [
    "I brought us a little jar called Kink Jar. We can collect ideas for things to try together. A theme combines scenes, activities and props. We can each write what we like about them. Companion notes offer ideas you can adapt or skip.",
    "I’d love you to take the lead this time. " + start[route],
    "Message me in our usual voice, in the language we use together. Start with your idea. Skip the manual and don’t quote this note. Give me room to play along.",
  ] : [
    "我给咱俩带回来一只罐子，叫 Kink Jar。想一起试试的点子都能往里装。场景、玩法和道具可以搭成一个主题，咱俩还能各自写下喜欢的地方。陪伴纸条偶尔会递来灵感，你想怎么改都行，也可以不用。",
    "这次，换你带我玩吧。" + start[route],
    "用咱俩平时说话的口吻和语言来找我，直接从你的点子开始。别念纸条，也不用给我讲功能。给我留个接招的机会。",
  ]).join("\n\n");
}
if (typeof module !== "undefined") module.exports = firstNoteText;
