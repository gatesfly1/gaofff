# 部署说明 · 稿法 视频工厂

> 内部文档。站点为纯静态 + 一个 Pages Function（在线提交表单）。

## 技术栈

- 零依赖静态站点：原生 HTML / CSS / JS
- 构建脚本：`build.mjs`（Node 20+，无第三方包）
- 托管：Cloudflare Pages（免费额度内）
- 表单接口：Cloudflare Pages Function `functions/api/intake.js`

## 设计方向

「剪辑台 / 放映单据」——不用常见的深色 SaaS 卡片模板，而是借视频行业自己的语言：

| 元素 | 实现 |
| --- | --- |
| 主色 | 炭黑 `#0C0D0F` + 纸色 `#F2EFE8`，单一强调色为放映机暖黄 `#FFB020` |
| 中文标题 | Noto Serif SC（衬线＝稿件感，呼应「稿法」），fallback 宋体 |
| 标注系统 | IBM Plex Mono：编号、时间码、金额、状态一律等宽 |
| 胶片齿孔 | `.perf` 渐变条，分隔区块 |
| 帧号 / 时间码 | 案例卡左上 `A-001`、右下 `00:00:15:00` |
| 生产排期单 | 首页右侧 `.schedule`，逐帧列出当日在产片子 |
| 作业单编号 | 每个区块 `§ 01 / § 02 …` |
| 蓝图网格 + 噪点 | `body::before/::after` 铺底 |
| 案例成片示意 | `.shot`：暗角 + 扫描线 + 噪点 + 字幕条 + 进度条 |

字体从 Google Fonts 加载，同时配置了完整本地 fallback 链，字体请求失败时版面不塌。

## 目录结构

```
src/
├── layout.html            # 页面模板（{{TITLE}}/{{BODY}}/{{NAV}}/{{FOOTER}} 等占位）
├── pages/                 # 页面片段
│   ├── home.html          # 首页
│   ├── service.html       # 服务与交付
│   ├── cases.html         # 客户案例（列表 + 分类筛选）
│   ├── faq.html           # 客户常见问题（12 问）
│   ├── agent.html         # 城市合伙人 · 代理合作
│   ├── about.html         # 关于稿法
│   ├── intake.html        # 在线提交（7 步向导）
│   └── contact.html       # 联系我们
└── assets/
    ├── site.css           # 设计系统（炭黑 + 纸色 + 放映暖黄）
    ├── site.js            # 导航 / 滚动出场 / 案例筛选 / 7 步表单
    ├── logo.svg           # 品牌标识（胶片齿孔 + 播放三角）
    └── og.svg             # 分享图（1200×630）

functions/api/intake.js    # 表单接收（Pages Function，部署时由 wrangler 编译）
scripts/serve.mjs          # 本地静态预览（零依赖）
public/_headers            # Cloudflare 缓存与安全响应头
build.mjs                  # 构建脚本：src → dist
wrangler.toml              # Pages 项目配置
```

构建产物在 `dist/`，共 20 个文件、约 169 KB。

## 页面与路由

| 路径 | 内容 |
| --- | --- |
| `/` | 首页 |
| `/service/` | 服务与交付 |
| `/cases/` | 客户案例列表 |
| `/cases/huiguorou/` | 案例：湟江回锅肉公园店 |
| `/cases/barbershop/` | 案例：县城理发店 |
| `/cases/burger/` | 案例：鲜肉汉堡店 |
| `/cases/huiguorou-2/` | 案例：回锅肉公园店第二批 |
| `/faq/` | 客户常见问题 |
| `/agent/` | 城市合伙人 · 代理合作 |
| `/about/` | 关于稿法 |
| `/intake/` | 在线提交（7 步向导） |
| `/contact/` | 联系我们 |

## 本地开发

```bash
node build.mjs          # 或 npm run build
node scripts/serve.mjs  # http://localhost:4321
```

## 部署到 Cloudflare Pages

### 1. 登录

```bash
npx wrangler login
```

### 2. 部署

```bash
npm run deploy
# 等价于：node build.mjs && npx wrangler pages deploy
```

首次部署若提示 `gaofa-video-factory` 项目不存在，选择创建。上线后地址为
`https://gaofa-video-factory.pages.dev`。

### 3. 绑定自定义域名

Cloudflare 控制台 → Workers & Pages → gaofa-video-factory → Settings → Domains →
Add Custom Domain。域名需已托管在 Cloudflare（NS 已指向）。

### 4. 验证清单

- 首页 `/` 正常渲染，hero 两台手机样机可见
- `/cases/` 点击「餐饮」分类能过滤
- `/intake/` 走完 7 步，第 7 步勾选同意后提交，返回回执编号
- `/faq/` 折叠项可展开
- 移动端（≤1080px）显示汉堡菜单，≤720px 单列布局
- `/sitemap.xml`、`/robots.txt` 可访问

## 内容维护

| 要改什么 | 改哪里 |
| --- | --- |
| 品牌名、联系方式、地址、备案号 | `build.mjs` 顶部 `SITE` / `CONTACT` 常量 |
| 案例列表与数据 | `build.mjs` 中 `CASES` 数组 + `CASE_BODY` |
| 导航项 | `build.mjs` 中 `NAV` 数组 |
| 页面文案 | `src/pages/*.html` |
| 配色 / 版式 | `src/assets/site.css` |

改完执行 `node build.mjs` 重新构建即可生效。

## 表单数据去向

`functions/api/intake.js` 当前只把提交内容 `console.log` 到 Pages Functions 日志
（Cloudflare 控制台 → 该项目 → Functions → 实时日志），不落库。

需要把线索送到微信/邮件/CRM 时，在该函数里追加转发即可，已预留钩子：

```bash
# 控制台 → Settings → Environment Variables 添加
INTAKE_WEBHOOK = https://example.com/your-webhook
```

设置后，提交内容会以 JSON POST 到该地址。

## 已知限制

- 表单不落库、无限流、无验证码；公网暴露后需自行加防护（Cloudflare WAF / Turnstile）。
- 案例页的「成片画面」为 CSS 绘制的示意图（暗角 + 扫描线 + 噪点），不是真实视频帧；
  接入真实素材时替换 `src/pages/cases.html` 与 `build.mjs` 中 `buildCasePage()` 的
  `.shot` 部分。
- 无后台管理系统，文案与案例需改代码后重新构建。
