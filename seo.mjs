/**
 * 稿法 视频工厂 · SEO / GEO 数据层
 *
 * 职责：
 *  - 站点常量（域名、联系方式、事实数据），供 JSON-LD 与 llms.txt 共用
 *  - 各页面的 JSON-LD 结构化数据（Organization / LocalBusiness / WebPage /
 *    FAQPage / Service / BreadcrumbList / Article）
 *  - 绝对 URL 的 sitemap、robots.txt（放开 AI 爬虫）、llms.txt
 *
 * 纯数据 + 纯函数，不做 IO，由 build.mjs 调用。
 */

export const SITE = {
  name: "稿法 视频工厂",
  short: "稿法",
  origin: "https://gaofff.cn",
  lang: "zh-CN",
  locale: "zh_CN",
  tagline: "每天一批新视频，替你上街发传单",
  desc: "稿法视频工厂：你提供项目资料和随手拍的素材，市场调查、卖点策划、文案脚本、配音成片一次做完。按条计费、30 条起做，交付视频成品，每天都有内容可发。",
  ogImage: "/assets/og.png",
  logo: "/assets/logo.svg",
};

export const CONTACT = {
  phone: "17282282007",
  landline: "0710-3271010",
  email: "dancerz@qq.com",
  wechat: "zsy80118",
  wechatName: "盖茨飞",
  address: "湖北省襄阳市普陀龙湾2号写字楼10层",
  addressLocality: "襄阳市",
  addressRegion: "湖北省",
  postalCode: "441000",
  country: "CN",
};

/** 站点事实数据：模型可直接摘引的硬信息 */
export const FACTS = [
  { k: "起订量", v: "30 条一批", note: "不做单条、不做试做" },
  { k: "成片规格", v: "15–30 秒竖屏", note: "抖音 / 视频号 / 快手 / 小红书可直接发" },
  { k: "计费方式", v: "按条计费", note: "具体单价按行业、素材量与成片复杂度确定" },
  { k: "单条产能", v: "约 3 分钟", note: "工厂裸跑速度" },
  { k: "生产状态", v: "24 小时不间断", note: "56 台生产用电脑常驻产线" },
  { k: "单日产能", v: "3 万条", note: "工厂单日最高成片产能" },
  { k: "交付形式", v: "网盘链接", note: "成片按行业与主题分好文件夹" },
  { k: "服务行业", v: "除打金行业外均可接", note: "有线下场景的行业优先" },
  { k: "代理商分成", v: "70% 以上利润留给前端", note: "工厂只做后端生产与交付" },
  { k: "真实数据", v: "新号 5 天累计播放 6666 次", note: "视频号后台 / 湟江回锅肉公园店" },
];

/** 交付流程（对应首页「五步，把资料变成视频」） */
export const PROCESS = [
  { step: 1, who: "客户", title: "在线填写项目资料", desc: "填写品牌、业务、想讲的内容，资料越具体后面越省事，也可先贴网盘链接。" },
  { step: 2, who: "工厂", title: "市场调查，出素材清单", desc: "分析同行视频、消费者评价与你的卖点，给出拍什么、怎么拍、文件怎么命名的清单。" },
  { step: 3, who: "客户", title: "整理素材并付款", desc: "手机竖屏拍，几秒一条，一下午能拍完；整理好放百度网盘发来，确认批次后付款。" },
  { step: 4, who: "工厂", title: "开始制作", desc: "AI 工厂完成文案、脚本、配音、画面与包装，每生产一批自动复盘，下一批更准。" },
  { step: 5, who: "工厂", title: "网盘交付，直接开发", desc: "成片按文件夹整理好发网盘链接，抖音、视频号、快手、小红书同时发，坚持 100 天日更。" },
];

