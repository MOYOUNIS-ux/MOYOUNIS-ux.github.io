/*
 * Cloudflare Worker: receives visitor events from the portfolio site and forwards them to a Telegram bot.
 * The bot token stays here (as a secret) and is never exposed in the website's code.
 *
 * Settings → Variables and Secrets:
 *   BOT_TOKEN  (Secret)  the token from @BotFather
 *   CHAT_ID    (Text)    your Telegram chat id. Leave it empty at first, open the worker URL
 *                         in a browser after messaging your bot, and it will show your chat id.
 *   ALLOWED    (Text, optional) comma-separated allowed site origins.
 *                         Default: https://moyounis-ux.github.io
 */

const LABEL = {
  visit: "👀 زائر دخل الموقع",
  pdf: "📥 حمّل البورتفوليو",
  vcf: "👤 حفظ رقمك على موبايله",
  share_open: "🔗 فتح نافذة مشاركة الموقع",
  share: "📤 شارك الموقع",
  wa: "💬 داس على واتساب عشان يكلمك",
  mail: "✉️ داس على الإيميل",
  call: "📞 داس على الاتصال",
  link: "🔗 فتح لينك",
  book: "📅🔥 حجز استشارة مجانية!",
  ics: "🗓️ ضاف ميعاد الاستشارة لتقويمه",
  form: "📝🔥 بعت رسالة من فورم التواصل!",
  cfg: "🧩🔥 صمّم نظام وبعته على واتساب!",
  project: "📂 فتح تفاصيل مشروع",
  chat: "🤖 فتح الشات",
  lang: "🌐 غيّر لغة الموقع",
  leave: "🚪 خرج من الموقع",
};
const KEY = {
  name: "👤 الاسم", phone: "📱 الموبايل", day: "📅 اليوم", time: "🕒 الساعة", method: "📍 الطريقة",
  topic: "💼 الموضوع", note: "📝 ملاحظات", via: "📨 اتبعت على", company: "🏢 الشركة", type: "💼 النوع",
  msg: "💬 الرسالة", sector: "🏭 المجال", modules: "🧩 الموديولات", title: "📂 المشروع", channel: "📤 عن طريق",
  file: "📄 الملف", to: "🌐 إلى", url: "🔗 اللينك", dur: "⏱️ قعد", secs: "👁️ شاف", scroll: "📜 نزل لحد",
};
const SEC = {
  why: "ليه أنا", services: "الخدمات", platforms: "Odoo و SAP", experience: "الخبرات", projects: "المشاريع",
  build: "صمّم نظامك", tech: "الأدوات", clients: "العملاء", process: "طريقة الشغل", book: "الحجز", contact: "التواصل",
};

const esc = s => String(s ?? "").replace(/[<>&]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c])).slice(0, 700);
const flag = cc => /^[A-Z]{2}$/.test(cc || "") ? String.fromCodePoint(...[...cc].map(c => 0x1f1a5 + c.charCodeAt(0))) : "";
function country(cc) {
  try { return new Intl.DisplayNames(["ar"], { type: "region" }).of(cc) || cc; } catch (e) { return cc || ""; }
}
function waLink(phone) {
  let d = String(phone || "").replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("00")) d = d.slice(2);
  else if (/^01\d{9}$/.test(d)) d = "2" + d;               // Egyptian mobile 01xxxxxxxxx
  else if (/^05\d{8}$/.test(d)) d = "966" + d.slice(1);    // Saudi mobile 05xxxxxxxx
  return d.length >= 8 ? `https://wa.me/${d}` : "";
}

const hits = new Map(); // simple per-instance rate limit
function limited(ip) {
  const now = Date.now(), h = hits.get(ip) || { n: 0, t: now };
  if (now - h.t > 600000) { h.n = 0; h.t = now; }
  h.n++; hits.set(ip, h);
  if (hits.size > 5000) hits.clear();
  return h.n > 60;
}

