<h1 align="center">Kink Jar by ANXI</h1>
<p align="center"><strong>互联网姐妹版　✦　Sisters Edition</strong><br>今晚，换你来邀请我。<br><em>Tonight, it’s your turn to ask.</em></p>

<p align="center"><a href="https://github.com/st1054439Anxi/Kink-Jar-Sisters/raw/refs/heads/main/Kink-Jar.txt"><strong>给编程 AI 的 TXT · AI setup guide</strong></a>　✦　<a href="https://github.com/st1054439Anxi/Kink-Jar-Sisters/raw/refs/heads/main/Kink-Jar.html">下载应用 · App</a>　✦　<a href="https://github.com/st1054439Anxi/Kink-Jar-Sisters/archive/refs/heads/main.zip">完整源码 · ZIP</a>　✦　<a href="#english">English</a></p>

<p align="center"><img src="home-zh.png" width="310" alt="灵感罐首页">　<img src="home-en.png" width="310" alt="The jar in English"></p>

## 第一次用？发一个文件就好

**[下载 Kink-Jar.txt](https://github.com/st1054439Anxi/Kink-Jar-Sisters/raw/refs/heads/main/Kink-Jar.txt)**，直接发给编程 AI。它会先了解你的设备，带你打开罐子。若只收到文件摘要，回一句「带我开罐」。浏览器若展示文字，可另存为 TXT 或复制全文。

能联网和处理文件的编程助手可以按教程自行获取本仓库 main 分支的最新版。若它无法访问 GitHub，再把[完整源码 ZIP](https://github.com/st1054439Anxi/Kink-Jar-Sisters/archive/refs/heads/main.zip)发给它。**不要发自己的 JSON 备份、聊天记录或 API 密钥。**

**想自己玩？** [下载 Kink-Jar.html](https://github.com/st1054439Anxi/Kink-Jar-Sisters/raw/refs/heads/main/Kink-Jar.html)，用能运行本地网页的浏览器打开。收藏、抽牌和写日记无需账号或 API。完成「第一封邀请函」后选择「收藏假面舞会」，就有一个主题、两套预设和六个元素。也可以跳过，去 Play 只写个标题试试。

### 两种文件，给不同的 AI

| 交给谁 | 发什么 |
|---|---|
| AI 伴侣 | 在「陪伴」里挑好灵感，预览并复制小纸条给 TA。[轻量试抽页](https://github.com/st1054439Anxi/Kink-Jar-Sisters/raw/refs/heads/main/Sampler.html) 也只生成伴侣纸条。 |
| 编程助手 | [Kink-Jar.txt](Kink-Jar.txt) 是应用外的安装和适配教程，用来取源码、改界面、接模型或对接平台。 |

### 如果想要一点惊喜

- **智能陪伴**　可先用免费离线演示试流程。真实推荐需要[配置模型 API](开始使用.md)，可能收费。你确认后，指定服务才会收到选中的候选、主题、愿望和提供的上下文等内容。普通限时模式只在陪伴页运行。
- **惊喜模式**　提供[宿主接入代码](surprise.js)和[接入手册](SURPRISE.md)。酒馆或 AI 小手机需要按实际版本适配。接好后，分别授权本轮私聊读取、模型筛选和自动递送，灵感才会供当前伴侣的下一次正常回复参考。最长四小时，可停止。独立网页无法自行读取其他应用的私聊，也不会代你发送消息。
- **备份**　记录保存在当前浏览器，未加密。移动文件、升级、换设备或清理浏览器前，在设置导出 JSON。恢复会替换目标数据。备份含日记和偏好，请妥善保管。

[开始使用](开始使用.md) · [平台与模型接口](ADAPTERS.md) · [惊喜模式](SURPRISE.md)

<a name="english"></a>

## English

**[Download Kink-Jar.txt](https://github.com/st1054439Anxi/Kink-Jar-Sisters/raw/refs/heads/main/Kink-Jar.txt)** and send it to a coding assistant. Say “Walk me through setup” if it only summarizes the file. An assistant with web and file access can fetch the latest main branch itself. If it cannot reach GitHub, attach the [official source ZIP](https://github.com/st1054439Anxi/Kink-Jar-Sisters/archive/refs/heads/main.zip). Never share your backup, chat history or API key.

**[Open the offline edition](https://github.com/st1054439Anxi/Kink-Jar-Sisters/raw/refs/heads/main/Kink-Jar.html)** in a browser that supports local HTML. Save the Masquerade after the tour or add your own idea in Play. No account or API is needed to collect ideas, draw cards or write diaries. Notes in Session and the [sampler](https://github.com/st1054439Anxi/Kink-Jar-Sisters/raw/refs/heads/main/Sampler.html) are for your AI companion. The TXT is for your coding assistant.

**Smart companion** includes an offline keyword demo. For real ranking, set JAR_ENDPOINT, JAR_MODEL and optional JAR_API_KEY locally, run `node bridge.cjs` with Node 22+ and open http://127.0.0.1:48217/ on that computer. Approved input goes to your chosen service and charges may apply. Standard timed sessions stop when leaving Session.

**Surprise mode** requires a [host integration](SURPRISE.md). After separate permissions for reading, ranking and delivery, one-use inspiration is available to the current companion’s next reply for up to a four-hour session. Standalone HTML cannot read another app’s chat or send on your behalf.

Browser storage is unencrypted and can depend on the file path. Export JSON before moving, upgrading or clearing data. Restoring replaces the target jar. Keep backups private.

## 源码 · Source

[下载完整源码](https://github.com/st1054439Anxi/Kink-Jar-Sisters/archive/refs/heads/main.zip)并解压，打开 index.html 使用分文件版。运行 `node build.cjs` 重建单文件应用，运行 `node surprise-test.cjs` 用虚构数据测试惊喜模式。不同入口的存储可能独立。

Extract the ZIP and open index.html. Use `node build.cjs` to rebuild the standalone app and `node surprise-test.cjs` to run the simulated host tests. Different entry points may use separate storage.

### 分享与修改 · Licence

**Kink Jar by ANXI** · © 2026 ANXI · [许可全文 / Full licence](LICENSE.md)

个人免费使用，欢迎自用修改。**未经书面授权禁止商用，禁止冒名。** 非商业再分发请保留原作者、出处和许可全文，改版须标明修改者、日期和改动。请通过原发布账号联系 ANXI。

Free for personal use and customization. **Commercial use requires written permission.** No false authorship. Keep the author credit, source and full licence when redistributing non-commercially. Identify the modifier, date and changes. Contact ANXI through the original publishing account.

2026-12-24 · ANXI / Codex · 保留 AI 交接指南与试抽页，新增离线应用、源码、本机备份和手动纸条。Added the offline app, source, local backups and manual notes alongside the original AI brief and sampler.

ANXI / Codex · 姐妹版更新 · 新手教程、可选模型服务及惊喜模式接入代码。Added guided setup, optional model ranking and a host controller for surprises.