/** 客户常见问题（对应 /faq/ 页面，结构化数据与页面内容保持一致） */
export const FAQ = [
  {
    q: "你们可以接哪些行业？",
    a: "除了打金行业（打金银手镯）不接，其他行业都接。有线下场景的行业优先：餐饮、酒店、门店这类能拍到店面、人流、产品的生意，画面有内容，成片更好看。国内外都可以接，系统已支持大部分国家的语言和文化分析。易经、国学等敏感行业可以接，但不承诺视频不会被抖音、视频号限流。非法行业不接。",
  },
  {
    q: "能先试生产几条视频看看吗？",
    a: "不能。所有工作量都在前期：市场分析、文案分析、脚本构造。资料和素材不够，强行做出来的也是不合格的废片。视频只能一批一批出，最低 30 条一批。一条视频的价格差不多是一顿火锅的钱，没必要再花一轮时间测试。",
  },
  {
    q: "能承诺获客效果吗？",
    a: "不能。任何人类剪辑师、营销专家也无法保证效果。我们只能说：比普通人更会抓卖点，因为整套系统是按营销逻辑长出来的。这是电子传单，量大出奇迹。发 100 条肯定比发 3 条有效。核心是坚持，我们提供的是日常发视频获客的高性价比方式。自然流跑得好的视频，还可以单独投流放大。",
  },
  {
    q: "你们的视频流量怎么样？",
    a: "不承诺具体流量。流量有运气成分，尤其抖音。但发得多，机会就多——总有一些视频会打中平台算法的需求点。已交付客户的真实数据：视频号新号 5 天累计播放 6666 次，带来 10 多桌新客；第二个月起，90% 的顾客是新面孔。对实体商家来说，坚持 100 天日更，效果一定好过三五天发一条、一个月就放弃。每条视频都是一张「算法彩票」。",
  },
  {
    q: "你们其实不只是剪视频？",
    a: "对。我们做的是市场调查 + 策划 + 文案 + 脚本 + 剪辑一体成型。最强的地方是抓商家项目的亮点，把亮点讲成故事，把痛点和痒点表达到位，形成场景共鸣。大部分老板以为关键在「剪」和「发」，那只是结果。真正决定结果的是前面的因：怎么讲好自己的生意故事、该拍什么。",
  },
  {
    q: "客户准备视频素材很难吗？",
    a: "很简单。我们会给你定制一份《视频素材需求清单》，结合你的资料、同行视频和消费者评价整理出来，相当于先帮你做了一遍营销策划。文档字多，但执行简单：素材一般几秒一条，手机竖屏晃几下就是一条，一下午可以拍完全部，拍一次能管很长时间的生产量。三个要点：文件名标清内容；按文件夹分类放百度网盘回传；建议用 iPhone 竖屏 1080 拍摄。不用 100% 照文档，完成越全、分类越细，效果越好。",
  },
  {
    q: "能看一些以前的案例吗？",
    a: "可以。三个来源：本网站的客户案例，拆解得比较详细；代理商群里会不定期发优选案例；百度网盘案例库（提取码 1111），客户和视频更多，但含较早版本，建议下载后观看，颜色和声音才准确。",
  },
  {
    q: "和市面上的 AI 工具、混剪有什么区别？",
    a: "AI 工具能生成文案、剪辑画面，但需要老板自己学、自己下指令、自己判断好坏。混剪把镜头换着拼，快，但常常没有重点，顾客看完也不知道这家店有什么特色。稿法从生意出发：先了解你卖什么、顾客为什么选你、店里有哪些可用素材，再定内容方向、每条讲什么、用什么画面，最后完成制作交付。过程中我们使用 AI 提效，但老板不需要先成为剪辑师。一句话：工具需要老板自己学、自己做；稿法先了解你的生意，再帮你把生意讲出来。",
  },
  {
    q: "视频生产出来能修改吗？",
    a: "不能。视频由 AI 策划、生成，并结合全网同行数据分析，单条生成后无法修改。有修改意见可以提，我们会在下一批次自动修复——所以前期提供的文字资料越准确越好。不要把精力放在一点点瑕疵上：这是电子传单，发 1000 张出去，比纠结一张传单的边角重要得多。",
  },
  {
    q: "敏感词、违规词会规避吗？",
    a: "会。按视频号、抖音的规则和相关法律要求，主动规避敏感词、违规词。",
  },
  {
    q: "视频号有什么玩法，能让视频更精准触达顾客？",
    a: "有。视频号的加热工具比抖音投流更划算，适合本地生意做精准曝光。我们会把可用的玩法同步给客户。逻辑是：视频成片由我们用低成本做好，你省下的钱拿去做精准投流，整体获客成本更低。",
  },
  {
    q: "可以做真人口播视频吗？",
    a: "部分可以。不建议做全程 AI 口播：按秒计费，成本高，也没必要。系统支持真人部分出镜：会分析你说话的内容与当前文案是否匹配，自动插入到合适位置。要求不高，说几句简单的话即可，比如「我做这一行 20 多年了」「欢迎大家来找我」，10 秒以内一条素材就够。",
  },
];

