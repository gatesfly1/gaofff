/**
 * 稿法 视频工厂 · 静态站点构建脚本
 *
 * 输入：src/pages/*.html（页面片段）+ src/layout.html（模板）
 * 输出：dist/（可直接作为 Cloudflare Pages 构建产物）
 *
 * 无第三方依赖，模板语法为 {{TOKEN}} 简单替换。
 */
import { readFile, writeFile, mkdir, rm, readdir, cp } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  SITE as SEO_SITE,
  CONTACT as SEO_CONTACT,
  pageGraph,
  serviceNode,
  faqNode,
  articleNode,
  caseListNode,
  llmsTxt,
  robotsTxt,
  sitemapXml,
  parseFaqHtml,
} from "./seo.mjs";

const root = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(root, "src");
const dist = path.join(root, "dist");

const SITE = {
  name: "稿法视频工厂",
  brand: "稿法",
  sub: "视频工厂",
  tagline: "AI 视频工厂 · 电子传单",
};

const NAV = [
  { href: "/service/", text: "服务与交付", key: "service", no: "01" },
  { href: "/cases/", text: "客户案例", key: "cases", no: "02" },
  { href: "/faq/", text: "客户常见问题", key: "faq", no: "03" },
  { href: "/agent/", text: "代理商", key: "agent", no: "04" },
  { href: "/about/", text: "关于稿法", key: "about", no: "05" },
];

const CASES = [
  {
    slug: "huiguorou",
    cat: "餐饮",
    cat2: "回锅肉小馆",
    title: "湟江回锅肉公园店：5 天 6666 播放，10 多桌新客",
    lead: "新号 5 天累计播放 6666 次，每天带来 10 多桌新客，第二个月起 90% 的顾客是新面孔。",
    date: "2026-12-17",
    stat: "6666",
    statLabel: "5 天累计播放",
    frameNo: "A-001",
    frameTitle: "湟江回锅肉公园店",
    frameSub: "下班后想吃口热的",
    tc: "00:00:15:00",
    shot: "/assets/case-huiguorou.jpg",
    shotAlt: "湟江回锅肉公园店成片：新号 5 天累计播放 6666 次",
  },
  {
    slug: "barbershop",
    cat: "美业",
    cat2: "县城理发店",
    title: "县城理发店：两条成片，预约排到下周",
    lead: "两条成片分别跑到 327 和 368 播放，店里开始有人拿着视频来问同款发型。",
    date: "2026-12-14",
    stat: "368",
    statLabel: "单条最高播放",
    frameNo: "A-002",
    frameTitle: "排队也值，十分钟剪完",
    frameSub: "县城理发店",
    tc: "00:00:15:00",
    shot: "/assets/case-barbershop.jpg",
    shotAlt: "县城理发店成片：单条最高播放 368 次",
  },
  {
    slug: "burger",
    cat: "零售",
    cat2: "鲜肉汉堡",
    title: "鲜肉汉堡店：2450 与 1585 播放，外卖单量翻倍",
    lead: "同一天发布的两条视频，分别跑到 2450 和 1585 播放，外卖平台的进店量跟着上涨。",
    date: "2026-12-11",
    stat: "2450",
    statLabel: "单条播放",
    frameNo: "A-003",
    frameTitle: "6 块 8 起，鲜肉汉堡",
    frameSub: "现做现装，出炉就装袋",
    tc: "00:00:15:00",
    shot: "/assets/case-burger.jpg",
    shotAlt: "鲜肉汉堡店成片：单条播放 2450 次",
  },
  {
    slug: "huiguorou-2",
    cat: "餐饮",
    cat2: "回锅肉小馆",
    title: "回锅肉公园店第二批：308 / 1389 / 830，持续日更不断档",
    lead: "第二批 30 条继续排产，单条播放 308 到 1389 不等，账号保持日更。",
    date: "2026-12-09",
    stat: "1389",
    statLabel: "第二批单条最高",
    frameNo: "A-004",
    frameTitle: "持续日更，不断档",
    frameSub: "回锅肉公园店第二批",
    tc: "00:00:15:00",
    shot: "/assets/case-huiguorou-2.jpg",
    shotAlt: "回锅肉公园店第二批成片：单条最高播放 1389 次",
  },
];

