// Usage: node scripts/make-og.cjs   (builds public/images/og/work/<slug>.png for every case study, 1200x630)
const fs = require('fs'), path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/npm-tools/node_modules/playwright')); }
const dir = path.join(__dirname, '..', 'src', 'content', 'work'), out = path.join(__dirname, '..', 'public', 'images', 'og', 'work');
fs.mkdirSync(out, { recursive: true });
const F = path.join(__dirname, '..', 'node_modules', '@fontsource-variable', 'playfair-display', 'files');
const font = (f) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(F, f)).toString('base64');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const get = (t, k) => { const m = t.match(new RegExp('^' + k + ':\\s*(.*)$', 'm')); return m ? m[1].trim().replace(/^["']|["']$/g, '') : ''; };
const page = (title, cat, client) => {
  const w = title.split(' '), last = w.pop(), head = w.join(' ');
  const size = title.length > 70 ? 50 : title.length > 50 ? 58 : 68;
  return `<html><head><style>
@font-face{font-family:PF;font-weight:400 900;font-style:normal;src:url(${font('playfair-display-latin-wght-normal.woff2')})}
@font-face{font-family:PF;font-weight:400 900;font-style:italic;src:url(${font('playfair-display-latin-wght-italic.woff2')})}</style></head>
<body style="margin:0;width:1200px;height:630px;background:#0b0b0b;color:#f3f1ec;position:relative;overflow:hidden;font-family:Helvetica,Arial,sans-serif">
<div style="position:absolute;left:80px;right:80px;top:70px;display:flex;justify-content:space-between;border-bottom:1px solid #2a2a2a;padding-bottom:22px;font:500 18px monospace;letter-spacing:.16em;text-transform:uppercase;color:#a8a49c"><span>Case study</span><span>${esc(cat)}</span></div>
<div style="position:absolute;left:80px;top:165px;width:1040px;font:800 ${size}px/1.06 PF,serif;text-transform:uppercase;letter-spacing:-1px">${esc(head)} <em style="font-weight:400;color:#38b6ff">${esc(last)}</em></div>
<div style="position:absolute;left:80px;bottom:112px;font:500 20px Helvetica;color:#a8a49c">For ${esc(client)}</div>
<div style="position:absolute;left:80px;bottom:56px;font:800 32px PF,serif">George<em style="font-weight:400">TheDeveloper</em></div></body></html>`;
};
(async () => {
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined });
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  for (const f of fs.readdirSync(dir).filter((x) => /\.mdx?$/.test(x))) {
    const t = fs.readFileSync(path.join(dir, f), 'utf8').split('---')[1];
    await p.setContent(page(get(t, 'title'), get(t, 'category'), get(t, 'client')));
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, f.replace(/\.mdx?$/, '.png')) });
  }
  await b.close(); console.log('og done');
})();
