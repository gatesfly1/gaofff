/* 稿法 视频工厂 · 站点脚本 */
(function () {
  "use strict";

  /* ---------- 顶部导航 ---------- */
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var onScroll = function () {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = document.documentElement.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelectorAll(".mobile-menu a").forEach(function (a) {
      a.addEventListener("click", function () {
        document.documentElement.classList.remove("menu-open");
      });
    });
  }

  /* ---------- 滚动出场 ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  /* ---------- 案例筛选 ---------- */
  var filterBar = document.querySelector("[data-case-filter]");
  if (filterBar) {
    filterBar.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      var key = btn.getAttribute("data-filter");
      filterBar.querySelectorAll("button").forEach(function (b) {
        b.classList.toggle("is-on", b === btn);
      });
      document.querySelectorAll("[data-case-item]").forEach(function (item) {
        var cat = item.getAttribute("data-case-item") || "";
        var match = key === "all" || cat.indexOf(key) > -1;
        item.style.display = match ? "" : "none";
      });
    });
  }

  /* ---------- 在线提交（7 步） ---------- */
  var root = document.getElementById("intake");
  if (!root) return;

  var TRACKS = [
    { name: "餐饮门店或本地服务", hint: "餐饮、酒店、门店" },
    { name: "在售商品", hint: "网店、直播带货" },
    { name: "招商加盟或代理记账", hint: "批发、代账、代办" },
    { name: "提供专业服务", hint: "设计、咨询、作业服务" },
    { name: "招生办学或代运营", hint: "门窗、生鲜、代运营" },
    { name: "推广课程或个人经验", hint: "课程、写作、一对一指导" },
    { name: "其他业务", hint: "上面都不合适，可自己写" },
  ];
  var GOALS = [
    "选最容易被进来的项目",
    "让更多人知道我",
    "让顾客咨询",
    "让顾客下单或预约",
    "让顾客到店",
    "找到合作方",
    "我自己写",
  ];
  var PLATFORMS = [
    "抖音",
    "微信视频号",
    "小红书",
    "快手",
    "公众号",
    "视频号朋友圈",
    "B 站",
    "其他平台",
  ];
  var TOTAL = 7;
  var step = 0;
  var state = {
    name: "", contact: "", person: "", track: -1,
    offer: "", goal: "", goalNote: "", points: "",
    audience: [], quote: "",
    platforms: [], other: "", mode: "",
    accounts: "", note: "",
    consent: false,
  };

  var els = {
    stepno: root.querySelector("[data-stepno]"),
    bar: root.querySelector(".intake-progress .bar"),
    title: root.querySelector("[data-title]"),
    help: root.querySelector("[data-help]"),
    fields: root.querySelector("[data-fields]"),
    prev: root.querySelector("[data-prev]"),
    next: root.querySelector("[data-next]"),
    err: root.querySelector("[data-error]"),
    body: root.querySelector(".intake-body"),
  };

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function field(label, key, opts) {
    opts = opts || {};
    var wrap = document.createElement("label");
    wrap.className = "field";
    var caption = document.createElement("span");
    caption.innerHTML = esc(label) + (opts.required ? ' <em>*</em>' : "");
    wrap.appendChild(caption);
    if (opts.hint) {
      var small = document.createElement("small");
      small.textContent = opts.hint;
      wrap.appendChild(small);
    }
    var input = opts.rows ? document.createElement("textarea") : document.createElement("input");
    if (!opts.rows) input.type = "text";
    input.value = state[key] || "";
    input.placeholder = opts.placeholder || "";
    if (opts.max) input.maxLength = opts.max;
    input.addEventListener("input", function () {
      state[key] = input.value;
      clearErr();
    });
    wrap.appendChild(input);
    els.fields.appendChild(wrap);
    return input;
  }

  function options(items, key, multi) {
    var box = document.createElement("div");
    box.className = "options";
    items.forEach(function (item, i) {
      var label = document.createElement("label");
      label.className = "opt";
      var input = document.createElement("input");
      input.type = multi ? "checkbox" : "radio";
      input.name = "opt-" + key;
      input.value = item.name || item;
      input.checked = multi
        ? (state[key] || []).indexOf(input.value) > -1
        : state[key] === input.value;
      input.addEventListener("change", function () {
        if (multi) {
          var list = state[key] || [];
          var idx = list.indexOf(input.value);
          if (input.checked && idx < 0) list.push(input.value);
          if (!input.checked && idx > -1) list.splice(idx, 1);
          state[key] = list;
        } else {
          state[key] = input.value;
          if (key === "trackName") state.track = i;
          setTimeout(next, 160);
        }
      });
      var txt = document.createElement("span");
      txt.innerHTML =
        "<b>" + esc(item.name || item) + "</b>" +
        (item.hint ? "<small>" + esc(item.hint) + "</small>" : "");
      label.appendChild(input);
      label.appendChild(txt);
      box.appendChild(label);
    });
    els.fields.appendChild(box);
  }

  function chips(items, key) {
    var box = document.createElement("div");
    box.className = "chips";
    items.forEach(function (name) {
      var label = document.createElement("label");
      var input = document.createElement("input");
      input.type = "checkbox";
      input.value = name;
      input.checked = (state[key] || []).indexOf(name) > -1;
      input.addEventListener("change", function () {
        var list = state[key] || [];
        var idx = list.indexOf(name);
        if (input.checked && idx < 0) list.push(name);
        if (!input.checked && idx > -1) list.splice(idx, 1);
        state[key] = list;
      });
      input.addEventListener("change", clearErr);
      label.appendChild(input);
      label.appendChild(document.createTextNode(name));
      box.appendChild(label);
    });
    els.fields.appendChild(box);
  }

  function select(labelText, items, key) {
    var wrap = document.createElement("label");
    wrap.className = "field";
    var caption = document.createElement("span");
    caption.textContent = labelText;
    var sel = document.createElement("select");
    items.forEach(function (name) {
      var o = document.createElement("option");
      o.value = name === items[0] ? "" : name;
      o.textContent = name;
      sel.appendChild(o);
    });
    sel.value = state[key] || "";
    sel.addEventListener("change", function () {
      state[key] = sel.value;
    });
    wrap.appendChild(caption);
    wrap.appendChild(sel);
    els.fields.appendChild(wrap);
    return sel;
  }

  function render() {
    els.fields.innerHTML = "";
    els.err.textContent = "";
    els.err.hidden = true;
    els.stepno.textContent = "第 " + (step + 1) + " 步，共 " + TOTAL + " 步";
    els.bar.style.width = ((step + 1) / TOTAL) * 100 + "%";
    els.prev.style.visibility = step === 0 ? "hidden" : "visible";
    els.next.textContent = step === TOTAL - 1 ? "生成 A4 问卷" : "下一步";

    if (step === 0) {
      els.title.textContent = "先认识一下您";
      els.help.textContent = "留下方便联系的信息，我们会按这批视频的需求跟您对接。";
      field("品牌、门店或公司名称", "name", {
        required: true,
        placeholder: "例如：老王牛肉面",
      });
      field("手机号或微信号", "contact", {
        required: true,
        placeholder: "填一个方便联系的就行",
      });
      field("怎么称呼您", "person", { placeholder: "例如：王老板" });
    } else if (step === 1) {
      els.title.textContent = "这批视频主要帮哪块业务？";
      els.help.textContent = "哪个方向最迫切，先选这批最需要的一个方向。";
      options(
        TRACKS.map(function (t) {
          return { name: t.name, hint: t.hint };
        }),
        "trackName"
      );
      var chosen = document.querySelector('input[name="opt-trackName"]:checked');
      if (chosen)
        state.track = TRACKS.map(function (t) {
          return t.name;
        }).indexOf(chosen.value);
    } else if (step === 2) {
      els.title.textContent = "想通过视频讲什么？";
      els.help.textContent = "用老板自己说的话就行，不用写成广告语。";
      field("你最主要想让别人知道什么", "offer", {
        required: true,
        rows: 3,
        hint: "具体的产品或服务，比如「上门清空调」「30 年老师傅的卤味」，只写「便宜」「量大」没用。",
        placeholder: "我店最想让顾客知道的是……",
      });
      var sel = select("看完这条视频，最希望对方做什么", GOALS, "goal");
      var noteWrap = document.createElement("label");
      noteWrap.className = "field";
      noteWrap.innerHTML = "<span>具体希望达到什么效果</span>";
      var note = document.createElement("textarea");
      note.rows = 2;
      note.value = state.goalNote || "";
      note.placeholder = "我希望顾客看完后……";
      note.addEventListener("input", function () {
        state.goalNote = note.value;
      });
      noteWrap.appendChild(note);
      els.fields.appendChild(noteWrap);
      var syncNote = function () {
        noteWrap.style.display = state.goal === "我自己写" ? "" : "none";
      };
      sel.addEventListener("change", syncNote);
      state.goal = sel.value;
      syncNote();
      field("卖货时你常讲、也会讲的一句话", "points", {
        rows: 3,
        hint: "写你确定能讲出口的话，像「煮完就热，我先尝一口，再试机器」。",
        placeholder: "我经常说的一句话是……",
      });
    } else if (step === 3) {
      els.title.textContent = "这条视频，你希望谁看到？";
      els.help.textContent = "可多选，优先写你本批最需要的一类。";
      chips(
        ["附近常住的人", "附近上班的人", "老顾客", "新顾客", "外地想订的人", "企业采购", "门店老板", "经销商", "重复下单的人", "对这件商品特别懂的人"],
        "audience"
      );
      field("顾客问过什么", "quote", {
        rows: 3,
        hint: "写一句顾客原话，再说说怎么解决。不用写顾客的负面话。",
        placeholder: "有位顾客问我：「……？」",
      });
    } else if (step === 4) {
      els.title.textContent = "这些视频发到哪里？";
      els.help.textContent = "有的先选，节目怎么排、投不投钱下一步再决定。";
      chips(PLATFORMS, "platforms");
      field("其他平台名称", "other", { placeholder: "例如：快手、小红书" });
      select("会愿意推广这些视频吗", ["还没决定", "正常发号", "付费推广", "两者都会用"], "mode");
    } else if (step === 5) {
      els.title.textContent = "有现成的素材，可以在这里放";
      els.help.textContent = "全部选填。菜单、印刷品、招牌、账号主页、营业执照等素材照片都可以放这里。";
      field("素材链接或自有账号", "accounts", {
        rows: 3,
        hint: "可以写网盘链接、抖音号、公众号名，照片请直接放在表格里上传。",
        placeholder: "抖音号：xxx\n网盘：https://pan.baidu.com/s/xxx",
      });
      field("其他补充", "note", {
        rows: 3,
        hint: "想重点说明的、不想拍的、必须体现的信息，都可以写。",
        placeholder: "我还想补充……",
      });
    } else {
      els.title.textContent = "核对这批视频的需求";
      els.help.textContent = "填写了可以返回修改，确认后生成一份 A4 需求问卷。";
      var summary = document.createElement("dl");
      summary.className = "intake-summary";
      var rows = [
        ["店铺名称", state.name],
        ["联系方式", state.contact],
        ["联系人", state.person],
        ["业务方向", TRACKS[state.track] ? TRACKS[state.track].name : ""],
        ["想讲的内容", state.offer],
        ["希望达到的效果", state.goal === "我自己写" ? state.goalNote : state.goal],
        ["常讲的细节", state.points],
        ["目标顾客", (state.audience || []).join("、")],
        ["顾客问过", state.quote],
        ["发布平台", (state.platforms || []).join("、") + (state.other ? "、" + state.other : "")],
        ["推广方式", state.mode],
        ["素材或自有账号", state.accounts],
        ["其他补充", state.note],
      ];
      rows.forEach(function (row) {
        if (!row[1]) return;
        var div = document.createElement("div");
        div.innerHTML = "<dt>" + esc(row[0]) + "</dt><dd>" + esc(row[1]) + "</dd>";
        summary.appendChild(div);
      });
      els.fields.appendChild(summary);

      var consent = document.createElement("label");
      consent.className = "consent";
      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = state.consent;
      cb.addEventListener("change", function () {
        state.consent = cb.checked;
      });
      consent.appendChild(cb);
      consent.appendChild(
        document.createTextNode(
          "我同意稿法视频工厂使用本次填写的信息，用于了解业务和回复咨询。"
        )
      );
      els.fields.appendChild(consent);
    }
  }

  function next() {
    if (step === 0) {
      if (!state.name.trim()) return fail("请填写品牌、门店或公司名称。");
      if (!state.contact.trim()) return fail("请留一个手机号或微信号。");
    }
    if (step === 1 && state.track < 0) return fail("请选择一个业务方向。");
    if (step === 2 && !state.offer.trim()) return fail("请写一句你最想让别人知道的事。");
    if (step === TOTAL - 1) return submit();

    step = Math.min(step + 1, TOTAL - 1);
    clearErr();
    render();
    root.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function prev() {
    step = Math.max(step - 1, 0);
    clearErr();
    render();
  }

  function fail(msg) {
    els.err.textContent = msg;
    els.err.hidden = false;
  }

  function clearErr() {
    els.err.hidden = true;
    els.err.textContent = "";
  }

  function summaryText() {
    var lines = [];
    var push = function (k, v) {
      if (v) lines.push(k + "：" + v);
    };
    push("店铺名称", state.name);
    push("联系方式", state.contact);
    push("联系人", state.person);
    push("业务方向", TRACKS[state.track] ? TRACKS[state.track].name : "");
    push("想讲的内容", state.offer);
    push("希望达到的效果", state.goal === "我自己写" ? state.goalNote : state.goal);
    push("常讲的细节", state.points);
    push("目标顾客", (state.audience || []).join("、"));
    push("顾客问过", state.quote);
    push("发布平台", (state.platforms || []).join("、") + (state.other ? "、" + state.other : ""));
    push("推广方式", state.mode);
    push("素材或自有账号", state.accounts);
    push("其他补充", state.note);
    push("提交时间", new Date().toLocaleString("zh-CN"));
    return lines.join("\n");
  }

  function submit() {
    if (!state.consent) return fail("请先勾选同意，再生成问卷。");
    clearErr();
    els.next.disabled = true;
    els.next.textContent = "正在生成…";

    // 回执编号：前端生成一次，页面与接口共用同一份，避免两边对不上
    var receipt =
      "GF-" +
      new Date().toISOString().slice(0, 10).replace(/-/g, "") +
      "-" +
      Math.floor(Math.random() * 900 + 100);

    fetch("/api/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        receipt: receipt,
        name: state.name,
        contact: state.contact,
        person: state.person,
        track: TRACKS[state.track] ? TRACKS[state.track].name : "",
        content: summaryText(),
      }),
    })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json().catch(function () {
          return {};
        });
      })
      .then(function (data) {
        // 接口返回的编号优先，缺失则沿用前端生成的那一份
        if (data && data.receipt) receipt = data.receipt;
        renderSheet(receipt, false);
      })
      .catch(function (e) {
        // 接口不可用也要能出问卷：本地预览或接口异常时仍然打印/保存
        renderSheet(receipt, true, e);
      })
      .then(function () {
        // 按钮复位，避免一直停在「正在生成…」
        els.next.disabled = false;
        els.next.textContent = "重新生成问卷";
      });
  }

  /* ---------- A4 需求问卷 ---------- */
  var sheetSection = document.getElementById("sheetSection");
  var sheetEl = document.querySelector("[data-sheet]");
  var sheetScale = document.querySelector("[data-scale]");
  var receiptEl = document.querySelector("[data-receipt]");
  var warnEl = document.querySelector("[data-warn]");
  var printBtn = document.querySelector("[data-print]");
  var backBtn = document.querySelector("[data-back]");
  var formSection = document.querySelector(".intake-section");

  var CFG = window.__GF || {};

  var SHEET_BLANKS = [
    ["门店地址", 1],
    ["主推产品与价格带", 1],
    ["现有账号（抖音 / 视频号 / 小红书）", 1],
    ["这次最想推的 1–3 款", 2],
    ["拍摄能配合的时间段", 1],
    ["预算与批次意向", 1],
  ];

  var SHEET_SHOTS = [
    "门头招牌（带店名）",
    "店内环境全景",
    "产品 / 菜品特写",
    "制作或操作过程",
    "人物出镜",
    "菜单价目表",
    "包装与出品特写",
    "现有账号主页截图",
    "营业执照 / 资质",
  ];

  function sheetRows() {
    return [
      ["门店名称", state.name],
      ["联系人", state.person],
      ["联系方式", state.contact],
      ["业务方向", TRACKS[state.track] ? TRACKS[state.track].name : ""],
      ["想讲的内容", state.offer],
      ["希望达到的效果", state.goal === "我自己写" ? state.goalNote : state.goal],
      ["常讲的细节", state.points],
      ["目标顾客", (state.audience || []).join("、")],
      ["顾客问过", state.quote],
      ["发布平台", (state.platforms || []).join("、") + (state.other ? "、" + state.other : "")],
      ["推广方式", state.mode],
      ["素材或自有账号", state.accounts],
      ["其他补充", state.note],
    ].filter(function (r) {
      return r[1];
    });
  }

  function renderSheet(receipt, offline, err) {
    if (!sheetSection || !sheetEl) return;
    var rows = sheetRows();
    var today = new Date();
    var dateStr =
      today.getFullYear() +
      " 年 " +
      (today.getMonth() + 1) +
      " 月 " +
      today.getDate() +
      " 日";

    var kv = rows
      .map(function (r) {
        return (
          "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>"
        );
      })
      .join("");

    var blanks = SHEET_BLANKS.map(function (b) {
      var lines = "";
      for (var i = 0; i < b[1]; i++) {
        lines += "<i" + (i ? ' class="tall"' : "") + "></i>";
      }
      return '<div class="blank"><span>' + esc(b[0]) + "</span><div>" + lines + "</div></div>";
    }).join("");

    var shots = SHEET_SHOTS.map(function (s) {
      return '<li><span class="box"></span>' + esc(s) + "</li>";
    }).join("");

    sheetEl.innerHTML =
      '<div class="sheet-head">' +
        '<div class="sheet-brand">' +
          '<img src="/assets/logo.svg" alt="稿法">' +
          "<b>稿法</b><span>视频工厂</span>" +
        "</div>" +
        '<div class="sheet-meta">' +
          "问卷编号 <b>" + esc(receipt) + "</b><br>" +
          "填表日期 " + esc(dateStr) +
        "</div>" +
      "</div>" +
      '<h1 class="sheet-title">视频需求问卷</h1>' +
      '<p class="sheet-lead">本页由线上填写的资料自动生成，带 ★ 的空栏请手写补充，签字后回传给我们。收到后当天给你首批批次、成片样例与报价。</p>' +
      '<section class="sheet-sec">' +
        '<h2 class="sheet-h2"><i>§ 01</i>线上已填资料</h2>' +
        '<dl class="sheet-kv">' + kv + "</dl>" +
      "</section>" +
      '<section class="sheet-sec">' +
        '<h2 class="sheet-h2"><i>§ 02</i>请手写补充</h2>' +
        '<div class="sheet-blanks">' + blanks + "</div>" +
      "</section>" +
      '<section class="sheet-sec">' +
        '<h2 class="sheet-h2"><i>§ 03</i>可拍摄素材清单（能拍的打勾）</h2>' +
        '<ul class="sheet-checks">' + shots + "</ul>" +
        '<p class="sheet-hint">清单不必全有，缺的部分我们协助补拍。手机横着拍、竖着拍都可以，原始画质不要压缩。</p>' +
      "</section>" +
      '<section class="sheet-sec">' +
        '<h2 class="sheet-h2"><i>§ 04</i>交付确认</h2>' +
        '<div class="sheet-sign">' +
          "<div>首批条数<i></i></div>" +
          "<div>期望交付日期<i></i></div>" +
          "<div>填表人签字<i></i></div>" +
          "<div>日期<i></i></div>" +
        "</div>" +
      "</section>" +
      '<footer class="sheet-foot">' +
        '<div class="sheet-contact">' +
          '<div class="wx"><span>加微信</span><b>' + esc(CFG.wechat || "zsy80118") + "</b>" +
            (CFG.wechatName ? "<em>" + esc(CFG.wechatName) + "</em>" : "") +
          "</div>" +
          '<div class="ln"><span>电话</span>' + esc(CFG.phone || "17282282007") + "　<span>座机</span>" + esc(CFG.landline || "0710-3271010") + "</div>" +
          '<div class="ln"><span>邮箱</span>' + esc(CFG.email || "dancerz@qq.com") + "</div>" +
          '<div class="ln"><span>地址</span>' + esc(CFG.address || "") + "</div>" +
        "</div>" +
        (CFG.qr
          ? '<div class="sheet-qr"><img src="/assets/wechat-qr.png" alt="微信二维码"><span>扫一扫加微信</span></div>'
          : "") +
        '<div class="sheet-foot-note">' +
          "<b>回传方式：</b>打印后拍照发微信，或直接保存 PDF 发到微信。编号请写在文件名前面，我们按编号回复。" +
        "</div>" +
      "</footer>";

    if (receiptEl) receiptEl.textContent = receipt;
    if (warnEl) {
      warnEl.hidden = !offline;
      if (offline)
        warnEl.textContent =
          "网络未连通，问卷已在本机生成。微信发给我们一样有效。" +
          (err && err.message ? "（" + err.message + "）" : "");
    }

    sheetSection.hidden = false;
    document.body.classList.add("has-sheet");
    // 生成后收起表单区：屏幕上只留问卷纸，打印时也不会带出表单内容
    if (formSection) formSection.hidden = true;
    fitSheet();
    sheetSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function fitSheet() {
    if (!sheetEl || !sheetScale) return;
    var avail = sheetScale.parentElement.clientWidth;
    var sheetW = sheetEl.offsetWidth;
    if (!sheetW) return;
    var scale = Math.min(1, avail / sheetW);
    sheetEl.style.transform = scale < 1 ? "scale(" + scale + ")" : "";
    sheetScale.style.width = sheetW * scale + "px";
    sheetScale.style.height = sheetEl.offsetHeight * scale + "px";
  }

  if (printBtn) {
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }
  if (backBtn) {
    backBtn.addEventListener("click", function () {
      // 回到表单修改：问卷纸留在下方，改完可再次生成
      if (formSection) formSection.hidden = false;
      els.next.disabled = false;
      els.next.textContent = "重新生成问卷";
      root.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
  window.addEventListener("resize", fitSheet);


  els.next.addEventListener("click", next);
  els.prev.addEventListener("click", prev);
  render();
})();