// 联系方式统一由 seo.mjs 提供，避免两处维护不一致
const CONTACT = SEO_CONTACT;

function navHtml(active) {
  return NAV.map(
    (n) =>
      `<a href="${n.href}" class="${n.key === active ? "is-active" : ""}"><i>${n.no}</i>${n.text}</a>`
  ).join("\n        ");
}

// 资源版本号：assets 目录下所有文件内容的哈希短摘要
async function assetVersion() {
  const dir = path.join(src, "assets");
  const files = (await readdir(dir)).sort();
  const h = createHash("sha256");
  for (const f of files) {
    h.update(f);
    h.update(await readFile(path.join(dir, f)));
  }
  return h.digest("hex").slice(0, 8);
}

function footerHtml() {
  return `
      <div class="footer-grid">
        <div>
          <a class="brand" href="/" aria-label="${SITE.brand}${SITE.sub} 首页">
            <img src="/assets/logo.svg" alt="${SITE.brand}">
            <span class="word"><b>${SITE.brand}</b><span>${SITE.sub}</span></span>
          </a>
          <p class="desc">你提供项目资料和随手拍的素材，我们把市场调查、卖点策划、文案脚本和成片一次做完，每天都有视频可发。</p>
          <a class="btn btn-primary btn-sm footer-cta" href="/intake/">免费生成需求问卷</a>
        </div>

        <div>
          <h4>了解稿法</h4>
          <ul>
            <li><a href="/service/">服务与交付</a></li>
            <li><a href="/cases/">客户案例</a></li>
            <li><a href="/faq/">客户常见问题</a></li>
            <li><a href="/agent/">代理商</a></li>
            <li><a href="/about/">关于稿法</a></li>
            <li><a href="/intake/">免费生成需求问卷</a></li>
            <li><a href="/contact/">联系我们</a></li>
          </ul>
        </div>

        <div>
          <h4>快速入口</h4>
          <ul>
            <li><a href="/intake/">在线生成需求问卷</a></li>
            <li><a href="/cases/">客户成片与数据</a></li>
            <li><a href="/faq/">客户常见问题</a></li>
            <li><a href="/agent/">代理商合作</a></li>
            <li><a href="/llms.txt" rel="nofollow">llms.txt（AI 站点说明书）</a></li>
          </ul>
        </div>

        <div>
          <h4>联系我们</h4>
          <ul>
            <li>邮箱：${CONTACT.email}</li>
            <li>手机：${CONTACT.phone}</li>
            <li>座机：${CONTACT.landline}</li>
            <li>微信：${CONTACT.wechat}</li>
            <li>地址：${CONTACT.address}</li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>Copyright © 2026 ${SITE.brand} ${SITE.sub} · 保留所有权利</span>
      </div>`;
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

// 引用了但文件不在 src/assets/ 里的图片，构建期就报错，
// 免得线上出现 404 的空格子。
function assertAssetsExist(html, from) {
  const refs = [...html.matchAll(/\/assets\/([A-Za-z0-9._-]+)/g)].map((m) => m[1]);
  for (const name of new Set(refs)) {
    if (!existsSync(path.join(src, "assets", name))) {
      throw new Error(`${from} 引用了不存在的静态资源：/assets/${name}`);
    }
  }
}

// 页面运行时配置：联系方式等，前端生成问卷时读取
function globalJson() {
  return JSON.stringify({
    wechat: CONTACT.wechat,
    wechatName: CONTACT.wechatName,
    phone: CONTACT.phone,
    landline: CONTACT.landline,
    email: CONTACT.email,
    address: CONTACT.address,
    qr: existsSync(path.join(src, "assets", "wechat-qr.png")),
  });
}

/**
 * 各页面的 SEO 配置：路由路径、面包屑、og:type、额外的结构化数据节点。
 * key 是页面文件名去掉 .html。
 *
 * FAQ 页的结构化数据来自 /faq/ 页面本身（faq 参数），所以这里是函数。
 */
function pageSeo(faq) {
  return {
    home: { path: "/", breadcrumb: [], ogType: "website" },
    service: {
      path: "/service/",
      breadcrumb: [{ name: "服务与交付", path: "/service/" }],
      ogType: "article",
      extra: [serviceNode()],
    },
    cases: {
      path: "/cases/",
      breadcrumb: [{ name: "客户案例", path: "/cases/" }],
      ogType: "website",
      extra: [caseListNode()],
    },
    faq: {
      path: "/faq/",
      breadcrumb: [{ name: "客户常见问题", path: "/faq/" }],
      ogType: "website",
      extra: [faqNode(faq)],
    },
    agent: {
      path: "/agent/",
      breadcrumb: [{ name: "城市合伙人", path: "/agent/" }],
      ogType: "article",
    },
    about: {
      path: "/about/",
      breadcrumb: [{ name: "关于稿法", path: "/about/" }],
      ogType: "about",
    },
    intake: {
      path: "/intake/",
      breadcrumb: [{ name: "在线填写", path: "/intake/" }],
      ogType: "website",
    },
    contact: {
      path: "/contact/",
      breadcrumb: [{ name: "联系我们", path: "/contact/" }],
      ogType: "website",
    },
  };
}

/** FAQ 页左侧目录：按页面里的问答顺序生成，编号与锚点都来自 data */
function faqIndexHtml(items) {
  return items
    .map(
      (f, i) =>
        `        <a href="#${f.id}"><b>${String(i + 1).padStart(2, "0")}</b>${f.short}</a>`
    )
    .join("\n");
}

async function main() {
  if (existsSync(dist)) await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });

  const layout = await readFile(path.join(src, "layout.html"), "utf8");

  const pagesDir = path.join(src, "pages");
  const files = (await readdir(pagesDir)).filter((f) => f.endsWith(".html"));

  // FAQ 以 /faq/ 页面为唯一事实源：结构化数据、llms.txt、左侧目录都由它生成，
  // 正文改了不用再同步别处。
  const faqRaw = await readFile(path.join(pagesDir, "faq.html"), "utf8");
  const faq = parseFaqHtml(faqRaw);
  if (!faq.length) {
    throw new Error("faq.html 里没有解析到任何问答，请检查 <details class=\"faq\"> 结构");
  }
  const PAGE_SEO = pageSeo(faq);
  const faqIndex = faqIndexHtml(faq);

  for (const file of files) {
    const raw = await readFile(path.join(pagesDir, file), "utf8");
    const meta = {
      title: "",
      desc: "",
      nav: "",
      body: "",
      ogImage: "/assets/og.png",
      extra: "",
    };
    const body = raw.replace(
      /<!--\s*([a-zA-Z]+)\s*:\s*([\s\S]*?)-->/g,
      (_, key, value) => {
        if (key === "title") meta.title = value.trim();
        else if (key === "desc") meta.desc = value.trim();
        else if (key === "nav") meta.nav = value.trim();
        else if (key === "extra") meta.extra = value.trim();
        return "";
      }
    );
    meta.body = body.trim();

    // FAQ 相关占位符：数量与目录都由页面内容推导
    meta.desc = meta.desc.replace(/\{\{FAQ_COUNT\}\}/g, String(faq.length));
    meta.body = meta.body
      .replace(/\{\{FAQ_COUNT\}\}/g, String(faq.length))
      .replace(/\{\{FAQ_INDEX\}\}/g, faqIndex);

    const base = file.replace(/\.html$/, "");
    const seo = PAGE_SEO[base] || {
      path: "/" + base + "/",
      breadcrumb: [{ name: meta.title.split("｜")[0], path: "/" + base + "/" }],
      ogType: "website",
    };
    const canonical = SEO_SITE.origin + seo.path;
    const ogImage = SEO_SITE.origin + meta.ogImage;
    const ogTitle = meta.title;

    const jsonld = pageGraph({
      path: seo.path,
      title: meta.title,
      desc: meta.desc,
      breadcrumb: seo.breadcrumb,
      extra: seo.extra,
    });

    const html = layout
      .replace(/\{\{TITLE\}\}/g, meta.title)
      .replace(/\{\{DESC\}\}/g, meta.desc)
      .replace(/\{\{CANONICAL\}\}/g, canonical)
      .replace(/\{\{OG_TYPE\}\}/g, seo.ogType)
      .replace(/\{\{OG_TITLE\}\}/g, ogTitle)
      .replace(/\{\{OG_DESC\}\}/g, meta.desc)
      .replace(/\{\{OG_IMAGE\}\}/g, ogImage)
      .replace(/\{\{EXTRA\}\}/g, meta.extra)
      .replace(
        /\{\{JSONLD\}\}/g,
        '<script type="application/ld+json">' +
          JSON.stringify({ "@context": "https://schema.org", "@graph": jsonld }) +
          "</script>"
      )
      .replace(/\{\{GLOBAL\}\}/g, globalJson())
      .replace(/\{\{NAV\}\}/g, navHtml(meta.nav))
      .replace(/\{\{FOOTER\}\}/g, footerHtml().trim())
      .replace(/\{\{BODY\}\}/g, meta.body);

    // 输出路径：home.html -> index.html；service.html -> service/index.html
    const outRel =
      base === "home" ? "index.html" : path.join(base, "index.html");
    const outPath = path.join(dist, outRel);
    await mkdir(path.dirname(outPath), { recursive: true });
    await writeFile(outPath, html, "utf8");
    assertAssetsExist(html, file);
  }

  // 案例详情页
  const caseDir = path.join(dist, "cases");
  await mkdir(caseDir, { recursive: true });
  for (let i = 0; i < CASES.length; i++) {
    const c = CASES[i];
    const prev = CASES[i - 1];
    const next = CASES[i + 1];
    const detail = await buildCasePage(c, prev, next);
    await mkdir(path.join(caseDir, c.slug), { recursive: true });
    await writeFile(path.join(caseDir, c.slug, "index.html"), detail, "utf8");
    assertAssetsExist(detail, `cases/${c.slug}.html`);
  }

  // 静态资源
  await cp(path.join(src, "assets"), path.join(dist, "assets"), { recursive: true });
  await cp(path.join(root, "public"), dist, { recursive: true });

  // 资源版本号：由 assets 内容哈希生成
  // 内容一变 URL 就变，Cloudflare 边缘缓存与浏览器缓存自动失效，
  // 不会出现「HTML 是新的、JS 还是旧的」这种混合状态。
  const ver = await assetVersion();
  const assetRef = /\/assets\/([A-Za-z0-9._-]+)(\?[A-Za-z0-9=_-]+)?/g;
  for (const f of await readdir(dist, { recursive: true })) {
    if (typeof f !== "string" || !f.endsWith(".html")) continue;
    const p = path.join(dist, f);
    const html = await readFile(p, "utf8");
    if (!html.includes("/assets/")) continue;
    await writeFile(p, html.replace(assetRef, "/assets/$1?v=" + ver), "utf8");
  }
  console.log(`资源版本号：v=${ver}`);

  // 注意：Pages Functions 放在仓库根目录的 functions/，
  // 由 wrangler 在部署时编译，不进 dist/（否则会被当成静态资源上传）。

  // robots / sitemap / llms.txt
  await writeFile(path.join(dist, "robots.txt"), robotsTxt(), "utf8");

  // 全部页面的 lastmod 用最近一次内容变更日期
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { path: "/", priority: 1.0, changefreq: "weekly" },
    { path: "/service/", priority: 0.9, changefreq: "monthly" },
    { path: "/cases/", priority: 0.9, changefreq: "weekly" },
    { path: "/faq/", priority: 0.8, changefreq: "monthly" },
    { path: "/agent/", priority: 0.7, changefreq: "monthly" },
    { path: "/about/", priority: 0.6, changefreq: "monthly" },
    { path: "/intake/", priority: 0.9, changefreq: "monthly" },
    { path: "/contact/", priority: 0.8, changefreq: "monthly" },
    ...CASES.map((c) => ({
      path: "/cases/" + c.slug + "/",
      priority: 0.7,
      changefreq: "yearly",
      lastmod: c.date,
    })),
  ];
  await writeFile(
    path.join(dist, "sitemap.xml"),
    sitemapXml(urls.map((u) => ({ ...u, lastmod: u.lastmod || today }))),
    "utf8"
  );

  // llms.txt：给大模型读的站点说明书（索引版 + 完整版）
  await writeFile(path.join(dist, "llms.txt"), llmsTxt(false, faq), "utf8");
  await writeFile(path.join(dist, "llms-full.txt"), llmsTxt(true, faq), "utf8");

  console.log("构建完成：dist/");
}

