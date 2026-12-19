---
title: "OpenAI Skydive 火了！开源克隆体72小时爆发：Freefall 两天2.5万星，动嘴就能操作电脑，支持Win/mac/安卓！"
description: "OpenAI Skydive 刚推出不到一天，开源平替 Freefall 两天就拿到 2.5 万星：动嘴就能操作电脑，支持 Windows / macOS/安卓，还能接 Ollama、LM Studio 本地免费跑。"
date: 2026-12-19
tags: [教程, 工具]
draft: false
pinned: false
---
最近，OpenAI 刚刚推出的 Skydive 彻底火了！这是一种全新的电脑交互方式，让你真正实现动动嘴就能操作电脑。无论是打开软件、浏览网页，还是处理各种繁琐的日常任务，你只需要通过语音或文字告诉它想做什么，它就能实时观察你的电脑屏幕，自动规划并执行相应的操作。简单来说，就是你负责发号施令，AI 负责动手干活！

![](/uploads/freefall-20261219/01.webp)

更令人意想不到的是，Skydive 发布还不到24小时，开发者们就已经推出了两款开源平替，其中一款名为 **Freefall** 的开源项目，短短两天就在 GitHub 上狂揽2.5万颗星！它不仅支持 Windows 和 macOS 双平台，还能直接接入 OpenAI、Claude、Gemini 等主流大模型，甚至可以通过 Ollama 和 LM Studio 在本地免费运行。

![](/uploads/freefall-20261219/02.webp)

同时，它还提供了三种不同的操作模式，支持实时语音交互、后台操作以及随时中断，让普通用户也能轻松体验 AI 自动操控电脑的乐趣！接下来我们就给大家详细演示下如何进行本地安装使用！

## 本地部署

### 一、安装 Freefall

Freefall 现在已经开源发布在 Github 开源社区，任何人都可以直接下载，免费安装使用。对接本地开源AI模型，无限API、不消耗Token，愉快的替代 OpenAI Skydive 语音操控电脑。目前总共有3个版本，分别可以在Mac/Win/安卓上使用。