function build(ev, cf) {
  const lines = [];
  const loc = [cf.city, cf.region && cf.region !== cf.city ? cf.region : "", country(cf.country)].filter(Boolean).join("، ");
  const lead = ev.lead || {};
  lines.push(`<b>${esc(LABEL[ev.t] || ev.t)}</b>`);
  lines.push(`🆔 زائر <code>#${esc(ev.v)}</code>${ev.n > 1 ? ` · الزيارة رقم ${esc(ev.n)} 🔁` : " · أول زيارة"}`);
  if (lead.name || lead.phone) lines.push(`⭐ معروف: <b>${esc(lead.name)}</b> ${esc(lead.phone)}`);

  const d = ev.d || {};
  const keys = Object.keys(d).filter(k => d[k] !== "" && d[k] != null);
  if (keys.length) {
    lines.push("");
    for (const k of keys) {
      let v = d[k];
      if (k === "secs" && Array.isArray(v)) v = esc(v.map(s => SEC[s] || s).join("، "));
      else if (Array.isArray(v)) v = "\n  • " + v.map(esc).join("\n  • ");
      else v = esc(v);
      lines.push(`${KEY[k] || esc(k)}: ${v}`);
    }
  }
  const phone = d.phone || lead.phone, wl = waLink(phone);
  if (wl && (ev.t === "book" || ev.t === "form")) lines.push(`\n👉 <a href="${wl}">كلّمه على واتساب دلوقتي</a>`);

  lines.push("");
  lines.push(`📍 ${esc(loc) || "مكان غير معروف"} ${flag(cf.country)}${cf.asOrganization ? ` · 🛜 ${esc(cf.asOrganization)}` : ""}`);
  if (ev.dev) lines.push(`📱 ${esc(ev.dev)}`);
  if (ev.t === "visit") {
    if (ev.src) lines.push(`🔗 جاي من: <b>${esc(ev.src)}</b>`);
    if (ev.tz) lines.push(`🕒 توقيته: ${esc(ev.tz)}`);
    lines.push(`🌐 فاتح الموقع ${ev.lang === "en" ? "بالإنجليزي" : "بالعربي"}${ev.page ? ` · ${esc(ev.page)}` : ""}`);
  }
  return lines.join("\n");
}

export default {
  async fetch(req, env, ctx) {
    const allowed = (env.ALLOWED || "https://moyounis-ux.github.io").split(",").map(s => s.trim());
    const origin = req.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : allowed[0],
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    if (req.method === "GET") {
      // Setup helper: shows your chat id until CHAT_ID is set.
      if (!env.BOT_TOKEN) return new Response("أضف BOT_TOKEN في Settings → Variables and Secrets الأول.", { headers: { "content-type": "text/plain; charset=utf-8" } });
      if (env.CHAT_ID) return new Response("✅ شغال. الإشعارات بتتبعت على تليجرام.", { headers: { "content-type": "text/plain; charset=utf-8" } });
      const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/getUpdates`).then(r => r.json()).catch(() => ({}));
      const ids = [...new Set((r.result || []).map(u => (u.message || u.channel_post || {}).chat).filter(Boolean).map(c => `${c.id}  (${c.first_name || c.title || ""})`))];
      return new Response(ids.length ? "الـ CHAT_ID بتاعك:\n" + ids.join("\n") : "ابعت أي رسالة للبوت بتاعك على تليجرام الأول، وبعدين اعمل Refresh للصفحة دي.", { headers: { "content-type": "text/plain; charset=utf-8" } });
    }

    if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });
    if (origin && !allowed.includes(origin)) return new Response("Forbidden", { status: 403, headers: cors });
    const ip = req.headers.get("CF-Connecting-IP") || "";
    if (limited(ip)) return new Response("Too many", { status: 429, headers: cors });

    let ev;
    try {
      const body = await req.text();
      if (body.length > 6000) return new Response("Too large", { status: 413, headers: cors });
      ev = JSON.parse(body);
    } catch (e) { return new Response("Bad request", { status: 400, headers: cors }); }
    if (!ev || typeof ev.t !== "string" || !LABEL[ev.t]) return new Response("Bad event", { status: 400, headers: cors });

    const text = build(ev, req.cf || {});
    ctx.waitUntil(fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: env.CHAT_ID, text, parse_mode: "HTML", disable_web_page_preview: true }),
    }));
    return new Response(null, { status: 204, headers: cors });
  },
};
