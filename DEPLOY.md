# 部署说明 · 稿法 视频工厂

> 内部文档。站点为纯静态 + 一个 Pages Function（问卷回传记录）。

## 技术栈

- 零依赖静态站点：原生 HTML / CSS / JS
- 构建脚本：`build.mjs`（Node 20+，无第三方包）
- 托管：Cloudflare Pages（免费额度内）
- 回传接口：Cloudflare Pages Function `functions/api/intake.js`（可选，见「线索去向」）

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
| 案例成片实拍 | `.frame-shot` 放真实竖屏成片截图（9:16，完整不裁剪），暗底居中 + 投影 |

字体从 Google Fonts 加载，同时配置了完整本地 fallback 链，字体请求失败时版面不塌。

## 目录结构

```
src/
├── layout.html            # 页面模板（{{TITLE}}/{{BODY}}/{{NAV}}/{{FOOTER}}/{{GLOBAL}} 等占位）
├── pages/                 # 页面片段
│   ├── home.html          # 首页
│   ├── service.html       # 服务与交付
│   ├── cases.html         # 客户案例（列表 + 分类筛选）
│   ├── faq.html           # 客户常见问题（唯一事实源，结构化数据与 llms.txt 从这里抽取）
│   ├── agent.html         # 城市合伙人 · 代理合作
│   ├── about.html         # 关于稿法
│   ├── intake.html        # 在线填写（7 步向导 → A4 问卷）
│   └── contact.html       # 联系我们
└── assets/
    ├── site.css           # 设计系统（炭黑 + 纸色 + 放映暖黄）+ A4 打印样式
    ├── site.js            # 导航 / 滚动出场 / 案例筛选 / 7 步表单 / A4 问卷生成
    ├── logo.svg           # 品牌标识（keyline-icons film-fill）
    ├── og.svg             # 分享图源文件（1200×630）
    ├── og.png             # 社交分享图 1200×630（og:image 用，SVG 社交平台不认）
    ├── case-*.jpg         # 客户成片实拍截图（9:16，案例页与首页展示）
    └── wechat-qr.png      # 微信二维码（A4 问卷页脚用）

functions/api/intake.js    # 问卷回传记录（Pages Function，部署时由 wrangler 编译）
scripts/serve.mjs          # 本地静态预览（零依赖）
scripts/crop-qr.ps1        # 从微信导出的图里裁出二维码本体（换二维码时才需要）
public/_headers            # Cloudflare 缓存与安全响应头
build.mjs                  # 构建脚本：src → dist
seo.mjs                    # SEO/GEO 数据层：站点信息、联系方式、硬事实、FAQ 页面解析
wrangler.toml              # Pages 项目配置
```

构建产物除 HTML 外还包含 `sitemap.xml`、`robots.txt`、`llms.txt`、`llms-full.txt`。

### 资源缓存与版本号

`build.mjs` 会计算 `src/assets/` 全部内容的 SHA-256 短摘要（8 位），作为资源版本号，
自动替换构建产物里所有 `/assets/xxx` 引用为 `/assets/xxx?v=<哈希>`。

这样做的好处：资源内容一变，URL 就变，Cloudflare 边缘缓存与浏览器缓存自动失效，
不会出现「HTML 是新的、JS 还是旧的」这种混合状态。

> 踩过的坑：早期版本把版本号写死成 `?v=2`，同时 `_headers` 里给 `/assets/*` 加了
> `immutable, max-age=31536000`。改完代码 push 后，边缘缓存仍持续返回旧 JS
> （`Age: 65937`），页面 HTML 是新的但交互逻辑还是旧的，两个域名表现一致。
> 内容哈希版本号就是为了根治这个问题——不要再把版本号改回固定值。

`_headers` 规则：
- `/assets/*` → 强缓存 1 年（URL 带哈希，内容不变就是同一份，可安全缓存）
- HTML → `max-age=0, must-revalidate`（Cloudflare Pages 默认，保证新版本立即生效）

构建产物在 `dist/`。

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
| `/intake/` | 在线填写（7 步向导 → 生成 A4 需求问卷） |
| `/contact/` | 联系我们 |
| `/sitemap.xml` | 站点地图（绝对 URL + lastmod + priority） |
| `/robots.txt` | 抓取策略（放开主流搜索引擎与 AI 爬虫） |
| `/llms.txt` | 给大模型读的站点说明书（速览版） |
| `/llms-full.txt` | 给大模型读的完整站点说明书 |

## SEO / GEO

站点信息、联系方式、硬事实统一写在 `seo.mjs`，由 `build.mjs` 注入：

- head 标签：canonical、robots meta、Open Graph、Twitter Card（分享图为 `/assets/og.png`）
- JSON-LD：`Organization` + `ProfessionalService` + `WebSite` + `WebPage` + `BreadcrumbList` + `ImageObject`，
  按页面追加 `Service` / `FAQPage` / `Article` / `ItemList`
- `sitemap.xml`：绝对 URL，带 `lastmod` / `changefreq` / `priority`
- `robots.txt`：显式允许 24 个主流 AI 爬虫（GPTBot、ClaudeBot、PerplexityBot 等），`User-agent: *` 仅禁 `/api/`
- `llms.txt` / `llms-full.txt`：把「做什么、怎么收费、交付什么」写成可直接摘引的纯文本

> 注意：结构化数据里不要编造 `aggregateRating`。Google 会把虚假评价标记视为违规，
> 宁可只写 `ProfessionalService` 的业务信息。

