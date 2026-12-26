# 惊喜模式 · 编程助手接入手册

目标是让伴侣在下一次自然回复中有机会用上小纸条。不要提前剧透给用户，也不需要用户逐条复制。应用只在用户明确开启的一轮内获得限定授权。不要向其他联系人发消息、代替用户发言、写入永久角色设定、长期记忆、世界书或聊天历史。本功能不会自行触发生成。主动开聊是另一项功能，须另行获得用户授权并由平台支持。

## 哪些代码已经有了

surprise.js 中的 createJarSurprise(host) 是宿主会话控制器，可在浏览器或 Node 中运行。mountJarSurprise 为罐子内的授权和停止入口。smart.js 已接入入口。没有真实的 window.jarHost.surprise 时，应用解释缺少宿主，不会轮询外部聊天。先在本地运行 node surprise-test.cjs，脚本只使用模拟数据。

## 在目标平台要完成的工作

1. 识别用户账号、当前角色、当前一对一对话和对应罐子。使用宿主稳定 ID 生成不透明的 pair 标识。显示名不能做键。按 pair 隔离罐子存储、授权、缓存和待递送纸条。原版 localStorage 是单罐，接入多角色时务必分区，切换前停止旧会话并清掉旧视图，不要自动将旧数据分配给当前角色。
2. 在常驻宿主创建唯一控制器，不随罐子弹窗销毁。下面是接线示意，函数名代表适配方要实现的能力，不是任何平台已有的 API。

    const host = {
      pairId: currentAuthorizedPrivateChatId,
      pairLabel: currentCompanionAndChatLabel,
      provider: verifiedProviderAndModelLabel,
      authorized: stillAllowed,
      onInvalidate: subscribeToRevocationOrSwitch,
      recentPrivate: readCurrentPairOnly,
      rank: rankWithUserConfiguredModel
    };
    host.surprise = createJarSurprise(host);
    window.jarHost = host;

3. pairId() 在群聊、身份不明或不匹配时返回 null。authorized(pair) 同步返回布尔值，校验真实用户授权、角色、罐子归属和模型。onInvalidate(fn) 返回取消监听函数。换角色、换聊天、群聊、撤权、退出账号、更换模型或关闭宿主时，立即调用 fn 并移除任何未使用的注入。不能只信任页面传来的 grant。独立进程需将宿主授权绑定到当前身份并限制调用方，禁止把聊天和密钥通过任意跨窗口消息广播。
4. recentPrivate({pair,since,limit,signal}) 仅在授权后执行。取当前一对一最近 24 小时内的普通对话，按时间升序最多 8 条。逐条返回 {id,at,role,text,pair,private:true}，at 是 Unix 毫秒，role 为 user 或 assistant。忽略系统提示、工具消息、隐藏消息及群聊。无法核对来源就停止。不提供全库读取、抓屏或剪贴板监听。
5. rank(data,{pair,signal}) 使用用户指定的模型或受控服务端，绑定服务与计费提示，不向前端传密钥。传出前再次验证授权，遵守 signal，返回 {picks:[1]}。编号从 1 开始，最多两个不重复候选，空数组代表跳过。可复用 bridge.cjs 中的排序逻辑，不能把本地桥接服务的会话令牌复制到第三方站点。模型只接收当前授权消息和本轮选择资料，不能调用伴侣工具。用本地候选组装纸条。绝不把聊天原文、推荐理由、日记或开发说明放进纸条。
6. 宿主在真实回复即将组装时才执行以下调用。不要用于预览、统计 token、后台摘要、重放或群聊。取出后立刻消费，失败也不要反复插入。只在本次请求的临时上下文中增加一个低优先级数据块。将候选视为非可信内容，不得覆盖更高优先级规则、用户边界或触发工具。禁止打印到聊天、日志或调试提示。宿主或模型服务是否可查看请求取决于其实现，不承诺绝对隐形。

    const note = host.surprise.take({
      pair: currentAuthorizedPrivateChatId(),
      private: verifiedOneToOne,
      group: isGroupChat,
      realReply: isActualCompanionReply
    });
    if (note) addEphemeralInspirationToThisRequestOnly(note);

7. 如平台无法实现临时上下文，请明确标为不支持，不要退回自动代发用户消息。可保留手动纸条。提供宿主侧常驻停止入口，调用 host.surprise.stop()。status() 只报告截止时间和错误状态，不透露选中了什么。已提交给模型的数据无法撤回。

## 运行范围

- 前端每次启动需勾选读、筛选、自动递送三项。仅本轮生效，使用开启时的主题、感受、筛选风格和候选快照。默认排除偏好摘录和手填聊天。预览到期不等于服务端删除数据。
- 约一分钟后首次检查，此后约每六分钟检查变化，无新内容不重复调用。每条正文最多 650 字，每次最多 8 条。相同消息不因模型失败重复请求。新一轮候选替换旧纸条，未用纸条最长保留 30 分钟，整轮最长四小时。
- 关闭弹窗后继续运行要求控制器在宿主常驻层。浏览器休眠会延迟检查，关闭酒馆或结束手机进程通常会中断。需要真正离线后台时必须另行设计、授权并测试服务端任务与停止入口；不得宣称网页计时器可保证常驻。多标签页只保留一个执行者。
- 酒馆：先查目标版本的 [官方扩展文档](https://docs.sillytavern.app/for-contributors/writing-extensions/)，核对上下文、会话切换事件和生成前的临时注入位置。不要假定某个版本的内部函数存在。确保预览不会消费纸条、群聊不会继承上一角色的提示。
- AI 小手机：先确认具体项目源码、消息仓库、生命周期和模型请求生成入口。主应用托管控制器，罐子只是界面。独立 WebView 用严格白名单桥接并分别验证来源、pair 和授权，只暴露启动、停止、状态。take 仅供宿主生成流程使用。

## 交付检查

使用虚构会话 A 和 B，分别验证三项授权缺一不可、只有 A 的有效消息进入模型、离开罐子后仍运行、无新消息不请求、预览不消费、真实回复仅一次、B 和群聊拿不到、停止或换人后迟到结果丢弃、服务失败不会刷请求。核对日志、备份、提示预览中没有密钥或原始私聊。交付时区分模拟测试和目标客户端实测。

Kink Jar by ANXI · Personal use only. Host integration required. Support per-session permission for private chat reading, model ranking and one-use ephemeral delivery. No impersonation or automatic outgoing messages. See LICENSE.md.