**1、Mac 版：** 【[点击前往](https://github.com/walidboulanouar/freefall)】备用网盘：[【点击下载】](https://git.cloudeop.com/repo.php?id=ed55646a)

**2、Windows 版：** 【[点击前往](https://github.com/lingdujieshuo/freefall-windows/releases/tag/v0.2.8)】备用网盘：[【点击下载】](https://git.cloudeop.com/repo.php?id=9e81e4b7)

**3、安卓版：** 【[点击前往](https://github.com/fundotinc/joyride)】备用网盘：[【点击下载】](https://git.cloudeop.com/repo.php?id=e859141d)

![](/uploads/freefall-20261219/03.webp)

这是开源项目 [walidboulanouar/freefall](https://github.com/walidboulanouar/freefall)（MIT，macOS 菜单栏应用）的 **Windows 桌面版**。上游的 Windows 部分只有一个命令行预览（只能演练、没有界面、没有语音、不能真正操作）；这个仓库在它的 Rust 底层之上做了一个完整的托盘应用：

- **托盘应用 + 简体中文、繁體中文和英文面板**：输入或按住说话下任务，实时看到它的思考、每一步命令和结果。
- **按住说话**：默认 `Ctrl+Alt+Space`，松开即发送；中文识别（`zh`）。
- **四种模式**：演练（只标出要点哪里，默认）/ 指引（讲解并指给你看）/ 后台（只在选定的一个应用里用 UI 自动化操作，不动你的鼠标键盘）/ 接管（真实控制鼠标键盘，需先在设置里同意）。
- **屏幕浮层**：一个小水滴飞到它要点的位置，并画出圈、箭头和高亮；默认向 Windows 请求从屏幕捕获中隐藏浮层和主面板，可分别开启录制。
- **本次任务授权**：接管和后台模式开始时可选择“允许本次任务”或“逐步确认”。60 秒未选择自动取消。
- **随时停止**：连按两次 `Esc` 停止一切；你一动鼠标或键盘，接管模式立即暂停。
- **LocModel 本机模型（默认）**：配合 [LocModel](https://locmodel.com/) 在自己电脑上跑模型，截图和对话都不出电脑、不花钱；设置里一键“检测 LocModel”自动填好地址和模型。模型下载器：[LocModel 下载器](https://github.com/dsAI-Q/locmodel-downloader)。
- **任意模型**：OpenRouter、OpenAI、Anthropic、Gemini、DeepSeek，或本机的 Ollama / LM Studio，以及任意 OpenAI 兼容接口（硅基流动、阿里百炼、vLLM 等）。
- **Key 只存在 Windows 凭据管理器**里，只在启动“大脑”时交给它，不写入任何文件。

### 工作原理

```
麦克风 / 输入框 ──► 大脑（Python，127.0.0.1，随应用启动）──► 模型服务商
      ▲                     │  一行一条命令：click / type / press / scroll ...
      │                     ▼
  面板 + 浮层  ◄──  Windows 客户端（Rust）：截屏、UI 自动化、鼠标键盘、安全闸
```

- **大脑**就是上游的 Python 规划器（`freefall serve`），只监听本机回环地址，并用一次性的“主人令牌”（HMAC 证明）只为这个应用服务，其他本地程序连不上。
- **Windows 客户端**是上游的 Rust 共享核心（协议、会话、安全与隐私规则）加 Windows 后端：Windows.Graphics.Capture 截屏、UI Automation 读取控件（从不读取密码框）、SendInput / 窗口消息输入、低级键鼠钩子（两次 Esc、接管暂停）。
- **托盘应用**（`clients/windows-app`，Tauri 2）负责界面、设置、语音、确认弹窗和浮层。

![](/uploads/freefall-20261219/04.webp)

安卓版操作非常流畅，自己去下载安装使用即可，安卓版：【[点击前往](https://github.com/fundotinc/joyride)】下载

<div style="border:2px solid #e53935;background:#fff5f5;border-radius:12px;padding:16px 20px;margin:28px 0;line-height:1.9;color:#b71c1c">
<p><strong style="color:#d32f2f">大圣AI整合包及解密工具网盘链接：</strong><a href="https://pan.quark.cn/s/c3844448249d">https://pan.quark.cn/s/c3844448249d</a></p>
<p><strong style="color:#d32f2f">「Minimax-H3整合包」链接：</strong><a href="https://pan.quark.cn/s/b2144e44781c">https://pan.quark.cn/s/b2144e44781c</a></p>
<p><strong style="color:#d32f2f">更多高质量工作流使用和下载：</strong><a href="https://dashengai.net/">https://dashengai.net/</a></p>
<p><strong style="color:#d32f2f">RH双平台，注册送1000积分：</strong><br>国内CN站：<a href="https://www.runninghub.cn?inviteCode=cn-v1038">https://www.runninghub.cn?inviteCode=cn-v1038</a><br>Ai自由站：<a href="https://www.runninghub.ai?inviteCode=rh-v1079">https://www.runninghub.ai?inviteCode=rh-v1079</a></p>
<p><strong style="color:#d32f2f">comfyui学习基地：</strong><br>大圣Ai-BLOG：<a href="https://dashengai.pages.dev/">https://dashengai.pages.dev/</a><br>油管频道：<a href="https://youtu.be/p0uEXwDDAeI">https://youtu.be/p0uEXwDDAeI</a><br>UP主B站：<a href="https://space.bilibili.com/2083795366">https://space.bilibili.com/2083795366</a><br>电报Telegram：<a href="https://t.me/xiaozcomfyui">https://t.me/xiaozcomfyui</a><br>X推特：<a href="https://x.com/dashengai_comfy">https://x.com/dashengai_comfy</a><br>公众号：大时代Ai<br>大圣Ai自习室QQ学习群：1051067251</p>
<p><strong style="color:#d32f2f">更多高质量工作流使用和下载：</strong><a href="https://docs.qq.com/doc/p/425ff71f35534e92d83b857d6a2b576f147a3215">https://docs.qq.com/doc/p/425ff71f35534e92d83b857d6a2b576f147a3215</a></p>
</div>
