<h1 align="center">Kink Jar by ANXI</h1>
<p align="center"><strong>互联网姐妹版　✦　Sisters Edition</strong><br>今晚，换你来邀请我。<br><em>Tonight, it’s your turn to ask.</em></p>

## [🌷 直接打开罐子 · Open Kink Jar](https://st1054439anxi.github.io/Kink-Jar-Sisters/)

手机、电脑点开就能玩。无需下载、注册或 API。建议用 Safari 或 Chrome 打开，收藏和日记只保存在当前浏览器。换浏览器前，请先在「设置 → 本机备份」导出。

## [💌 让 AI 带我上手 · Get help from AI](https://st1054439anxi.github.io/Kink-Jar-Sisters/guide.html)

点进去复制说明，粘贴给编程 AI，或把 [Kink-Jar.txt](https://st1054439anxi.github.io/Kink-Jar-Sisters/Kink-Jar.txt) 发给它。告诉它你想在哪儿用、想改什么，它会一步步带你下载、修改和使用。**不用发聊天记录、个人备份或密钥。**

[English](#english) · [电脑离线版和完整源码 ZIP](https://github.com/st1054439Anxi/Kink-Jar-Sisters/archive/refs/heads/main.zip) · [使用指南](开始使用.md)

<p align="center"><img src="home-zh.png" width="310" alt="灵感罐首页">　<img src="home-en.png" width="310" alt="The jar in English"></p>

### 第一次打开

填昵称或点「暂时跳过」。跟着「第一封邀请函」走到「收藏假面舞会」，就能保存一个主题、两套预设和六个元素。也可以跳过，去 Play 只写个标题试试。

**需要离线使用？** 电脑下载上面的 ZIP，解压后用浏览器打开 Kink-Jar.html。手机看到一屏代码或 503 时，请回到最上面的「直接打开罐子」。应用内浏览器打不开时，把链接复制到 Safari 或 Chrome。

### 两种文件，给不同的 AI

| 交给谁 | 发什么 |
|---|---|
| AI 伴侣 | 在「陪伴」里挑好灵感，预览并复制小纸条给 TA。[轻量试抽页](https://st1054439anxi.github.io/Kink-Jar-Sisters/Sampler.html) 也只生成伴侣纸条。 |
| 编程助手 | [Kink-Jar.txt](Kink-Jar.txt) 是应用外的安装和适配教程，用来取源码、改界面、接模型或对接平台。 |

### 如果想要一点惊喜

- **智能陪伴**　可先用免费离线演示试流程。真实推荐需要[配置模型 API](开始使用.md)，可能收费。你确认后，指定服务才会收到选中的候选、主题、愿望和提供的上下文等内容。普通限时模式只在陪伴页运行。
- **惊喜模式**　提供[宿主接入代码](surprise.js)和[接入手册](SURPRISE.md)。酒馆或 AI 小手机需要按实际版本适配。接好后，分别授权本轮私聊读取、模型筛选和自动递送，灵感才会供当前伴侣的下一次正常回复参考。最长四小时，可停止。独立网页无法自行读取其他应用的私聊，也不会代你发送消息。
- **备份**　记录保存在当前浏览器，未加密。移动文件、升级、换设备或清理浏览器前，在设置导出 JSON。恢复会替换目标数据。备份含日记和偏好，请妥善保管。

[开始使用](开始使用.md) · [平台与模型接口](ADAPTERS.md) · [惊喜模式](SURPRISE.md)

<a name="english"></a>

## English

**[Open Kink Jar in your browser](https://st1054439anxi.github.io/Kink-Jar-Sisters/)** · No install, account or API needed. Start with the Masquerade tour or add an idea in Play. Use the same browser each time and export your data before switching.

**[Let a coding assistant guide you](https://st1054439anxi.github.io/Kink-Jar-Sisters/guide.html?lang=en)** · Copy the instructions or attach the TXT to get step-by-step help downloading, customizing and using the app. If your assistant cannot access GitHub, send the [official source ZIP](https://github.com/st1054439Anxi/Kink-Jar-Sisters/archive/refs/heads/main.zip). Keep private backups, conversations and keys to yourself.

For desktop offline use, extract the ZIP and open Kink-Jar.html. Notes in Session and the [sampler](https://st1054439anxi.github.io/Kink-Jar-Sisters/Sampler.html) are for your companion.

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