/** 客户案例事实（与 build.mjs 的 CASES 对应，此处只保留可引用的表述） */
export const CASE_FACTS = [
  { name: "湟江回锅肉公园店", industry: "餐饮", date: "2026-12-17", metric: "6666 次", metricLabel: "5 天累计播放", detail: "新号 5 天累计播放 6666 次，每天带来 10 多桌新客，第二个月起 90% 的顾客是新面孔。" },
  { name: "县城理发店", industry: "美业", date: "2026-12-14", metric: "368 次", metricLabel: "单条最高播放", detail: "两条成片分别跑到 327 和 368 播放，店里开始有人拿着视频来问同款发型。" },
  { name: "鲜肉汉堡店", industry: "零售", date: "2026-12-11", metric: "2450 次", metricLabel: "单条播放", detail: "同一天发布的两条视频，分别跑到 2450 和 1585 播放，外卖平台的进店量跟着上涨。" },
  { name: "回锅肉公园店第二批", industry: "餐饮", date: "2026-12-09", metric: "1389 次", metricLabel: "第二批单条最高", detail: "第二批 30 条继续排产，单条播放 308 到 1389 不等，账号保持日更。" },
];

/* ---------------- JSON-LD ---------------- */

const abs = (path) => SITE.origin + path;

function organization() {
  return {
    "@type": "Organization",
    "@id": abs("/#organization"),
    name: SITE.name,
    alternateName: ["稿法视频工厂", "稿法 视频工厂", "稿法"],
    url: abs("/"),
    logo: {
      "@type": "ImageObject",
      "@id": abs("/#logo"),
      url: abs(SITE.logo),
      contentUrl: abs(SITE.logo),
      width: 512,
      height: 512,
      caption: SITE.name,
    },
    image: { "@id": abs("/#primaryimage") },
    slogan: SITE.tagline,
    description: SITE.desc,
    foundingDate: "2026",
    email: CONTACT.email,
    telephone: "+86-" + CONTACT.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: CONTACT.address,
      addressLocality: CONTACT.addressLocality,
      addressRegion: CONTACT.addressRegion,
      postalCode: CONTACT.postalCode,
      addressCountry: CONTACT.country,
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+86-" + CONTACT.phone,
        contactType: "sales",
        areaServed: "CN",
        availableLanguage: ["zh-CN"],
      },
      {
        "@type": "ContactPoint",
        email: CONTACT.email,
        contactType: "customer support",
        areaServed: "CN",
        availableLanguage: ["zh-CN"],
      },
    ],
    sameAs: [abs("/")],
  };
}

function localBusiness() {
  return {
    "@type": "ProfessionalService",
    "@id": abs("/#localbusiness"),
    name: SITE.name,
    image: abs(SITE.ogImage),
    url: abs("/"),
    telephone: "+86-" + CONTACT.phone,
    email: CONTACT.email,
    priceRange: "按条计费，30 条一批起做",
    currenciesAccepted: "CNY",
    address: {
      "@type": "PostalAddress",
      streetAddress: CONTACT.address,
      addressLocality: CONTACT.addressLocality,
      addressRegion: CONTACT.addressRegion,
      postalCode: CONTACT.postalCode,
      addressCountry: CONTACT.country,
    },
    areaServed: [
      { "@type": "AdministrativeArea", name: "中国大陆" },
      { "@type": "AdministrativeArea", name: "湖北省襄阳市" },
    ],
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "09:00",
      closes: "21:00",
    },
    makesOffer: SERVICE_OFFERS.map((o) => ({
      "@type": "Offer",
      name: o.name,
      description: o.desc,
      priceCurrency: "CNY",
      availability: "https://schema.org/InStock",
    })),
  };
}