async function buildCasePage(c, prev, next) {
  const layout = await readFile(path.join(src, "layout.html"), "utf8");
  const body = `
    <div class="perf"></div>

    <section class="page-head">
      <div class="container">
        <div class="crumb"><a href="/">首页</a><span>/</span><a href="/cases/">客户案例</a><span>/</span><span>${esc(c.title)}</span></div>
        <span class="eyebrow">${esc(c.cat)} / ${esc(c.cat2)}</span>
        <h1>${esc(c.title)}</h1>
        <p class="lead">${esc(c.lead)}</p>
      </div>
    </section>

    <section class="section" style="padding-top:24px">
      <div class="container">
        <div class="case-detail">
          <figure class="case-detail-media">
            <div class="frame-img">
              <div class="frame-shot">
                <img src="${esc(c.shot)}" alt="${esc(c.shotAlt)}" width="1080" height="1920" loading="lazy" decoding="async">
              </div>
            </div>
            <div class="frame-text">
              <div class="frame-labels">
                <span class="frame-no">${esc(c.frameNo)}</span>
                <span class="frame-cat">${esc(c.cat)} / ${esc(c.cat2)}</span>
              </div>
              <div class="frame-title">${esc(c.frameTitle)}</div>
              <div class="frame-sub">${esc(c.lead.slice(0, 18))}</div>
              <div class="frame-metrics"><b>${esc(c.stat)}</b><span>${esc(c.statLabel)}</span></div>
              <span class="frame-tc">${esc(c.tc)}</span>
            </div>
          </figure>

          <div class="case-detail-body">
            <div class="case-detail-meta">
              <span>交付批次 ${esc(c.date)}</span>
              <span>行业 ${esc(c.cat)} · ${esc(c.cat2)}</span>
              <span>时长 ${esc(c.tc)}</span>
            </div>

            <div class="rich">${CASE_BODY[c.slug]}</div>

            <div class="case-detail-nav">
              <span>上一个 ${prev ? `<a href="/cases/${prev.slug}/">${esc(prev.title)}</a>` : "没有了！"}</span>
              <span>下一个 ${next ? `<a href="/cases/${next.slug}/">${esc(next.title)}</a>` : "没有了！"}</span>
            </div>

            <a class="btn btn-primary" href="/intake/">做一批我自己的视频</a>
          </div>
        </div>
      </div>
    </section>

    <section class="cta">
      <div class="container cta-inner">
        <div>
          <span class="stamp">下一批 <b>§ 01</b> / 开工</span>
          <h2>案例看完了，<br>说说你的生意。</h2>
          <p>提交资料后，先给你一份专属的视频素材需求清单。</p>
        </div>
        <div class="cta-actions">
          <a class="btn btn-primary" href="/intake/">提交资料</a>
          <a class="btn btn-ghost" href="/cases/">看更多案例</a>
        </div>
      </div>
    </section>`;

  const canonical = SEO_SITE.origin + "/cases/" + c.slug + "/";
  const title = `${c.title}｜稿法 视频工厂`;
  const jsonld = pageGraph({
    path: "/cases/" + c.slug + "/",
    title,
    desc: c.lead,
    breadcrumb: [
      { name: "客户案例", path: "/cases/" },
      { name: c.title, path: "/cases/" + c.slug + "/" },
    ],
    extra: [articleNode(c)],
  });

  return layout
    .replace(/\{\{TITLE\}\}/g, title)
    .replace(/\{\{DESC\}\}/g, esc(c.lead))
    .replace(/\{\{CANONICAL\}\}/g, canonical)
    .replace(/\{\{OG_TYPE\}\}/g, "article")
    .replace(/\{\{OG_TITLE\}\}/g, title)
    .replace(/\{\{OG_DESC\}\}/g, esc(c.lead))
    .replace(/\{\{OG_IMAGE\}\}/g, SEO_SITE.origin + "/assets/og.png")
    .replace(/\{\{EXTRA\}\}/g, "")
    .replace(
      /\{\{JSONLD\}\}/g,
      '<script type="application/ld+json">' +
        JSON.stringify({ "@context": "https://schema.org", "@graph": jsonld }) +
        "</script>"
    )
    .replace(/\{\{GLOBAL\}\}/g, globalJson())
    .replace(/\{\{NAV\}\}/g, navHtml("cases"))
    .replace(/\{\{FOOTER\}\}/g, footerHtml().trim())
    .replace(/\{\{BODY\}\}/g, body.trim());
}