正文的硬数据（起订量、计费方式、产能、交付数据等）以 `.facts-table` 表格呈现，
既方便人读，也方便 AI 抽取成结构化答案。

### FAQ 只有一份

`src/pages/faq.html` 是 FAQ 的**唯一事实源**。构建时 `seo.mjs` 的 `parseFaqHtml()`
从该页面抽取问答，再分别喂给 JSON-LD 的 `FAQPage` 和 `llms-full.txt`——
三处内容逐字一致，不存在「正文改了、结构化数据没改」的漂移。

页内结构约定（改页面时保持这套写法）：

```html
<details class="faq" id="q01" data-short="可以接哪些行业" open>
  <summary>问题写这里</summary>
  <div class="ans">答案写这里，段落之间用 <br><br> 分隔。</div>
</details>
```

- `id="qNN"`：锚点，左侧目录自动按顺序编号并生成链接
- `data-short="..."`：左侧目录显示的短标题（不写则自动取问题去掉问号）
- 答案里的 `<strong>` 会在抽取时被去掉，结构化数据与 llms.txt 里是纯文本

左侧目录条目数、页面标题里的「N 个问题」、`llms.txt` 里的「共 N 条」都由抽取结果自动填，
页面上用 `{{FAQ_COUNT}}` 和 `{{FAQ_INDEX}}` 占位，不要再手写数字。

> 早期版本在 `seo.mjs` 里另存了一份问答，与 `faq.html` 并行维护，两边很容易对不上，
> 已经改成页面单源。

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
- `/intake/` 走完 7 步，第 7 步勾选同意后生成 A4 问卷：
  - 工具栏编号与问卷内「问卷编号」一致
  - 高度 ≤ 295mm（单页 A4），打印不跨页
  - 页脚出现微信二维码与 `zsy80118`
- `/faq/` 折叠项可展开
- 移动端（≤1080px）显示汉堡菜单，≤720px 单列布局
- `/sitemap.xml`、`/robots.txt` 可访问
- `/llms.txt`、`/llms-full.txt` 可访问且 `Content-Type: text/plain`
- 分享卡：微信/微博/推特抓 `og:image` 时应拿到 `/assets/og.png`（不是 `.svg`）
- 结构化数据：首页与 `/faq/` 的 JSON-LD 可被 Google 富媒体测试工具识别

## 内容维护

| 要改什么 | 改哪里 |
| --- | --- |
| 品牌名、联系方式、地址、备案号 | `seo.mjs` 的 `SITE` / `CONTACT` |
| 硬事实（起订量、计费、产能、交付数据） | `seo.mjs` 的 `FACTS`（正文表格在 `src/pages/*.html`） |
| FAQ 问答 | `src/pages/faq.html`（唯一来源，结构化数据与 llms.txt 自动同步） |
| 案例列表与数据 | `build.mjs` 中 `CASES` 数组 + `CASE_BODY` |
| 导航项 | `build.mjs` 中 `NAV` 数组 |
| 页面文案 | `src/pages/*.html` |
| 配色 / 版式 | `src/assets/site.css` |

改完执行 `node build.mjs` 重新构建即可生效。

## 线索去向

**主渠道是微信。** 用户填完表单后得到一份 A4 需求问卷，打印或存成 PDF，扫码加
微信发给我们。这份问卷本身带编号（`GF-YYYYMMDD-NNN`），线上填写的资料会
自动印在 §01，其余空栏供手写补充，素材清单供打勾。

`functions/api/intake.js` 是**可选的辅助记录**：把填表内容 `console.log` 到 Pages
Functions 日志（控制台 → 该项目 → Functions → 实时日志），不落库、不影响主流程。
接口不可用时前端会降级——问卷照常生成，只在工具栏提示一句。

需要把线索同时送到邮件/CRM/企微机器人时，在该函数里追加转发即可，已预留钩子：

```bash
# 控制台 → Settings → Environment Variables 添加
INTAKE_WEBHOOK = https://example.com/your-webhook
```

设置后，问卷内容会以 JSON POST 到该地址。

## 已知限制

- 微信二维码 `src/assets/wechat-qr.png` 是从微信「我的 → 二维码」导出的图里裁出来的
  二维码本体（400×400，1 位黑白 PNG，约 18KB）。换微信号时重新导出，然后跑：
  ```powershell
  powershell -NoProfile -ExecutionPolicy Bypass -File scripts/crop-qr.ps1 "C:\path\to\新二维码.jpg"
  ```
  脚本会自动定位中部深色像素的包围盒、裁成正方形、阈值化去噪点。
  昵称「盖茨飞」在 `seo.mjs` 的 `CONTACT.wechatName` 里改。
- 问卷页脚会显示地址与座机，如不想公开可从 `seo.mjs` 的 `CONTACT` 里去掉对应字段。
- 不落库、无限流、无验证码；公网暴露后需自行加防护（Cloudflare WAF / Turnstile）。
- 案例页的「成片画面」为真实竖屏成片截图，放在 `src/assets/case-*.jpg`（9:16，建议 1080×1920、JPEG 质量 72 左右）。
  换图只需替换同名文件；`build.mjs` 的 `CASES` 里 `shot` / `shotAlt` 字段控制引用路径与图片说明，
  构建时若引用的图片不存在会直接报错中止。
- 无后台管理系统，文案与案例需改代码后重新构建。
