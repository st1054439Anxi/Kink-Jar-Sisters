# Kink Jar by ANXI · 平台接入说明 / Integration guide

## 已实现的部分

index.html 加载分文件版。app.js 管理本地记录、偏好、备份和可编辑纸条。themes.js 管理主题和选择。smart.js 做会话调度和推荐预览。bridge.cjs 为可选本机服务。修改分文件后执行 node build.cjs，再测试生成的 Kink-Jar.html。Sampler.html 仅给伴侣试抽，Kink-Jar.txt 仅给开发助手。

浏览器直接打开 HTML 不会请求模型。运行本地桥接服务后，只有用户勾选并启动时才请求同源 POST /pick。服务只监听 127.0.0.1:48217，校验 Host、Origin、JSON 类型和本次启动的请求标识。只在本机使用，勿公开代理端口。服务凭据通过进程环境变量配置，不写前端、应用存储、备份或日志。请使用可信的个人设备及模型服务。浏览器的本地应用数据不具备多用户权限隔离。

模型接口采用 Chat Completions 兼容格式，非流式。JAR_ENDPOINT 使用完整 HTTPS 地址，或本机回环 HTTP 地址，不接受任意客户端指定的转发目标。JAR_MODEL 必填。JAR_API_KEY 可选，作为 Bearer 凭据使用。无需平台专有服务。规则如下：

- messages 包含系统选择规则和一个 JSON 数据消息。输入字段为 language、theme、wish、style、candidates、chat。候选编号从 1 开始，偏好文字须另行勾选。数据消息最多 24000 个 JS 字符单位。
- 解析 choices[0].message.content 中的 JSON，例如 {"picks":[1,3],"reason":"两项都能接上露台的情境"}。允许空列表，最多两个不同的有效整数。非法结果不生成纸条，不把原始模型输出当 HTML 或行动指令。
- 选择理由只在用户界面显示。预览由本机按编号回查候选重组，不复制模型推理、上下文、密钥或技术文本。停止、过期、切换会话时丢弃迟到结果；已提交请求可能收费。

## 惊喜模式

优先阅读 [SURPRISE.md](SURPRISE.md)。surprise.js 提供独立的宿主会话控制器，需接入真实宿主后才能自动读取和递送。下文中的普通模式、手动工具与短时自动授权相互独立。

## 对接私聊的可选钩子 / Optional private context hook

尚无预装平台插件。可信宿主适配器可在进入陪伴页前提供 window.jarHost。宿主负责先核实单人私聊身份、角色授权和当前罐子归属。禁止从普通聊天文本推断身份。取消授权或换人时应立即停止会话、清空显示并切换存储空间。

    window.jarHost = {
      pairId() { return currentAuthorizedPairOrNull() },
      async recentPrivate({pair,limit,since,signal}) {
        // Only after host permission and user opt-in. Oldest first.
        return [{pair,private:true,at:Date.now(),text:"虚构测试消息"}]
      }
    }

上面为接口示意，currentAuthorizedPairOrNull 需由接入方实现。pair 是稳定的不透明标识，at 是毫秒时间戳。实现应限制最近 24 小时、同一对话最多 8 条，响应取消信号。无授权、群聊、身份变化或读取失败时拒绝，不能回退读取其他聊天。当前界面用非空文本内容判断变化。服务端如需离页运行，需单独设计授权、频率、到期和停止；普通限时模式仅在陪伴页运行，惊喜模式由宿主负责。

## 伴侣工具契约草案 / Proposed companion tools

以下为扩展设计，当前版本没有对外开放这些端点。仅当宿主有真实工具调用能力时注册。伴侣不应直接获得文件系统、API 密钥或整库读写权。由宿主绑定当前用户和角色，输入不得指定其他人的数据空间。默认关闭，逐项授权，写操作先提供预览和确认。

| 工具 | 输入 | 输出与边界 |
|---|---|---|
| search_plays | query, category, limit | 授权条目的编号、标题、标签。偏好另行授权，不返回日记 |
| draw_ideas | category, count 1–3 | 从可见收藏抽取不重复的候选，不发消息 |
| save_play | title, category, body, tags, requestId | 新记录编号。按 requestId 去重，不覆盖别人的正文 |
| update_preferences | playId, note, types, revision | 只写伴侣自己的偏好。版本冲突要求重读 |
| write_diary | body, tags, playIds, requestId | 作者锁定伴侣，校验关联编号，不读取用户日记 |
| prepare_note | playIds, wish | 本地可编辑草稿。始终由用户确认分享，默认不发送 |

## 不同宿主

- 酒馆：核对目标版本的扩展文档、事件和角色切换机制。扩展负责界面和授权，模型凭据交给服务端或宿主原有配置。不要把群聊当作单人聊天。
- AI 小手机：先拿到小手机的具体项目和插件规范，确认 WebView、消息桥和持久存储。使用受限的调用白名单，不能开放任意代码执行。无法接入时保留手动复制路径。
- 手机或桌面封装：保留导入导出，处理本地文件路径变化，使用系统安全存储或受控后端配置服务。不要把桌面回环地址当作手机到电脑的连接。
- 测试：使用虚构数据。覆盖无权限、跨角色、重复写入、无新消息、过期、超时、停止、坏 JSON、模型无匹配、导入恢复和服务断开。未实现的工具不能标作已上线。

English summary. The offline build includes a local preview. Run bridge.cjs with JAR_ENDPOINT, JAR_MODEL and optional JAR_API_KEY to use an opt-in ranking model. See SURPRISE.md for an opt-in host session and once-only private delivery. Companion tools above are proposals, not live APIs. Isolate each authorized pair, reject group access, require consent before sending or writing, and never expose a key in the frontend. Preserve credit, licence and backups.
