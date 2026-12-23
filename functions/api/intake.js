/**
 * 在线提交接口（Cloudflare Pages Function）
 *
 * POST /api/intake
 * body: { name, contact, person, track, content }
 *
 * 目前不落库：接收后写入日志（Cloudflare Pages Functions 的 console 会输出），
 * 返回回执编号。若要接入企业微信/邮件/CRM，在此追加转发逻辑即可。
 */
export async function onRequestPost({ request, env }) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ ok: false, error: "请求格式不正确" }, 400);
  }

  const name = String(payload.name || "").trim();
  const contact = String(payload.contact || "").trim();
  const content = String(payload.content || "").trim();

  if (!name) return json({ ok: false, error: "缺少品牌或门店名称" }, 400);
  if (!contact) return json({ ok: false, error: "缺少联系方式" }, 400);
  if (!content) return json({ ok: false, error: "缺少需求内容" }, 400);

  const receipt =
    String(payload.receipt || "").trim() ||
    "GF-" +
      new Date().toISOString().slice(0, 10).replace(/-/g, "") +
      "-" +
      Math.floor(Math.random() * 900 + 100);

  const record = {
    receipt,
    name,
    contact,
    person: String(payload.person || "").trim(),
    track: String(payload.track || "").trim(),
    content,
    ip: request.headers.get("cf-connecting-ip") || "",
    ua: request.headers.get("user-agent") || "",
    at: new Date().toISOString(),
  };

  console.log("[intake]", JSON.stringify(record));

  // 可选：转发到外部系统（未配置时跳过）
  if (env && env.INTAKE_WEBHOOK) {
    try {
      await fetch(env.INTAKE_WEBHOOK, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      });
    } catch (e) {
      console.error("[intake] webhook failed:", e.message);
    }
  }

  return json({ ok: true, receipt });
}

export async function onRequestOptions() {
  return json({}, 204);
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
