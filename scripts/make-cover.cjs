// Usage: node scripts/make-cover.cjs <slug> "<Title>" "<Tag 1>" "<Tag 2>"
// Writes public/images/blog/<slug>/cover.png (1200x630).
const fs = require('fs'), path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/npm-tools/node_modules/playwright')); }
const [slug, title, a = 'Automation', c = ''] = process.argv.slice(2);
const out = path.join(__dirname, '..', 'public', 'images', 'blog', slug); fs.mkdirSync(out, { recursive: true });
const F = path.join(__dirname, '..', 'node_modules', '@fontsource-variable', 'playfair-display', 'files');
const font = (f) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(F, f)).toString('base64');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const words = title.split(' '), last = words.pop(), head = words.join(' ');
const size = title.length > 70 ? 54 : title.length > 48 ? 64 : 76;
const pill = (t) => `<span style="padding:8px 20px;border:1px solid #2a2a2a;border-radius:99px;color:#a8a49c">${esc(t)}</span>`;
const html = `<html><head><style>
@font-face{font-family:PF;font-weight:400 900;font-style:normal;src:url(${font('playfair-display-latin-wght-normal.woff2')})}
@font-face{font-family:PF;font-weight:400 900;font-style:italic;src:url(${font('playfair-display-latin-wght-italic.woff2')})}
</style></head><body style="margin:0;width:1200px;height:630px;background:#0b0b0b;color:#f3f1ec;position:relative;overflow:hidden;font-family:Helvetica,Arial,sans-serif">
<div style="position:absolute;left:80px;right:80px;top:70px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #2a2a2a;padding-bottom:22px;font:500 18px monospace;letter-spacing:.16em;text-transform:uppercase;color:#a8a49c"><span>Blog</span><span style="display:flex;gap:10px;letter-spacing:.08em">${pill(a)}${c ? pill(c) : ''}</span></div>
<div style="position:absolute;left:80px;top:170px;width:1040px;font:800 ${size}px/1.04 PF,serif;text-transform:uppercase;letter-spacing:-1px">${esc(head)} <em style="font-weight:400;color:#38b6ff">${esc(last)}</em></div>
<div style="position:absolute;left:80px;bottom:60px;font:800 32px PF,serif">George<em style="font-weight:400">TheDeveloper</em></div>
<div style="position:absolute;right:80px;bottom:66px;font:500 18px monospace;letter-spacing:.16em;color:#a8a49c">GEORGETHEDEVELOPER.VERCEL.APP</div></body></html>`;
(async () => {
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined });
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(out, 'cover.png') }); await b.close(); console.log('cover ->', out);
})();