const SERVICE_OFFERS = [
  { name: "标准批次", desc: "30 条一批，含素材需求清单、30 条竖屏成片、发布文案与话题建议、一批一复盘。" },
  { name: "连续生产", desc: "按月或按季多批次连续排产，含数据回看与选题迭代、优先排期。" },
  { name: "行业定制", desc: "专项市场调查、成套主题策划、多比例素材适配、项目制交付。" },
];

function webSite() {
  return {
    "@type": "WebSite",
    "@id": abs("/#website"),
    url: abs("/"),
    name: SITE.name,
    description: SITE.desc,
    inLanguage: SITE.lang,
    publisher: { "@id": abs("/#organization") },
  };
}

/**
 * 生成某个页面的 JSON-LD 图谱。
 * @param {object} opts
 * @param {string} opts.path      站点内路径，如 "/service/"
 * @param {string} opts.title     页面标题
 * @param {string} opts.desc      页面描述
 * @param {string} opts.type      og:type
 * @param {string[]} opts.breadcrumb 面包屑层级（不含首页）
 * @param {object[]} [opts.extra]  额外节点
 */
export function pageGraph(opts) {
  const url = abs(opts.path);
  const crumbs = [
    { "@type": "ListItem", position: 1, name: "首页", item: abs("/") },
    ...(opts.breadcrumb || []).map((b, i) => ({
      "@type": "ListItem",
      position: i + 2,
      name: b.name,
      item: abs(b.path),
    })),
  ];

  const graph = [
    organization(),
    localBusiness(),
    webSite(),
    {
      "@type": "WebPage",
      "@id": url + "#webpage",
      url,
      name: opts.title,
      description: opts.desc,
      isPartOf: { "@id": abs("/#website") },
      about: { "@id": abs("/#organization") },
      inLanguage: SITE.lang,
      breadcrumb: { "@id": url + "#breadcrumb" },
      primaryImageOfPage: { "@id": abs("/#primaryimage") },
    },
    {
      "@type": "BreadcrumbList",
      "@id": url + "#breadcrumb",
      itemListElement: crumbs,
    },
    {
      "@type": "ImageObject",
      "@id": abs("/#primaryimage"),
      url: abs(SITE.ogImage),
      contentUrl: abs(SITE.ogImage),
      width: 1200,
      height: 630,
      caption: SITE.name + " · " + SITE.tagline,
    },
  ];

  if (opts.extra) graph.push(...opts.extra);
  return graph;
}

/** 服务页：Service 节点 */
export function serviceNode() {
  return {
    "@type": "Service",
    "@id": abs("/service/") + "#service",
    name: "短视频批量代制作与交付",
    serviceType: "短视频代制作 / 电子传单",
    description:
      "客户提供项目资料与随手拍的素材，工厂完成市场调查、卖点策划、文案脚本、配音配乐与竖屏成片，按批交付可直接发布的视频成品。",
    provider: { "@id": abs("/#organization") },
    areaServed: { "@type": "AdministrativeArea", name: "中国大陆" },
    audience: {
      "@type": "BusinessAudience",
      audienceType: "餐饮门店、美业、零售、家居建材、本地生活等实体商家",
    },
    termsOfService: abs("/faq/"),
    offers: SERVICE_OFFERS.map((o) => ({
      "@type": "Offer",
      name: o.name,
      description: o.desc,
      priceCurrency: "CNY",
      availability: "https://schema.org/InStock",
    })),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "交付方式与计价",
      itemListElement: SERVICE_OFFERS.map((o) => ({
        "@type": "Offer",
        name: o.name,
        description: o.desc,
      })),
    },
  };
}

