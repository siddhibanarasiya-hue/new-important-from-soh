(() => {
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const blend = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  const bgOf = (el) => { const stack = []; let e = el; let img = false; while (e && e.nodeType === 1) { const cs = getComputedStyle(e); if (cs.backgroundImage && cs.backgroundImage !== 'none' && !cs.backgroundImage.includes('url(')) img = true; const c = parse(cs.backgroundColor); if (c && c.a > 0) { stack.push(c); if (c.a >= 0.99) break; } e = e.parentElement; } let base = { r: 13, g: 21, b: 36, a: 1 }; if (!stack.length || stack[stack.length-1].a < 0.99) { base = parse(getComputedStyle(document.body).backgroundColor) || base; } else { base = stack.pop(); } for (let i = stack.length - 1; i >= 0; i--) base = blend(stack[i], base); return { bg: base, img }; };
  const out = []; const seen = new Set();
  document.querySelectorAll('body *').forEach((el) => {
    if (!Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)) return;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.3) return;
    let fg = parse(cs.color); if (!fg) return;
    const { bg, img } = bgOf(el); if (fg.a < 1) fg = blend(fg, bg);
    const cr = ratio(fg, bg);
    if (cr < 3) { const txt = el.textContent.trim().slice(0, 40); const key = txt + cr.toFixed(1); if (seen.has(key)) return; seen.add(key);
      out.push({ cr: +cr.toFixed(2), txt, tag: el.tagName, tid: el.getAttribute('data-testid') || (el.closest('[data-testid]') || {}).getAttribute?.('data-testid'), cls: (el.className && el.className.baseVal === undefined ? el.className : '').slice(0, 110), fg: cs.color, bg: `rgb(${bg.r|0},${bg.g|0},${bg.b|0})`, gradient: img }); }
  });
  return out;
})()
