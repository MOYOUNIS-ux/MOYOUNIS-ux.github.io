// Builds downloads/Mohamed-Younis-Portfolio-{AR,EN}.pdf from the data in index.html.
// Run: node _build/build-pdf.js   (needs Playwright + Chromium)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const A = p => 'file://' + path.join(ROOT, p);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(A('index.html'));
  const D = await page.evaluate(() => ({ I18N, WHY, SERVICES, PLATFORMS, EXPERIENCE, PROJECTS, CLIENTS, CONFIG, STEPS }));

  for (const lang of ['ar', 'en']) {
    const L = D.I18N[lang], tr = o => (o && typeof o === 'object' && !Array.isArray(o)) ? o[lang] : o;
    const strip = h => String(h).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
    const ar = lang === 'ar';
    const T = ar ? {
      title: 'مهندس برمجيات · أنظمة ERP و Odoo', sub: 'خريج 2018 · كمّلت دراسة المحاسبة ودمجت البرمجة مع الحسابات · برامج مخصصة أوفلاين وأونلاين للمصانع والشركات الخدمية',
      years: 'سنوات خبرة', projects: 'مشروع منفّذ', countries: 'دول', odoo: 'Odoo من 13 للأحدث',
      why: 'ليه أنا؟', services: 'الخدمات', plat: 'الأنظمة والشهادات', exp: 'الخبرات', proj: 'مشاريع نفّذتها', clients: 'من عملائي',
      contact: 'تواصل معايا', steps: 'إزاي بنشتغل', cpa: 'دراسة محاسبة معتمدة (CPA)', book: 'احجز استشارة مجانية (30 دقيقة) من الموقع', scan: 'امسح الكود وافتح الموقع', page: 'صفحة',
    } : {
      title: 'Software Engineer · ERP & Odoo', sub: 'Class of 2018 · then studied accounting and merged it with programming',
      years: 'Years of experience', projects: 'Projects delivered', countries: 'Countries', odoo: 'Odoo v13 → latest',
      why: 'Why work with me', services: 'Services', plat: 'Platforms & certifications', exp: 'Experience', proj: 'Selected projects', clients: 'Clients',
      contact: 'Get in touch', steps: 'How we work', cpa: 'Accredited accounting studies (CPA)', book: 'Book a free 30-minute consultation on the website', scan: 'Scan to open the website', page: 'Page',
    };
    const certs = [['odoo.svg', L.c1t], ['sap.svg', L.c2t], [null, T.cpa]];
    const foot = n => `<div class="foot"><span>Mohamed Younis · moyounis-ux.github.io</span><span>${T.page} ${n} / 4</span></div>`;

    const html = `<!DOCTYPE html><html lang="${lang}" dir="${ar ? 'rtl' : 'ltr'}"><head><meta charset="utf-8">
<link rel="stylesheet" href="${A('assets/fonts/fonts.css')}">
<style>
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Readex Pro',sans-serif;color:#1e1b3a;font-size:10pt;line-height:1.65;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{width:210mm;height:297mm;position:relative;overflow:hidden;page-break-after:always;padding:14mm 14mm 18mm;background:#fbfaff}
.pg:last-child{page-break-after:auto}
.gt{color:#7c3aed}
.head{margin:-14mm -14mm 0;padding:12mm 14mm 10mm;color:#fff;background:linear-gradient(120deg,#0b1020 0%,#2a1960 55%,#5b21b6 100%);position:relative}
.head::after{content:"";position:absolute;inset:auto 0 0 0;height:4px;background:linear-gradient(90deg,#22d3ee,#8b5cf6,#f472b6)}
.hrow{display:flex;gap:9mm;align-items:center}
.ph{width:42mm;height:42mm;border-radius:10mm;object-fit:cover;border:3px solid rgba(255,255,255,.85);box-shadow:0 8px 30px rgba(0,0,0,.4);flex:none}
.name{font-size:26pt;font-weight:700;line-height:1.15;direction:ltr;text-align:start}
.name2{font-size:14pt;color:#a5f3fc;font-weight:600}
.role{font-size:13pt;font-weight:600;margin-top:2mm}
.subt{color:#cbd5ff;font-size:10pt}
.slog{margin-top:3mm;display:inline-block;padding:1.2mm 4mm;border-radius:20mm;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);font-weight:600;font-size:9.5pt}
.certs{display:flex;gap:3mm;margin-top:4mm;flex-wrap:wrap}
.cert{display:flex;align-items:center;gap:2mm;background:#fff;color:#1e1b3a;border-radius:3mm;padding:1.6mm 3.2mm;font-weight:600;font-size:9pt}
.cert img{height:5mm}.cert .cpa{font-weight:800;color:#0b3d91}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;margin:5mm 0 4.5mm}
.st{background:#fff;border:1px solid #e6e1fb;border-radius:4mm;padding:4mm;text-align:center;box-shadow:0 2px 10px rgba(91,33,182,.06)}
.st b{display:block;font-size:20pt;line-height:1.1;color:#6d28d9;direction:ltr}
.st span{font-size:8pt;color:#5b5a78;display:block}
h2{font-size:15pt;font-weight:700;margin:0 0 3.5mm;display:flex;align-items:center;gap:3mm}
h2::before{content:"";width:3mm;height:7mm;border-radius:2mm;background:linear-gradient(#22d3ee,#8b5cf6)}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:3.2mm}
.box{background:#fff;border:1px solid #e6e1fb;border-radius:4mm;padding:3mm 3.6mm}
.box h3{font-size:10.8pt;font-weight:600;margin-bottom:1mm;display:flex;gap:2mm;align-items:center}
.box p{font-size:8.3pt;color:#4b4a66;line-height:1.48}
.box.wide{grid-column:span 2;background:linear-gradient(135deg,#ecfeff,#f3e8ff);border-color:#d8ccfb}
.cost{margin-top:3mm;border-radius:4mm;padding:3mm 5mm;background:linear-gradient(135deg,#fff7ed,#fdf2f8);border:1px solid #fbd5b5}
.cost b{font-size:10.5pt;display:block}.cost p{font-size:9pt;color:#5b4a3a}
.quote{margin-top:2.5mm;padding:2.6mm 6mm;border-radius:4mm;background:#1e1b3a;color:#fff;font-size:10.5pt;font-weight:600;text-align:center}
.quote small{display:block;color:#a5b4fc;font-weight:400;font-size:8.5pt;margin-top:1mm}
.sec{margin-bottom:7mm}
.plat{display:flex;gap:3mm;align-items:flex-start}
.plat img{width:12mm;height:12mm;flex:none;background:#fff;border-radius:3mm;padding:1.5mm;border:1px solid #eee}
.tag{display:inline-block;font-size:7.8pt;padding:.4mm 2.4mm;border-radius:10mm;background:#ecfeff;color:#0e7490;border:1px solid #a5f3fc;margin:.6mm .6mm 0 0}
.proj .em{font-size:14pt}
.proj .sec2{font-size:7.8pt;color:#7c3aed;font-weight:600}
.chips{display:flex;flex-wrap:wrap;gap:2.4mm}
.chip{background:#fff;border:1px solid #e6e1fb;border-radius:3mm;padding:1.8mm 3.4mm;font-size:9pt}
.chip b{font-weight:600}.chip span{color:#6b6a88;font-size:8pt}
.step{display:flex;gap:3mm;align-items:flex-start}.step i{font-style:normal;width:8mm;height:8mm;flex:none;border-radius:2.5mm;display:grid;place-items:center;color:#fff;font-weight:700;background:linear-gradient(135deg,#22d3ee,#8b5cf6)}
.contact{display:grid;grid-template-columns:1fr auto;gap:6mm;align-items:center;margin-top:5mm;padding:6mm;border-radius:5mm;color:#fff;background:linear-gradient(120deg,#0b1020,#2a1960 60%,#5b21b6)}
.contact .row{display:flex;gap:2.5mm;align-items:center;margin:1.2mm 0;font-size:10.5pt}
.contact .row span{direction:ltr;unicode-bidi:isolate}
.contact .qr{background:#fff;border-radius:4mm;padding:3mm;text-align:center;color:#1e1b3a;font-size:7.5pt}
.contact .qr img{width:34mm;height:34mm;display:block}
.cta{display:inline-block;margin-top:2.5mm;padding:1.6mm 4mm;border-radius:3mm;background:#22c55e;color:#fff;font-weight:600;font-size:9.5pt}
.foot{position:absolute;bottom:4.5mm;left:14mm;right:14mm;display:flex;justify-content:space-between;font-size:7.8pt;color:#8b89a8;border-top:1px solid #e6e1fb;padding-top:2mm}
</style></head><body>

<div class="pg">
  <div class="head"><div class="hrow">
    <img class="ph" src="${A('assets/mohamed-younis.jpg')}">
    <div>
      <div class="name">Mohamed Younis</div><div class="name2">محمد يونس</div>
      <div class="role">${T.title}</div><div class="subt">${T.sub}</div>
      <div class="slog">✦ ${strip(L.slogan).replace("✦","").trim()}</div>
      <div class="certs">${certs.map(c => `<span class="cert">${c[0] ? `<img src="${A('assets/tech/' + c[0])}">` : '<span class="cpa">CPA</span>'}${c[1]}</span>`).join('')}</div>
    </div></div></div>
  <div class="stats">
    <div class="st"><b>8+</b><span>${T.years}</span></div><div class="st"><b>20+</b><span>${T.projects}</span></div>
    <div class="st"><b>5</b><span>${T.countries}</span><span>🇪🇬 🇸🇦 🇦🇪 🇮🇹 🇹🇳</span></div><div class="st"><b>13→</b><span>${T.odoo}</span></div>
  </div>
  <h2>${strip(L.hWhy)}</h2>
  <div class="grid2">${D.WHY.map(w => `<div class="box ${w.big ? 'wide' : ''}"><h3>${w.ic} ${tr(w.h)}</h3><p>${tr(w.p)}</p></div>`).join('')}</div>
  <div class="cost"><b>💰 ${L.costH}</b><p>${L.costP}</p></div>
  <div class="quote">“${L.quote}”<small>— ${ar ? D.CONFIG.nameAr : D.CONFIG.nameEn}</small></div>
  ${foot(1)}
</div>

<div class="pg">
  <div class="sec"><h2>${T.services}</h2>
    <div class="grid3">${D.SERVICES.map(s => `<div class="box"><h3>${s.ic} ${tr(s.h)}</h3><p>${tr(s.p)}</p></div>`).join('')}</div></div>
  <div class="sec"><h2>${T.plat}</h2>
    <div class="grid3">${D.PLATFORMS.map(p => `<div class="box plat"><img src="${A(p.img)}"><div><h3>${p.name}</h3><p>${tr(p.p)}</p></div></div>`).join('')}</div></div>
  <div class="sec"><h2>${T.exp}</h2>
    <div class="grid2">${D.EXPERIENCE.map(e => `<div class="box"><h3>${tr(e.h)}</h3><div>${tr(e.where).map(w => `<span class="tag">${w}</span>`).join('')}</div><p style="margin-top:1.5mm">${tr(e.p)}</p></div>`).join('')}</div></div>
  ${foot(2)}
</div>

<div class="pg">
  <div class="sec"><h2>${T.proj}</h2>
    <div class="grid3">${D.PROJECTS.map(p => `<div class="box proj"><div class="em">${p.icon}</div><span class="sec2">${tr(p.sector)}</span><h3>${tr(p.title)}</h3><p>${tr(p.desc)}</p></div>`).join('')}</div></div>
  ${foot(3)}
</div>

<div class="pg">
  <div class="sec"><h2>${T.steps}</h2>
    <div class="grid2">${D.STEPS.map((x, i) => `<div class="box step"><i>${i + 1}</i><div><h3>${tr(x.h)}</h3><p>${tr(x.p)}</p></div></div>`).join('')}
      <div class="box step" style="background:linear-gradient(135deg,#ecfdf5,#ecfeff);border-color:#a7f3d0"><i style="background:#22c55e">✓</i><div><h3>📅 ${T.book}</h3><p>moyounis-ux.github.io/#book</p></div></div></div></div>
  <div class="sec"><h2>${T.clients}</h2>
    <div class="chips">${D.CLIENTS.map(c => `<span class="chip"><b>${tr(c.name)}</b> <span>· ${tr(c.d)}</span></span>`).join('')}</div></div>
  <div class="contact">
    <div>
      <h2 style="color:#fff">${T.contact}</h2>
      <div class="row">💬 <span>${D.CONFIG.phone}</span></div>
      <div class="row">✉️ <span>${D.CONFIG.email}</span></div>
      <div class="row">🌐 <span>moyounis-ux.github.io</span></div>
      <div class="row">🐙 <span>github.com/MOYOUNIS-ux</span></div>
      <span class="cta">📅 ${T.book}</span>
    </div>
    <div class="qr"><img src="${A('assets/qr.svg')}">${T.scan}</div>
  </div>
  ${foot(4)}
</div>
</body></html>`;
    const tmp = path.join(ROOT, '_build', `print-${lang}.html`);
    fs.writeFileSync(tmp, html);
    const p2 = await browser.newPage();
    await p2.goto('file://' + tmp); await p2.evaluate(() => document.fonts.ready); await p2.waitForTimeout(400);
    const out = path.join(ROOT, 'downloads', `Mohamed-Younis-Portfolio-${lang.toUpperCase()}.pdf`);
    await p2.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true });
    await p2.screenshot({ path: path.join(ROOT, '_build', `preview-${lang}.png`), fullPage: true });
    fs.unlinkSync(tmp);
    console.log('wrote', out, fs.statSync(out).size);
  }
  await browser.close();
})();