const CASE_BODY = {
  huiguorou: `<p>一家开在公园旁的回锅肉小馆，老板之前只靠老客和路过的人流。第一批 30 条视频发出去后，视频号新号 5 天累计播放 6666 次。</p>
    <h3>做了什么</h3>
    <ul><li>把「回锅肉」从一道菜，讲成「下班后想吃口热的」这个场景。</li><li>用老板本人的口音做配音，保留烟火气，不做精致广告片。</li><li>同一批 30 条，拆成出锅、切肉、老客、价格、分量等不同切入点。</li></ul>
    <h3>结果</h3>
    <p>5 天内带来 10 多桌新客；第二个月起，90% 的到店顾客是新面孔。老板的原话是：「以前只有老顾客，现在天天有生人进门。」</p>`,
  barbershop: `<p>县城理发店没有专职做内容的人，老板每天剪头就够忙了。两批成片发布后，其中两条分别跑到 327 和 368 播放。</p>
    <h3>做了什么</h3>
    <ul><li>不拍模特脸，只拍动作：推剪、扫碎发、烫发卷起的过程。</li><li>每条换一个切入角度：价格透明、排队久、烫发不伤发、附近上班的人。</li><li>成片结尾统一一句固定话术，顾客看完知道怎么找店。</li></ul>
    <h3>结果</h3>
    <p>视频发出后，店里开始有人拿着视频问同款发型，当周预约排到了下周。老板说最意外的是——顾客是「看着视频」来的，不是刷到的。</p>`,
  burger: `<p>一家开在商圈外侧的鲜肉汉堡店，靠外卖平台为主。之前做推广只能投钱，一条一条投，效率不稳。</p>
    <h3>做了什么</h3>
    <ul><li>把「6 块 8 起」当成主线，讲便宜、讲实在、讲分量。</li><li>素材只拍三件事：现做、出炉、装袋，全程竖屏几秒一条。</li><li>同一天发布的两条视频走不同角度，一条讲价格，一条讲出餐速度。</li></ul>
    <h3>结果</h3>
    <p>两条视频分别跑到 2450 和 1585 播放，外卖平台的进店量跟着上涨。成片发出去后，周边写字楼里的新客明显多了。</p>`,
  "huiguorou-2": `<p>第一批跑通之后，同一家回锅肉小馆继续排了第二批 30 条。视频号保持日更，单条播放在 308 到 1389 之间。</p>
    <h3>做了什么</h3>
    <ul><li>把第一批播放最高的两条拆成系列，沿用同一个开头，方便老粉识别。</li><li>这次加了素菜、汤品、周边居民三个新主题，避开第一批已经讲过的点。</li><li>每 5 条做一次复盘，把有效的表达方式写进下一批的脚本结构。</li></ul>
    <h3>结果</h3>
    <p>第二批持续日更不断档，账号内容储备撑住了日常发布节奏。回头看，最有效的还是「下班后想吃口热的」这类场景话术。</p>`,
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
