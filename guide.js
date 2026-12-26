/*! Kink Jar by ANXI · Personal use. See LICENSE.md */
function openJarGuide(L){
 const d=document.createElement("dialog");d.className="sisterNote";d.id="jarGuide";
 d.innerHTML='<h2>'+L("使用指南","User guide")+'</h2>'+[
 L("Play → 新增收藏。写个标题就能保存。把场景、玩法和道具放进主题，再给每套预设挑选体验。","In Play, add a title to save an idea. Combine scenes, activities and props in a theme, with experiences for each preset."),
 L("在灵感罐点卡牌抽取收藏。陪伴页能随机搭配，也能按预设准备纸条。预览后复制给 AI，回复可手动填回。","Draw from your collection or mix a note in Companion. Preview and copy it to your AI, then save the reply manually."),
 L("智能陪伴默认关闭。勾选候选后，可试用本地演示，或通过本地服务接自己的模型。模型只选灵感，纸条要你亲自复制给伴侣。普通限时模式离页即停。接入宿主后可单独授权惊喜模式，下一轮由伴侣接收。","Smart mode is optional. Select ideas and try a local demo or configure a model bridge. The model ranks ideas. You share the note yourself. Standard sessions stop when leaving Session. A connected host can support opt-in surprise delivery."),
 L("在设置里开启管理员模式可编辑双方偏好与日记。用相同标签关联日记和收藏。回收站保留 24 小时。","Enable Admin mode to edit both perspectives. Use matching tags for diaries and Plays. Trash expires after 24 hours."),
 L("数据仅在当前浏览器本地保存，未加密。请定期在设置导出 JSON，并在更换设备、移动文件或清理浏览器前备份。默认不读聊天、不自动发信。开启自接模型时，所选资料会发给指定服务。","Local browser storage is unencrypted. Export JSON in Settings regularly and before moving the file or clearing storage. No automatic messaging or chat access by default. Opting in sends selected input to the configured provider.")
 ].map(x=>'<p>'+x+'</p>').join('')+'<button class="primary">'+L("关闭","Close")+'</button>';
 document.body.append(d);d.querySelector("button").onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal()
}