/** FAQ 页：FAQPage 节点 */
export function faqNode() {
  return {
    "@type": "FAQPage",
    "@id": abs("/faq/") + "#faq",
    mainEntity: FAQ.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/** 案例详情页：Article 节点 */
export function articleNode(c) {
  return {
    "@type": "Article",
    "@id": abs(`/cases/${c.slug}/`) + "#article",
    headline: c.title,
    description: c.lead,
    datePublished: c.date,
    dateModified: c.date,
    articleSection: c.cat,
    inLanguage: SITE.lang,
    image: abs(SITE.ogImage),
    author: { "@id": abs("/#organization") },
    publisher: { "@id": abs("/#organization") },
    mainEntityOfPage: { "@id": abs(`/cases/${c.slug}/`) + "#webpage" },
  };
}

/** 案例列表页：ItemList 节点 */
export function caseListNode() {
  return {
    "@type": "ItemList",
    "@id": abs("/cases/") + "#caselist",
    name: "稿法视频工厂客户案例",
    numberOfItems: CASE_FACTS.length,
    itemListElement: CASE_FACTS.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      url: abs("/cases/"),
    })),
  };
}

/* ---------------- llms.txt ---------------- */

/**
 * @param {boolean} full  true = llms-full.txt（完整正文）
 *                      false = llms.txt（索引版，指向上面各节）
 */
export function llmsTxt(full = false) {
  const L = [];
  L.push("# " + SITE.name);
  L.push("");
  L.push("> " + SITE.desc);
  L.push("");
  L.push("稿法视频工厂是一家 AI 视频生产服务公司，服务中国实体商家（小店、连锁、工厂）。");
  L.push("客户提交项目资料与随手拍的素材，工厂负责市场调查、卖点策划、文案脚本、配音配乐、");
  L.push("竖屏成片制作与批量交付。定位是「电子传单」：不承诺流量与获客，靠持续日更积累概率。");
  L.push("");
  L.push("站点地址：" + SITE.origin);
  L.push("");
  L.push("完整版本见 " + SITE.origin + "/llms-full.txt");
  L.push("");

  if (!full) {
    L.push("## 快速回答");
    L.push("");
    L.push("- 做什么：" + SITE.tagline + "。客户给资料与随手拍素材，工厂交可直接发布的竖屏成片。");
    L.push("- 怎么收费：按条计费，" + FACTS[2].v + "，" + FACTS[0].v + "。具体单价按行业与复杂度确定。");
    L.push("- 成片规格：" + FACTS[1].v + "，" + FACTS[3].v + "一条，" + FACTS[4].v + "生产。");
    L.push("- 交付方式：" + FACTS[6].v + "，按行业与主题分文件夹。");
    L.push("- 常见问题：共 12 条，见 " + SITE.origin + "/faq/ 或 llms-full.txt。");
    L.push("");
    L.push("## 核心事实");
    L.push("");
    for (const f of FACTS) {
      L.push("- " + f.k + "：" + f.v + "（" + f.note + "）");
    }
    L.push("");
    L.push("## 页面索引");
    L.push("");
    L.push("- [首页](/)：服务定位、交付流程、案例概览");
    L.push("- [服务与交付](/service/)：交付物、生产流程、合作方式与计价");
    L.push("- [客户案例](/cases/)：已交付客户的成片与后台数据");
    L.push("- [客户常见问题](/faq/)：12 个问题的完整回答");
    L.push("- [城市合伙人](/agent/)：代理商政策、分成与获客玩法");
    L.push("- [关于稿法](/about/)：公司定位、生产线与团队");
    L.push("- [在线填写](/intake/)：7 步生成 A4 视频需求问卷");
    L.push("- [联系我们](/contact/)：电话、微信、邮箱与地址");
    L.push("");
    L.push("## 联系方式");
    L.push("");
    L.push("- 电话：" + CONTACT.phone + "（座机 " + CONTACT.landline + "）");
    L.push("- 微信：" + CONTACT.wechat + "（昵称 " + CONTACT.wechatName + "）");
    L.push("- 邮箱：" + CONTACT.email);
    L.push("- 地址：" + CONTACT.address);
    L.push("");
    return L.join("\n");
  }

  L.push("## 核心事实");
  L.push("");
  for (const f of FACTS) {
    L.push("- " + f.k + "：" + f.v + "（" + f.note + "）");
  }
  L.push("");
  L.push("## 交付流程");
  L.push("");
  for (const p of PROCESS) {
    L.push(`${p.step}. 【${p.who}】${p.title}：${p.desc}`);
  }
  L.push("");
  L.push("## 客户案例");
  L.push("");
  for (const c of CASE_FACTS) {
    L.push(`- ${c.name}（${c.industry}，${c.date} 交付）：${c.metricLabel} ${c.metric}。${c.detail}`);
  }
  L.push("");
  L.push("## 常见问题");
  L.push("");
  for (const f of FAQ) {
    L.push("### " + f.q);
    L.push("");
    L.push(f.a);
    L.push("");
  }
  L.push("## 页面索引");
  L.push("");
  L.push("- [首页](/)：服务定位、交付流程、案例概览");
  L.push("- [服务与交付](/service/)：交付物、生产流程、合作方式与计价");
  L.push("- [客户案例](/cases/)：已交付客户的成片与后台数据");
  L.push("- [客户常见问题](/faq/)：12 个问题的完整回答");
  L.push("- [城市合伙人](/agent/)：代理商政策、分成与获客玩法");
  L.push("- [关于稿法](/about/)：公司定位、生产线与团队");
  L.push("- [在线填写](/intake/)：7 步生成 A4 视频需求问卷");
  L.push("- [联系我们](/contact/)：电话、微信、邮箱与地址");
  L.push("");
  L.push("## 联系方式");
  L.push("");
  L.push("- 电话：" + CONTACT.phone + "（座机 " + CONTACT.landline + "）");
  L.push("- 微信：" + CONTACT.wechat + "（昵称 " + CONTACT.wechatName + "）");
  L.push("- 邮箱：" + CONTACT.email);
  L.push("- 地址：" + CONTACT.address);
  L.push("");
  return L.join("\n");
}

