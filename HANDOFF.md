# 博客项目交接状态（大圣Ai自习室）

> 本文件是给新会话看的：目标、产物、已确认参数、遗留项。本文最后更新：2026-12-13。

## 站点
- 正式域名：https://dashengai.net （阿里云注册，NS 已指向 Cloudflare，2026-12-13 绑定 Pages）
- 旧地址：https://dashengai.pages.dev （Worker 里 301 到正式域名；API 不跳）
- www.dashengai.net 也 301 到裸域名
- Cloudflare zone id：`2ca4e7a11c53fbc3b4d4371a87a0add6`；NS：rajeev / ursula.ns.cloudflare.com
- 仓库：GitHub `dsAI-Q/blog`，分支 `main`，git push 后 GitHub Actions 约 1 分钟自动部署
- 本地项目：`C:\Users\ASUS\.dsh\bot\workspace\blog`
- 版权信息：/edit/ 用 Basic 认证 `dashai` / `100200`（public/_worker.js）

## 最近完成（均已上线）
- 讨论区：`/discuss/` 发帖 + 文章底部留言 + 管理后台 `/edit/discuss/`，数据在 Cloudflare D1 `dashengai-discuss`（id 258d6eac-70e5-4104-b380-afca9e2222f3），不进仓库
- 文章阅读量：D1 计数，同浏览器 24h 一次，文章页显示“xx 次阅读”
- 全站累计访问量：D1 自建 PV（表 `site_pv` / `site_pv_daily` / `site_pv_seen`），接口 `POST|GET /api/pv`，同浏览器 30 分钟内只算一次，排除机器人；首页横幅右下角显示「累计访问 实际×50」，先用 localStorage 缓存值即时显示再刷新。2026-12-13 用历史文章阅读量（402）做了初始基数
- 访问统计：Cloudflare Web Analytics 已弃用（insights 域名国内连不上，收不到数）
- 首页深色化 + 全屏流体背景：`webgl-fluid`（MIT，vendored 在 src/scripts/webgl-fluid.mjs），深色变量在 public/dark-home.css（不参与 @layer）
- 流体参数：SIM 128 / DYE 1024 / curl 30 / splatForce 4200 / SPLAT_RADIUS 0.16 / DENSITY_DISSIPATION 0.8 / COLOR_UPDATE_SPEED 10 / TRANSPARENT
- 空闲漂烟：关掉库自带 AUTO，在 src/pages/index.astro 里用虚拟指针在底部（y≈0.95）缓慢来回，约 10 次/秒，连续出烟；真实鼠标移动后暂停 1.8 秒
- 开关：右下角「关闭背景动效」，状态存 localStorage（key `dsh.fluid`）
- 一对一陪练课程表页 `/vip/schedule/`（内容 `src/content/pages/schedule.md`，原稿 `D:\ai-work\ComfyUI课程表_完善版_v2.0.md`）；`/vip/` 简介提到 AI 智能体 / 本地大模型部署 / 软件定制开发并链接课程表
- 代理商推广页 `/agent/`（Base 新增 `bare` 参数：无导航无页脚、无收款码、无站内链接）；顶部品牌/标题/两个套餐价/微信 QQ + 完整课程表；价格和联系方式存 D1 `site_config` 表（key `agent_page`，接口 `GET /api/agent-config`、`GET|POST /edit/api/agent-config`），后台 `/edit/agent/` 修改，改完刷新即生效；正文里的「500 元 / 2000 元」也会跟着替换
- 宽表格修复：所有 `.prose table` 由 Base 里的内联脚本包上 `.table-scroll cols-N`（可横向滚动）；`.vip-prose` 才保留「前两列 nowrap」；3 列表最后列最小宽 11rem

## 设计约定
- 只有首页深色；文章页、提示词页、讨论区保持浅色
- 中文排版不用 ch 限宽：正文 52em，标题区/报名卡片统一 66em
- 提示词库页面标题「AI视觉提示词库」：左右两大框（左 MiniMax H3 257 条、右其他模型 28 条），每框内提示词两列排；页面容器 112rem 宽；列表按创建时间倒序，新提示词排最上面（sort 字段已不参与排序）
- 提示词数据 2026-12-17 起存 D1 表 `prompts`（id/title/origin/category/model/kind/source/len/sort/body），后台 `/edit/prompts/`（同 /edit/ Basic 登录）可增删改、搜索、导出/导入 JSON；/prompts/ 与首页数量都走 `/api/prompts`（`?stats=1`、`?full=1`），改完刷新即生效，不用重新构建。旧的 src/data/prompts.ts 与 public/prompts-data.json 已删
- 大文件不进 git（视频/整合包），图片每篇 ≤1 MB

## 遗留/可选
- 仓库仍公开；用户问过改私有，暂未决定（改私有后 /edit/ 读列表必须带 token）
- Web Analytics 目前只登记了 `dashengai.pages.dev` 一个站点，新域名 `dashengai.net` 还没加，统计可能不记；要在 Cloudflare → Web Analytics → 添加站点，拿到新 token 后换掉 src/layouts/Base.astro 里的旧 token
- 首页流体如觉得浓淡不合适，调 index.astro 里 drift 的角速度(0.9)、幅度(0.42)，以及库参数 DENSITY_DISSIPATION / SPLAT_RADIUS
- 文章页若也想加流体，需要单独评估（会牺牲阅读对比度）

## 常用命令
```powershell
cd C:\Users\ASUS\.dsh\bot\workspace\blog
$env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd run build
node scripts/cf.mjs GET "/accounts/11583947c8bc35da9207652cfdd6e454/pages/projects/dashengai/deployments?per_page=1"
```