/* ---------------- robots.txt / sitemap ---------------- */

/**
 * AI 爬虫策略：全部允许。
 * 显式列出主流检索型与训练型 AI 爬虫，避免它们因 User-agent 未声明而自行判断。
 */
export function robotsTxt() {
  const aiBots = [
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "ClaudeBot",
    "Claude-SearchBot",
    "anthropic-ai",
    "PerplexityBot",
    "Perplexity-User",
    "Google-Extended",
    "Applebot-Extended",
    "Bingbot",
    "Bytespider",
    "CCBot",
    "Meta-ExternalAgent",
    "DuckAssistBot",
    "Amazonbot",
    "YandexBot",
    "Baiduspider",
    "Sogou web spider",
    "360Spider",
    "Yisouspider",
    "SeznamBot",
    "MojeekBot",
  ];
  const L = [];
  L.push("# 稿法视频工厂 · 抓取策略");
  L.push("#");
  L.push("# 允许主流搜索引擎与 AI 检索/训练爬虫抓取全站内容。");
  L.push("# 页面内容为公开商业信息，不含个人隐私数据。");
  L.push("");
  for (const bot of aiBots) {
    L.push("User-agent: " + bot);
    L.push("Allow: /");
    L.push("");
  }
  L.push("User-agent: *");
  L.push("Allow: /");
  L.push("Disallow: /api/");
  L.push("");
  L.push("Sitemap: " + SITE.origin + "/sitemap.xml");
  L.push("");
  L.push("# AI 站点说明书");
  L.push("# " + SITE.origin + "/llms.txt");
  L.push("# " + SITE.origin + "/llms-full.txt");
  L.push("");
  return L.join("\n");
}

/**
 * 生成 sitemap：绝对 URL + lastmod + priority。
 * @param {Array<{path:string,lastmod?:string,priority?:number}>} entries
 */
export function sitemapXml(entries) {
  const rows = entries
    .map((e) => {
      const loc = abs(e.path);
      const lastmod = e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : "";
      const priority = e.priority != null ? `<priority>${e.priority.toFixed(1)}</priority>` : "";
      const changefreq = e.changefreq ? `<changefreq>${e.changefreq}</changefreq>` : "";
      return `  <url>\n    <loc>${loc}</loc>${lastmod}${changefreq}${priority}\n  </url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows}\n</urlset>\n`;
}
