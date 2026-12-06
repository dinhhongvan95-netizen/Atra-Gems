/* Atra Gems Bracelet Studio
   Cấu trúc: tiện ích > biểu tượng > dữ liệu > vẽ chi tiết (ảnh mẫu) > bố cục vòng > trạng thái và lịch sử
   > vẽ giao diện > tương tác (kéo thả) > lưu, xuất PNG > khởi động.
   Dữ liệu sản phẩm nằm trong products.json. */
(function () {
  'use strict';

  /* ---------- Tiện ích ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fold = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase();
  const fmt = (n, d) => n.toLocaleString('vi-VN', { maximumFractionDigits: d == null ? 1 : d });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const TAU = Math.PI * 2;

  const hex2rgb = (h) => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const rgb2hex = (a) => '#' + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); };
  const light = (c, t) => mix(c, '#ffffff', t);
  const dark = (c, t) => mix(c, '#000000', t);

  function hash(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return h >>> 0; }
  function rng(seed) { let a = seed; return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  let idCounter = 0;
  const gid = () => 'ag' + (++idCounter);

  /* ---------- Biểu tượng (nét Lucide) ---------- */
  const ICONS = {
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>',
    redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13"/>',
    reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    zoomin: '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="11" x2="11" y1="8" y2="14"/><line x1="8" x2="14" y1="11" y2="11"/>',
    zoomout: '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="8" x2="14" y1="11" y2="11"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    save: '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    up: '<path d="m18 15-6-6-6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    gem: '<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/>',
    sparkles: '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>',
    bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    ruler: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>',
    fill: '<path d="M12 3v3"/><path d="M12 18v3"/><path d="m5.6 5.6 2.1 2.1"/><path d="m16.3 16.3 2.1 2.1"/><path d="M3 12h3"/><path d="M18 12h3"/><path d="m5.6 18.4 2.1-2.1"/><path d="m16.3 7.7 2.1-2.1"/>'
  };
  const icon = (n, s) => '<svg class="ic" width="' + (s || 18) + '" height="' + (s || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || '') + '</svg>';

  /* ---------- Dữ liệu sản phẩm ---------- */
  let DATA = null;
  const P = {};      // id sản phẩm -> sản phẩm
  const CATS = {};   // id nhóm -> nhóm

  const CFG = window.ATRA_CONFIG || {};
  async function sbGet(path) {
    const r = await fetch(CFG.supabaseUrl + '/rest/v1/' + path, { headers: CFG.supabaseAnonKey.startsWith('eyJ') ? { apikey: CFG.supabaseAnonKey, Authorization: 'Bearer ' + CFG.supabaseAnonKey } : { apikey: CFG.supabaseAnonKey } });
    if (!r.ok) throw new Error(path + ' ' + r.status);
    return r.json();
  }
  function fromRow(r) {
    const p = { id: r.id, category: r.category, name: r.name, sizeMm: +r.size_mm, image: r.image_url, shape: r.shape || 'round', color: r.color || '#cccccc', accent: r.accent || undefined, description: r.description, imageAspect: r.image_aspect ? +r.image_aspect : undefined };
    if (r.size_label) p.sizeLabel = r.size_label;
    if (r.width_mm) p.w = +r.width_mm;
    if (r.height_mm) p.h = +r.height_mm;
    if (r.hang_mm) p.hang = +r.hang_mm; else if (r.category === 'charm') p.hang = +r.size_mm;
    return p;
  }
  function normalize(p) {
    p.kind = p.hang ? 'hang' : 'inline';
    if (p.kind === 'hang') { p.w = p.w || 3.2; p.h = p.h || p.w; p.hang = +p.hang; }
    else { p.w = +(p.w || p.sizeMm || 6); p.h = +(p.h || p.sizeMm || p.w); }
    p.sizeLabel = p.sizeLabel || (p.sizeMm ? p.sizeMm + ' mm' : '');
    p.color = p.color || '#cccccc';
    p._src = null;
    const cat = CATS[p.category];
    p._search = fold([p.name, cat ? cat.name : '', cat ? cat.english : '', p.sizeLabel, (p.tags || []).join(' ')].join(' '));
  }

  async function loadData() {
    const res = await fetch('products.json');
    if (!res.ok) throw new Error('products.json ' + res.status);
    DATA = await res.json();
    DATA.categories.forEach((c) => { CATS[c.id] = c; });
    if (CFG.supabaseUrl && CFG.supabaseAnonKey) {
      try {
        const [pr, cr] = await Promise.all([sbGet('products?select=*&is_visible=eq.true&order=sort_order,created_at'), sbGet('cords?select=*&is_visible=eq.true&order=sort_order')]);
        DATA.products = pr.map(fromRow);
        if (cr.length) DATA.cords = cr.map((c) => ({ id: c.id, name: c.name, style: c.style, image: /^https?:/.test(c.image_url || '') ? c.image_url : (c.style === 'cable' ? 'cable-reference.png' : null) }));
      } catch (e) { console.warn('Không đọc được Supabase, dùng dữ liệu mẫu', e); }
    }
    DATA.products.forEach((p) => { normalize(p); P[p.id] = p; });
  }

  async function preloadImages() {
    await Promise.allSettled(DATA.products.filter((p) => p.image).map(async (p) => {
      const r = await fetch(p.image);
      if (!r.ok) throw new Error('img');
      const b = await r.blob();
      p._src = await new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b); });
    }));
  }

  /* ---------- Vẽ chi tiết (ảnh mẫu bằng SVG, thay bằng ảnh thật khi có) ---------- */
  const GOLD = '#C8B084';

  function radial(id, c, o) {
    o = o || {};
    const l = o.l == null ? 0.42 : o.l, d = o.d == null ? 0.32 : o.d;
    return '<radialGradient id="' + id + '" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="' + light(c, l) + '"/><stop offset=".55" stop-color="' + c + '"/><stop offset="1" stop-color="' + dark(c, d) + '"/></radialGradient>';
  }
  function metal(id, c, vertical) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (vertical ? 0 : 1) + '" y2="1"><stop offset="0" stop-color="' + light(c, 0.55) + '"/><stop offset=".4" stop-color="' + c + '"/><stop offset=".72" stop-color="' + dark(c, 0.22) + '"/><stop offset="1" stop-color="' + light(c, 0.3) + '"/></linearGradient>';
  }
  const shadowCircle = (r) => '<circle r="' + (r + 0.1) + '" fill="#000" opacity=".11" transform="translate(.4 .6)"/>';
  const shadowRect = (w, h, rx) => '<rect x="' + (-w / 2) + '" y="' + (-h / 2) + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="#000" opacity=".11" transform="translate(.4 .6)"/>';

  function stoneArt(p) {
    const r = p.w / 2, id = gid(), c = p.color, sh = p.shape;
    const lg = sh === 'pearl' ? { l: 0.62, d: 0.16 } : sh === 'ball' ? { l: 0.7, d: 0.35 } : {};
    let s = '<defs>' + radial(id, c, lg) + '</defs>' + shadowCircle(r) + '<circle r="' + r + '" fill="url(#' + id + ')"/>';
    if (sh === 'speckle') {
      const rn = rng(hash(p.id));
      for (let i = 0; i < 9; i++) {
        const a = rn() * TAU, d = Math.sqrt(rn()) * r * 0.8;
        s += '<circle cx="' + (Math.cos(a) * d).toFixed(2) + '" cy="' + (Math.sin(a) * d).toFixed(2) + '" r="' + (r * (0.05 + rn() * 0.06)).toFixed(2) + '" fill="' + (p.accent || GOLD) + '" opacity=".85"/>';
      }
    } else if (sh === 'marble') {
      const w = (r * 0.1).toFixed(2);
      s += '<path d="M' + (-r * 0.8) + ',' + (-r * 0.15) + ' q' + (r * 0.7) + ',' + (-r * 0.55) + ' ' + (r * 1.5) + ',' + (r * 0.3) + '" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="' + w + '" stroke-linecap="round"/>' +
        '<path d="M' + (-r * 0.5) + ',' + (r * 0.55) + ' q' + (r * 0.5) + ',' + (-r * 0.35) + ' ' + (r * 1.1) + ',' + (-r * 0.1) + '" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="' + w + '" stroke-linecap="round"/>' +
        '<path d="M' + (-r * 0.2) + ',' + (-r * 0.75) + ' q' + (r * 0.35) + ',' + (r * 0.3) + ' ' + (r * 0.2) + ',' + (r * 0.8) + '" fill="none" stroke="' + dark(c, 0.3) + '" stroke-opacity=".3" stroke-width="' + w + '" stroke-linecap="round"/>';
    } else if (sh === 'faceted') {
      const hex = [], out = [];
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * (TAU / 6); hex.push((Math.cos(a) * r * 0.5).toFixed(2) + ',' + (Math.sin(a) * r * 0.5).toFixed(2)); out.push([Math.cos(a + TAU / 12) * r * 0.97, Math.sin(a + TAU / 12) * r * 0.97]); }
      s += '<polygon points="' + hex.join(' ') + '" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="' + (r * 0.05).toFixed(2) + '"/>';
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + i * (TAU / 6);
        s += '<line x1="' + (Math.cos(a) * r * 0.5).toFixed(2) + '" y1="' + (Math.sin(a) * r * 0.5).toFixed(2) + '" x2="' + out[i][0].toFixed(2) + '" y2="' + out[i][1].toFixed(2) + '" stroke="#fff" stroke-opacity=".22" stroke-width="' + (r * 0.05).toFixed(2) + '"/>';
      }
    }
    s += '<ellipse cx="' + (-r * 0.3) + '" cy="' + (-r * 0.38) + '" rx="' + (r * 0.3) + '" ry="' + (r * 0.17) + '" fill="#fff" opacity="' + (sh === 'ball' ? 0.7 : 0.5) + '" transform="rotate(-35 ' + (-r * 0.3) + ' ' + (-r * 0.38) + ')"/>' +
      '<circle r="' + r + '" fill="none" stroke="' + dark(c, 0.45) + '" stroke-opacity=".35" stroke-width=".14"/>';
    return s;
  }

  function inlineArt(p) {
    const w = p.w, h = p.h, id = gid();
    const round = Math.abs(w - h) < 0.01;
    if (p._src) {
      if (round) {
        const r = w / 2;
        return '<defs><clipPath id="' + id + '"><circle r="' + r + '"/></clipPath></defs>' + shadowCircle(r) +
          '<image href="' + p._src + '" x="' + (-r) + '" y="' + (-r) + '" width="' + w + '" height="' + w + '" preserveAspectRatio="xMidYMid slice" clip-path="url(#' + id + ')"/>' +
          '<circle r="' + r + '" fill="none" stroke="#000" stroke-opacity=".22" stroke-width=".12"/>';
      }
      return shadowRect(w, h, Math.min(w, h) / 3) + '<image href="' + p._src + '" x="' + (-w / 2) + '" y="' + (-h / 2) + '" width="' + w + '" height="' + h + '" preserveAspectRatio="xMidYMid meet"/>';
    }
    const c = p.color;
    switch (p.shape) {
      case 'rondelle':
        return '<defs>' + metal(id, c, true) + '</defs>' + shadowRect(w, h, 0.5) +
          '<rect x="' + (-w / 2) + '" y="' + (-h / 2) + '" width="' + w + '" height="' + h + '" rx="' + Math.min(0.6, w / 2) + '" fill="url(#' + id + ')"/>' +
          '<line x1="' + (-w / 2) + '" x2="' + (w / 2) + '" y1="' + (-h * 0.2) + '" y2="' + (-h * 0.2) + '" stroke="' + dark(c, 0.4) + '" stroke-opacity=".4" stroke-width=".14"/>' +
          '<line x1="' + (-w / 2) + '" x2="' + (w / 2) + '" y1="' + (h * 0.2) + '" y2="' + (h * 0.2) + '" stroke="' + dark(c, 0.4) + '" stroke-opacity=".4" stroke-width=".14"/>';
      case 'clasp':
        return '<defs>' + metal(id, c, false) + '</defs>' + shadowRect(w * 0.74, h * 0.82, 1.8) +
          '<rect x="' + (-w / 2) + '" y="' + (-h * 0.42) + '" width="' + (w * 0.72) + '" height="' + (h * 0.84) + '" rx="' + (h * 0.42) + '" fill="url(#' + id + ')" stroke="' + dark(c, 0.3) + '" stroke-opacity=".5" stroke-width=".15"/>' +
          '<circle cx="' + (w / 2 - 1.15) + '" cy="0" r="1.1" fill="none" stroke="' + dark(c, 0.15) + '" stroke-width=".55"/>' +
          '<path d="M' + (-w * 0.3) + ',' + (-h * 0.42) + ' l1.8,-.9" fill="none" stroke="' + dark(c, 0.3) + '" stroke-width=".35" stroke-linecap="round"/>' +
          '<ellipse cx="' + (-w * 0.25) + '" cy="' + (-h * 0.18) + '" rx="1.1" ry=".35" fill="#fff" opacity=".5"/>';
      case 'tag':
        return '<defs>' + metal(id, c, false) + '</defs>' + shadowRect(w, h, 0.8) +
          '<rect x="' + (-w / 2) + '" y="' + (-h / 2) + '" width="' + w + '" height="' + h + '" rx=".8" fill="url(#' + id + ')" stroke="' + dark(c, 0.3) + '" stroke-opacity=".5" stroke-width=".15"/>' +
          '<text x="0" y=".05" text-anchor="middle" dominant-baseline="central" font-family="Georgia, \'Times New Roman\', serif" font-size="1.45" letter-spacing=".22" fill="#1D2A4A">ATRA</text>';
      case 'knot': {
        const r = w / 2;
        return '<defs>' + radial(id, c, { l: 0.5, d: 0.2 }) + '</defs>' + shadowCircle(r) + '<circle r="' + r + '" fill="url(#' + id + ')"/>' +
          '<path d="M' + (-r * 0.7) + ',' + (-r * 0.2) + ' q' + (r * 0.7) + ',' + (r * 0.6) + ' ' + (r * 1.4) + ',0" fill="none" stroke="' + dark(c, 0.3) + '" stroke-opacity=".5" stroke-width=".18" stroke-linecap="round"/>' +
          '<path d="M' + (-r * 0.6) + ',' + (r * 0.35) + ' q' + (r * 0.6) + ',' + (-r * 0.5) + ' ' + (r * 1.2) + ',0" fill="none" stroke="' + dark(c, 0.3) + '" stroke-opacity=".4" stroke-width=".18" stroke-linecap="round"/>' +
          '<ellipse cx="' + (-r * 0.3) + '" cy="' + (-r * 0.4) + '" rx="' + (r * 0.28) + '" ry="' + (r * 0.15) + '" fill="#fff" opacity=".5" transform="rotate(-35 ' + (-r * 0.3) + ' ' + (-r * 0.4) + ')"/>';
      }
      default:
        return stoneArt(p);
    }
  }

  /* Phần treo của charm, vẽ thẳng đứng, móc treo ở trên cùng, gốc toạ độ ở giữa. */
  function pendantArt(p) {
    const H = p.hang, c = p.color, ac = p.accent || '#F0D5D6';
    if (p._src) {
      const iw = H * (p.imageAspect || 1);
      return '<image href="' + p._src + '" x="' + (-iw / 2) + '" y="' + (-H / 2) + '" width="' + iw + '" height="' + H + '" preserveAspectRatio="xMidYMid meet"/>';
    }
    const id = gid(), id2 = gid(), s = H * 0.44, cy = H * 0.1;
    const stroke = dark(c, 0.3);
    const loop = '<circle cx="0" cy="' + (-H / 2 + 0.85) + '" r=".8" fill="none" stroke="' + dark(c, 0.15) + '" stroke-width=".4"/>';
    const defs = '<defs>' + metal(id, c, false) + radial(id2, ac, { l: 0.5, d: 0.2 }) + '</defs>';
    let b = '';
    switch (p.shape) {
      case 'star': {
        const pts = [];
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * 0.46 : s; pts.push((Math.cos(a) * rr).toFixed(2) + ',' + (Math.sin(a) * rr + cy).toFixed(2)); }
        b = '<polygon points="' + pts.join(' ') + '" fill="url(#' + id + ')" stroke="' + stroke + '" stroke-width=".25" stroke-linejoin="round"/><circle cx="0" cy="' + cy + '" r="' + (s * 0.2) + '" fill="url(#' + id2 + ')" stroke="' + stroke + '" stroke-width=".15"/>';
        break;
      }
      case 'moon': {
        const r = s, R2 = r * 1.184;
        b = '<g transform="translate(' + (r * 0.1) + ' ' + cy + ') rotate(-18)"><path d="M0,' + (-r) + ' A' + r + ',' + r + ' 0 0 0 0,' + r + ' A' + R2 + ',' + R2 + ' 0 0 1 0,' + (-r) + ' Z" fill="url(#' + id + ')" stroke="' + stroke + '" stroke-width=".25" stroke-linejoin="round"/></g>' +
          '<circle cx="' + (r * 0.45) + '" cy="' + (cy - r * 0.35) + '" r="' + (r * 0.12) + '" fill="url(#' + id2 + ')"/>';
        break;
      }
      case 'heart':
        b = '<g transform="translate(0 ' + (cy - s * 0.05) + ') scale(' + (s * 1.05) + ')"><path d="M0,.85 C-.15,.7 -1,.1 -1,-.45 C-1,-.9 -.65,-1 -.45,-1 C-.2,-1 -.05,-.85 0,-.7 C.05,-.85 .2,-1 .45,-1 C.65,-1 1,-.9 1,-.45 C1,.1 .15,.7 0,.85 Z" fill="url(#' + id + ')" stroke="' + stroke + '" stroke-width="' + (0.25 / (s * 1.05)).toFixed(3) + '" stroke-linejoin="round"/></g>' +
          '<ellipse cx="' + (-s * 0.38) + '" cy="' + (cy - s * 0.45) + '" rx="' + (s * 0.16) + '" ry="' + (s * 0.09) + '" fill="#fff" opacity=".6" transform="rotate(-35 ' + (-s * 0.38) + ' ' + (cy - s * 0.45) + ')"/>';
        break;
      case 'leaf':
        b = '<g transform="translate(0 ' + (cy + 0.2) + ') scale(' + (s * 0.62) + ' ' + (s * 1.08) + ') rotate(0)"><path d="M0,-1 C.95,-.4 .95,.5 0,1 C-.95,.5 -.95,-.4 0,-1 Z" fill="url(#' + id2 + ')" stroke="url(#' + id + ')" stroke-width="' + (0.5 / s).toFixed(3) + '"/><path d="M0,-.85 L0,.95" stroke="url(#' + id + ')" stroke-width="' + (0.22 / s).toFixed(3) + '" fill="none"/></g>';
        break;
      case 'lotus': {
        const pet = (ang, sc) => '<ellipse cx="0" cy="' + (-s * 0.5 * sc) + '" rx="' + (s * 0.32 * sc) + '" ry="' + (s * 0.62 * sc) + '" transform="translate(0 ' + (cy + s * 0.6) + ') rotate(' + ang + ')" fill="url(#' + id2 + ')" stroke="url(#' + id + ')" stroke-width=".3"/>';
        b = pet(-62, 0.82) + pet(62, 0.82) + pet(-30, 0.95) + pet(30, 0.95) + pet(0, 1.05);
        break;
      }
      case 'drop': {
        const k = s * 0.95;
        b = '<g transform="translate(0 ' + (cy - k * 0.12) + ') scale(' + k + ')"><path d="M0,-1 C.6,-.3 .82,.15 .82,.42 A.82,.82 0 0 1 -.82,.42 C-.82,.15 -.6,-.3 0,-1 Z" fill="url(#' + id2 + ')" stroke="' + stroke + '" stroke-width="' + (0.2 / k).toFixed(3) + '"/></g>' +
          '<ellipse cx="' + (-k * 0.28) + '" cy="' + (cy + k * 0.05) + '" rx="' + (k * 0.14) + '" ry="' + (k * 0.22) + '" fill="#fff" opacity=".6" transform="rotate(20 ' + (-k * 0.28) + ' ' + (cy + k * 0.05) + ')"/>' +
          '<rect x="-.7" y="' + (-H / 2 + 1.5) + '" width="1.4" height="1.1" rx=".35" fill="url(#' + id + ')"/>';
        break;
      }
      case 'tassel': {
        const top = -H / 2 + 2.1;
        let lines = '';
        for (let i = -4; i <= 4; i++) lines += '<line x1="' + (i * 0.2).toFixed(2) + '" y1="' + top + '" x2="' + (i * 0.6).toFixed(2) + '" y2="' + (H / 2) + '" stroke="' + dark(c, 0.18) + '" stroke-opacity=".7" stroke-width=".3" stroke-linecap="round"/>';
        b = '<path d="M-.9,' + top + ' L-2.6,' + (H / 2) + ' Q0,' + (H / 2 + 0.7) + ' 2.6,' + (H / 2) + ' L.9,' + top + ' Z" fill="' + c + '" opacity=".92"/>' + lines +
          '<rect x="-1" y="' + (-H / 2 + 0.2) + '" width="2" height="1.9" rx=".45" fill="url(#' + id + ')" stroke="' + stroke + '" stroke-width=".15"/>';
        return defs + b + loop;
      }
      default:
        b = '<circle cx="0" cy="' + cy + '" r="' + s * 0.8 + '" fill="url(#' + id + ')" stroke="' + stroke + '" stroke-width=".25"/>';
    }
    return defs + b + loop;
  }

  const SLOT_GAP = 2.2;
  function hangArt(p, fid) {
    const H = p.hang, cy = -(SLOT_GAP + H / 2);
    const slot = '<circle r="1.55" fill="none" stroke="' + dark(GOLD, 0.15) + '" stroke-width=".6"/><circle r="1.55" fill="none" stroke="' + light(GOLD, 0.5) + '" stroke-width=".16" transform="translate(-.15 -.15)"/>' +
      '<line x1="0" y1="-1.4" x2="0" y2="-2.5" stroke="' + dark(GOLD, 0.1) + '" stroke-width=".45"/>';
    return slot + '<g' + (fid ? ' filter="url(#' + fid + ')"' : '') + '><g transform="translate(0 ' + cy + ') rotate(180)">' + pendantArt(p) + '</g></g>';
  }

  const pieceArt = (p, fid) => (p.kind === 'hang' ? hangArt(p, fid) : inlineArt(p));
  const outward = (p) => (p.kind === 'hang' ? SLOT_GAP + p.hang + 0.5 : p.h / 2);
  const bodyW = (p) => (p.kind === 'hang' ? Math.max(p.w + 1, p.hang * 0.98) : p.w);

  function selBox(p) {
    if (p.kind === 'hang') {
      const bw = bodyW(p) + 1.6, top = -outward(p) - 0.8, bot = 2.4;
      return '<rect class="selbox" x="' + (-bw / 2) + '" y="' + top + '" width="' + bw + '" height="' + (bot - top) + '" rx="1.4"/>';
    }
    const bw = p.w + 1.8, bh = p.h + 1.8;
    return '<rect class="selbox" x="' + (-bw / 2) + '" y="' + (-bh / 2) + '" width="' + bw + '" height="' + bh + '" rx="' + Math.min(bw, bh) / 2 + '"/>';
  }
  function hitBox(p) {
    if (p.kind === 'hang') {
      const bw = Math.max(bodyW(p), 4), top = -outward(p), bot = 2;
      return '<rect x="' + (-bw / 2) + '" y="' + top + '" width="' + bw + '" height="' + (bot - top) + '" fill="transparent"/>';
    }
    const bw = Math.max(p.w, 3.2), bh = Math.max(p.h, 3.2);
    return '<rect x="' + (-bw / 2) + '" y="' + (-bh / 2) + '" width="' + bw + '" height="' + bh + '" fill="transparent"/>';
  }

  function thumb(p, px) {
    let inner, L;
    if (p.kind === 'hang') { L = (p.hang + 1.6) * 1.12; inner = pendantArt(p); }
    else { L = Math.max(p.w, p.h) * 1.35 + 2; inner = inlineArt(p); }
    return '<svg viewBox="' + (-L / 2) + ' ' + (-L / 2) + ' ' + L + ' ' + L + '" width="' + px + '" height="' + px + '" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }

  /* ---------- Dây vòng tay (thêm kiểu mới: thêm hàm vào CORD + một dòng trong bảng cords) ---------- */
  const cordDef = (id) => ((DATA && DATA.cords) || []).find((c) => c.id === id) || { style: 'basic' };
  const closureMm = () => (cordDef(state.cord).style === 'cable' ? 16 : 0);
  const CORD = {
    basic: (l, o) => '<circle r="' + l.R + '" fill="none" stroke="' + o.cord + '" stroke-width=".5"' + (l.items.length ? '' : ' stroke-dasharray="1.2 1.4"') + '/>',
    /* Dây cable đỏ bện, hai khoá trượt vàng, đầu bịt vàng (theo ảnh tham chiếu assets/cords/cable-reference.png) */
    cable: (l) => {
      const R = l.R, n = Math.max(60, Math.round(TAU * R / 0.85)), id = gid();
      let a = '', b = '';
      for (let k = 0; k < n; k++) {
        const t = (k / n) * TAU, c = Math.cos(t), s = Math.sin(t);
        const f = (u, v) => (R * s + u * s + v * c).toFixed(2) + ' ' + (-R * c - u * c + v * s).toFixed(2);
        a += 'M' + f(-0.7, -0.35) + 'L' + f(0, 0.35) + 'L' + f(0.7, -0.35);
        b += 'M' + f(-0.7, 0.07) + 'L' + f(0, 0.77) + 'L' + f(0.7, 0.07);
      }
      const arc = (mm) => ((mm / R) * 180) / Math.PI;
      let g = '<defs>' + metal(id, '#D9A520', true) + '</defs>';
      [-1, 1].forEach((d) => {
        g += '<g transform="rotate(' + (d * arc(3.4)).toFixed(3) + ') translate(0 ' + -R + ')"><rect x="-2.1" y="-1.9" width="4.2" height="3.8" rx="1.5" fill="url(#' + id + ')" stroke="#8A6410" stroke-width=".15"/><ellipse rx="1.1" ry=".8" fill="#3B2A06" opacity=".75"/></g>' +
          '<g transform="rotate(' + (d * arc(6.9)).toFixed(3) + ') translate(0 ' + -R + ')"><rect x="-1.2" y="-.85" width="2.4" height="1.7" rx=".6" fill="url(#' + id + ')" stroke="#8A6410" stroke-width=".12"/><circle cx="' + d * 1.2 + '" r=".35" fill="#2A1A02"/></g>';
      });
      return '<circle r="' + R + '" fill="none" stroke="#6E0711" stroke-width="1.75"/><circle r="' + R + '" fill="none" stroke="#B5121B" stroke-width="1.45"/>' +
        '<path d="' + b + '" fill="none" stroke="#7E0A14" stroke-width=".2" stroke-opacity=".55" stroke-linecap="round"/><path d="' + a + '" fill="none" stroke="#E0525A" stroke-width=".2" stroke-opacity=".7" stroke-linecap="round"/>' + g;
    }
  };
  const cordArt = (l, o) => (CORD[cordDef(state.cord).style] || CORD.basic)(l, o);

  /* ---------- Bố cục vòng tay ---------- */
  function layout(beads, sizeCm) {
    const cl = closureMm(), C = sizeCm * 10;
    let total = 0;
    beads.forEach((b) => { total += P[b.pid].w; });
    let Ceff = Math.max(C, total + cl), split = -1;
    /* Dây cable: hạt bắt đầu ở 6 giờ, khoá vàng nằm ở 12 giờ (đối diện), dãy hạt chạy theo chiều kim đồng hồ qua khoá. */
    if (cl) {
      for (let guard = 0; guard < 400; guard++) {
        const h = (Ceff - cl) / 2;
        let acc = 0; split = 0;
        while (split < beads.length && acc + P[beads[split].pid].w <= h + 1e-9) { acc += P[beads[split].pid].w; split++; }
        if (total - acc <= h + 1e-9) break;
        Ceff += 0.5;
      }
    }
    const R = Ceff / TAU;
    const rot = cl ? Math.PI : 0;
    let s = 0;
    const items = beads.map((b, i) => {
      const p = P[b.pid];
      if (cl && i === split) s = (Ceff - cl) / 2 + cl;
      const th0 = ((s + p.w / 2) / Ceff) * TAU, th = th0 + rot;
      s += p.w;
      return { b: b, p: p, th: th, th0: th0, x: R * Math.sin(th), y: -R * Math.cos(th), deg: (th * 180) / Math.PI };
    });
    return { items: items, C: C - cl, rot: rot, total: total, Ceff: Ceff, R: R, gap: Ceff - total };
  }

  const BASE_HALF = 52, PLATE_R = 49;
  function viewHalf(l) {
    let out = 0;
    l.items.forEach((it) => { out = Math.max(out, outward(it.p)); });
    return Math.max(BASE_HALF, l.R + out + 6);
  }

  let fidCounter = 0;
  const shadowFilter = (fid) => '<filter id="' + fid + '" x="-60%" y="-60%" width="220%" height="220%"><feDropShadow dx=".4" dy=".7" stdDeviation=".55" flood-color="#000" flood-opacity=".28"/></filter>';

  /* Markup của toàn bộ vòng: dây, các mắt xích, vùng chọn. */
  function sceneMarkup(l, o) {
    const fid = 'fs' + (++fidCounter);
    let s = '<defs>' + shadowFilter(fid) + '</defs>';
    s += cordArt(l, o);
    const order = l.items.slice();
    if (o.selected != null) {
      const k = order.findIndex((it) => it.b.uid === o.selected);
      if (k >= 0) order.push(order.splice(k, 1)[0]);
    }
    order.forEach((it) => {
      const sel = o.selected === it.b.uid, ghost = o.ghost === it.b.uid, pop = o.pop === it.b.uid;
      s += '<g class="piece' + (sel ? ' sel' : '') + (ghost ? ' ghost' : '') + (pop ? ' pop' : '') + '" data-uid="' + it.b.uid + '" transform="translate(' + it.x.toFixed(3) + ' ' + it.y.toFixed(3) + ') rotate(' + it.deg.toFixed(3) + ')">' +
        (sel && !o.exporting ? selBox(it.p) : '') + '<g class="inner">' + pieceArt(it.p, fid) + '</g>' + (o.exporting ? '' : hitBox(it.p)) + '</g>';
    });
    return s;
  }

  /* ---------- Trạng thái và lịch sử ---------- */
  const LS_CURRENT = 'atra-gems:current:v1', LS_SAVED = 'atra-gems:saved:v1';
  const state = { cord: 'basic', beads: [], sizeCm: 16, nextUid: 1, selected: null, pop: null, drag: null };
  const view = { zoom: 1, pan: { x: 0, y: 0 } };
  const hist = { stack: [], i: -1 };
  const ZMIN = 0.6, ZMAX = 2.6;
  let lsOK = true;

  function lsGet(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { lsOK = false; return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { lsOK = false; return false; } }

  const snap = () => JSON.stringify({ beads: state.beads, sizeCm: state.sizeCm, cord: state.cord });
  function persist() { lsSet(LS_CURRENT, { cord: state.cord, beads: state.beads, sizeCm: state.sizeCm, nextUid: state.nextUid }); }

  function commit() {
    hist.stack = hist.stack.slice(0, hist.i + 1);
    hist.stack.push(snap());
    if (hist.stack.length > 120) hist.stack.shift();
    hist.i = hist.stack.length - 1;
    persist();
    renderAll();
  }
  function restoreAt(i) {
    const s = JSON.parse(hist.stack[i]);
    state.beads = s.beads; state.sizeCm = s.sizeCm; state.cord = s.cord || 'basic'; hist.i = i;
    if (state.selected != null && !state.beads.some((b) => b.uid === state.selected)) state.selected = null;
    persist();
    renderAll();
  }
  const undo = () => { if (hist.i > 0) restoreAt(hist.i - 1); };
  const redo = () => { if (hist.i < hist.stack.length - 1) restoreAt(hist.i + 1); };

  const selBead = () => state.beads.find((b) => b.uid === state.selected) || null;
  const newBead = (pid) => ({ uid: state.nextUid++, pid: pid });

  function validBeads(arr) { return (arr || []).filter((b) => b && P[b.pid]).map((b) => ({ uid: +b.uid, pid: b.pid })); }

  /* ---------- Thao tác thiết kế ---------- */
  function addProduct(pid) {
    const before = layout(state.beads, state.sizeCm);
    const b = newBead(pid);
    state.beads.push(b);
    state.pop = b.uid;
    commit();
    const after = layout(state.beads, state.sizeCm);
    if (before.total <= before.C + 0.01 && after.total > after.C + 0.01) {
      toast('Chiều dài hạt đã vượt cỡ ' + state.sizeCm + ' cm. Hãy chọn cỡ lớn hơn hoặc bớt hạt.');
    }
  }
  function removeSelected() {
    const b = selBead(); if (!b) return;
    const name = P[b.pid].name;
    state.beads = state.beads.filter((x) => x.uid !== b.uid);
    state.selected = null;
    commit();
    toast('Đã xoá ' + name + '.', 'Hoàn tác', undo);
  }
  function duplicateSelected() {
    const b = selBead(); if (!b) return;
    const i = state.beads.findIndex((x) => x.uid === b.uid);
    const c = newBead(b.pid);
    state.beads.splice(i + 1, 0, c);
    state.selected = c.uid; state.pop = c.uid;
    commit();
  }
  function moveSelected(dir) {
    const b = selBead(); if (!b) return;
    const i = state.beads.findIndex((x) => x.uid === b.uid), j = i + dir;
    if (j < 0 || j >= state.beads.length) return;
    const t = state.beads[i]; state.beads[i] = state.beads[j]; state.beads[j] = t;
    commit();
  }
  function swapSelected(pid) {
    const b = selBead(); if (!b || !P[pid] || b.pid === pid) return;
    b.pid = pid; state.pop = b.uid;
    commit();
  }
  function setSize(cm) {
    if (cm === state.sizeCm) return;
    state.sizeCm = cm;
    commit();
    const l = layout(state.beads, cm);
    if (l.total > l.C + 0.01) toast('Hạt đang dài hơn cỡ ' + cm + ' cm ' + fmt(l.total - l.C) + ' mm. Vòng sẽ rộng hơn cỡ đã chọn.');
  }
  function resetDesign() {
    if (!state.beads.length) return;
    state.beads = []; state.selected = null;
    commit();
    toast('Đã xoá toàn bộ thiết kế.', 'Hoàn tác', undo);
  }
  function autoFill() {
    const l = layout(state.beads, state.sizeCm);
    const cycle = state.beads.filter((b) => P[b.pid].kind !== 'hang').map((b) => b.pid);
    if (!cycle.length) { toast('Hãy thêm vài hạt trước, rồi nhấn Lấp đầy.'); return; }
    let total = l.total, i = 0;
    const add = [];
    while (i < 400) {
      const pid = cycle[i % cycle.length];
      if (total + P[pid].w > l.C + 0.01) break;
      add.push(pid); total += P[pid].w; i++;
    }
    if (!add.length) { toast('Vòng đã đủ chiều dài cho cỡ ' + state.sizeCm + ' cm.'); return; }
    add.forEach((pid) => state.beads.push(newBead(pid)));
    commit();
    toast('Đã thêm ' + add.length + ' hạt theo thứ tự đang có.', 'Hoàn tác', undo);
  }

  function buildPreset(pr, sizeCm) {
    const C = sizeCm * 10 - closureMm();
    const focal = pr.focal && P[pr.focal.id] ? pr.focal : null;
    const pat = pr.pattern.filter((id) => P[id]);
    if (!pat.length) return [];
    const target = C - (focal ? P[focal.id].w : 0);
    const seq = [];
    let total = 0, i = 0;
    while (i < 400) {
      const pid = pat[i % pat.length];
      if (total + P[pid].w > target + 0.01) break;
      seq.push(pid); total += P[pid].w; i++;
    }
    if (focal) seq.splice(Math.round(seq.length * (focal.at == null ? 0.5 : focal.at)), 0, focal.id);
    return seq;
  }
  function applyPreset(pr) {
    state.beads = buildPreset(pr, state.sizeCm).map(newBead);
    state.selected = null;
    commit();
    toast('Đã áp dụng mẫu ' + pr.name + '. Bạn có thể chỉnh tiếp.', 'Hoàn tác', undo);
  }

  /* ---------- Thông báo ---------- */
  let toastTimer = null;
  function toast(msg, actionLabel, action) {
    const el = $('#toast');
    el.innerHTML = '<span>' + esc(msg) + '</span>' + (actionLabel ? '<button type="button" class="toast-act">' + esc(actionLabel) + '</button>' : '');
    el.classList.add('show');
    const btn = $('.toast-act', el);
    if (btn) btn.onclick = () => { el.classList.remove('show'); action(); };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 5200);
  }

  /* ---------- Vẽ giao diện ---------- */
  const svg = $('#svg'), scene = $('#scene');
  const ui = { tab: 'lib', cat: 'all', q: '', confirmDel: null };

  function previewLayout() {
    if (state.drag && state.drag.moved) {
      const d = state.drag;
      const dragged = state.beads.find((b) => b.uid === d.uid);
      const rest = state.beads.filter((b) => b.uid !== d.uid);
      rest.splice(d.k, 0, dragged);
      return layout(rest, state.sizeCm);
    }
    return layout(state.beads, state.sizeCm);
  }

  function renderScene() {
    const l = previewLayout();
    const half = viewHalf(l);
    const vb = (half * 2) / view.zoom;
    svg.setAttribute('viewBox', (-vb / 2 + view.pan.x).toFixed(3) + ' ' + (-vb / 2 + view.pan.y).toFixed(3) + ' ' + vb.toFixed(3) + ' ' + vb.toFixed(3));
    let s = '<circle r="' + Math.max(PLATE_R, half - 3) + '" fill="var(--plate)" stroke="var(--line)" stroke-width=".25"/>';
    const d = state.drag && state.drag.moved ? state.drag : null;
    s += sceneMarkup(l, { cord: 'var(--cord)', selected: state.selected, ghost: d ? d.uid : null, pop: state.pop });
    if (state.beads.length) {
      s += '<text class="ctr" x="0" y="-.2" text-anchor="middle">' + state.sizeCm + ' cm</text><text class="ctr2" x="0" y="4.3" text-anchor="middle">' + state.beads.length + ' mắt xích</text>';
    } else {
      s += '<text class="ctr" x="0" y="-.2" text-anchor="middle">Bắt đầu thiết kế</text><text class="ctr2" x="0" y="4.3" text-anchor="middle">Chọn hạt ở thư viện</text>';
    }
    if (d) {
      const p = P[(state.beads.find((b) => b.uid === d.uid) || {}).pid];
      if (p) s += '<g class="piece float" transform="translate(' + d.x.toFixed(2) + ' ' + d.y.toFixed(2) + ') scale(1.14)"><g class="inner">' + pieceArt(p, null) + '</g></g>';
    }
    scene.innerHTML = s;
    if (state.pop != null) { const u = state.pop; setTimeout(() => { if (state.pop === u) state.pop = null; }, 600); }
    $('#zoomVal').textContent = Math.round(view.zoom * 100) + '%';
  }

  function renderMeter() {
    const l = layout(state.beads, state.sizeCm);
    const over = l.total > l.C + 0.01;
    $('#meterFill').style.width = Math.min(100, (l.total / l.C) * 100) + '%';
    $('#meter').classList.toggle('over', over);
    $('#meterText').textContent = fmt(l.total) + ' / ' + l.C + ' mm · ' + state.beads.length + ' mắt xích · ' + (over ? 'vượt ' + fmt(l.total - l.C) + ' mm' : 'còn trống ' + fmt(l.C - l.total) + ' mm');
    $$('#cords [data-cord]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cord === state.cord)));
    $$('#sizes [data-size]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.size === state.sizeCm)));
    $('#btnFill').disabled = !state.beads.length;
  }

  function renderToolbar() {
    $('#btnUndo').disabled = hist.i <= 0;
    $('#btnRedo').disabled = hist.i >= hist.stack.length - 1;
    $('#btnZoomOut').disabled = view.zoom <= ZMIN + 0.001;
    $('#btnZoomIn').disabled = view.zoom >= ZMAX - 0.001;
    $('#btnReset').disabled = !state.beads.length;
  }

  function renderInspector() {
    const b = selBead(), p = b && P[b.pid];
    const insp = $('#insp');
    insp.classList.toggle('has-sel', !!b);
    const box = $('#inspSel');
    if (!b) {
      box.innerHTML = '<div class="empty"><span class="empty-ic">' + icon('gem', 22) + '</span><p>Chọn một hạt hoặc charm trên vòng để xem chi tiết và chỉnh sửa.</p></div>';
    } else {
      const idx = state.beads.findIndex((x) => x.uid === b.uid);
      const alts = DATA.products.filter((q) => q.category === p.category);
      box.innerHTML =
        '<div class="sel-card"><div class="sel-thumb">' + thumb(p, 64) + '</div><div class="sel-info"><h3>' + esc(p.name) + '</h3><p>' + esc(CATS[p.category].name) + (p.sizeLabel ? ' · ' + esc(p.sizeLabel) : '') + '</p><p class="muted">Vị trí ' + (idx + 1) + ' / ' + state.beads.length + '</p></div>' +
        '<button type="button" class="iconbtn" data-act="deselect" aria-label="Bỏ chọn">' + icon('x') + '</button></div>' +
        '<div class="sel-actions">' +
        '<button type="button" class="btn sm" data-act="prev"' + (idx === 0 ? ' disabled' : '') + '>' + icon('left', 16) + 'Dịch trước</button>' +
        '<button type="button" class="btn sm" data-act="next"' + (idx === state.beads.length - 1 ? ' disabled' : '') + '>Dịch sau' + icon('right', 16) + '</button>' +
        '<button type="button" class="btn sm" data-act="dup">' + icon('copy', 16) + 'Nhân đôi</button>' +
        '<button type="button" class="btn sm danger" data-act="del">' + icon('trash', 16) + 'Xoá</button></div>' +
        '<label class="field"><span>Đổi sang</span><select id="swapSel">' + alts.map((q) => '<option value="' + esc(q.id) + '"' + (q.id === p.id ? ' selected' : '') + '>' + esc(q.name) + (q.sizeLabel ? ' · ' + esc(q.sizeLabel) : '') + '</option>').join('') + '</select></label>';
    }
    $('#listCount').textContent = state.beads.length;
    const list = $('#inspList');
    if (!state.beads.length) list.innerHTML = '<p class="muted pad">Chưa có hạt nào trên vòng.</p>';
    else list.innerHTML = state.beads.map((x, i) => { const q = P[x.pid]; return '<button type="button" class="row' + (x.uid === state.selected ? ' on' : '') + '" data-uid="' + x.uid + '"><span class="row-i">' + (i + 1) + '</span><span class="row-t">' + thumb(q, 26) + '</span><span class="row-n">' + esc(q.name) + '</span><span class="row-s">' + esc(q.sizeLabel) + '</span></button>'; }).join('');
    const on = $('.row.on', list);
    if (on) on.scrollIntoView({ block: 'nearest' });
  }

  function renderLibrary() {
    const q = fold(ui.q.trim());
    const items = DATA.products.filter((p) => (ui.cat === 'all' || p.category === ui.cat) && (!q || p._search.includes(q)));
    $('#grid').innerHTML = items.length ? items.map((p) =>
      '<div class="card" data-pid="' + esc(p.id) + '"><div class="card-img">' + thumb(p, 72) + (p._src ? '' : '<span class="tag-ph">Ảnh mẫu</span>') + '</div>' +
      '<div class="card-txt"><h4>' + esc(p.name) + '</h4><p>' + esc(p.sizeLabel || CATS[p.category].name) + '</p></div>' +
      '<button type="button" class="add" aria-label="Thêm ' + esc(p.name) + ' ' + esc(p.sizeLabel) + ' vào vòng">' + icon('plus', 15) + 'Thêm</button></div>').join('')
      : '<p class="muted pad full">Không tìm thấy sản phẩm phù hợp.</p>';
    $$('#chips [data-cat]').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.cat === ui.cat)));
    $('#phNote').hidden = !DATA.products.some((p) => !p._src);
  }

  function miniRing(beads, sizeCm, px) {
    const l = layout(beads, sizeCm), half = viewHalf(l);
    return '<svg viewBox="' + -half + ' ' + -half + ' ' + half * 2 + ' ' + half * 2 + '" width="' + px + '" height="' + px + '" aria-hidden="true" focusable="false"><circle r="' + (half - 3) + '" fill="var(--plate)" stroke="var(--line)" stroke-width=".4"/>' + sceneMarkup(l, { cord: 'var(--cord)', selected: null, exporting: true }) + '</svg>';
  }

  function renderPresets() {
    $('#presetList').innerHTML = DATA.presets.map((pr) => {
      const beads = buildPreset(pr, state.sizeCm).map((pid, i) => ({ uid: i + 1, pid: pid }));
      return '<div class="pcard"><div class="pcard-img">' + miniRing(beads, state.sizeCm, 84) + '</div><div class="pcard-txt"><h4>' + esc(pr.name) + '</h4><p>' + esc(pr.description) + '</p>' +
        '<button type="button" class="btn sm" data-preset="' + esc(pr.id) + '">' + icon('sparkles', 16) + 'Dùng mẫu này</button></div></div>';
    }).join('');
  }

  function renderSaved() {
    const saved = lsGet(LS_SAVED) || [];
    const box = $('#savedList');
    if (!saved.length) {
      box.innerHTML = '<div class="empty"><span class="empty-ic">' + icon('bookmark', 22) + '</span><p>Chưa có thiết kế nào được lưu. Nhấn Lưu thiết kế ở góc trên để giữ lại vòng tay hiện tại.' + (lsOK ? '' : ' Trình duyệt đang chặn lưu cục bộ.') + '</p></div>';
      return;
    }
    box.innerHTML = saved.map((d) => {
      const beads = validBeads(d.beads).map((b, i) => ({ uid: i + 1, pid: b.pid }));
      const conf = ui.confirmDel === d.id;
      return '<div class="pcard" data-sid="' + esc(d.id) + '"><div class="pcard-img">' + miniRing(beads, d.sizeCm, 84) + '</div><div class="pcard-txt">' +
        '<input class="name-in" type="text" id="n-' + esc(d.id) + '" value="' + esc(d.name) + '" maxlength="40" aria-label="Tên thiết kế">' +
        '<p>' + d.sizeCm + ' cm · ' + beads.length + ' mắt xích · ' + esc(new Date(d.savedAt).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })) + '</p>' +
        '<div class="btn-row"><button type="button" class="btn sm" data-load="' + esc(d.id) + '">Mở</button>' +
        '<button type="button" class="btn sm danger" data-del="' + esc(d.id) + '">' + (conf ? 'Xác nhận xoá' : 'Xoá') + '</button></div></div></div>';
    }).join('');
  }

  function renderTabs() {
    $$('#tabs [data-tab]').forEach((t) => { const on = t.dataset.tab === ui.tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    $('#panelLib').hidden = ui.tab !== 'lib';
    $('#panelPresets').hidden = ui.tab !== 'presets';
    $('#panelSaved').hidden = ui.tab !== 'saved';
  }

  function renderAll() {
    renderScene(); renderMeter(); renderToolbar(); renderInspector();
    if (ui.tab === 'presets') renderPresets();
  }

  /* ---------- Kéo thả, chọn, xoay vùng nhìn ---------- */
  let drag = null;
  function svgPoint(e) {
    const m = svg.getScreenCTM();
    if (!m) return { x: 0, y: 0 };
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  }
  function targetIndex(uid, pt) {
    const base = layout(state.beads, state.sizeCm);
    const th = (Math.atan2(pt.x, -pt.y) - base.rot + TAU * 2) % TAU;
    let k = 0;
    base.items.forEach((it) => { if (it.b.uid !== uid && it.th0 < th) k++; });
    return k;
  }

  svg.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    const g = e.target.closest ? e.target.closest('.piece') : null;
    try { svg.setPointerCapture(e.pointerId); } catch (err) { /* bỏ qua */ }
    drag = { id: e.pointerId, uid: g ? +g.dataset.uid : null, sx: e.clientX, sy: e.clientY, moved: false, pan0: { x: view.pan.x, y: view.pan.y } };
  });
  svg.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dist = Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy);
    if (drag.uid != null) {
      if (!drag.moved && dist < 6) return;
      drag.moved = true;
      const pt = svgPoint(e);
      state.drag = { uid: drag.uid, moved: true, x: pt.x, y: pt.y, k: targetIndex(drag.uid, pt) };
      svg.classList.add('dragging');
      renderScene();
    } else if (view.zoom > 1.001) {
      if (!drag.moved && dist < 3) return;
      drag.moved = true;
      const m = svg.getScreenCTM();
      const k = m ? m.a : 1;
      const half = viewHalf(layout(state.beads, state.sizeCm));
      const lim = half * (1 - 1 / view.zoom) + 8;
      view.pan.x = clamp(drag.pan0.x - (e.clientX - drag.sx) / k, -lim, lim);
      view.pan.y = clamp(drag.pan0.y - (e.clientY - drag.sy) / k, -lim, lim);
      renderScene();
    }
  });
  function endPointer(e, cancelled) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    try { svg.releasePointerCapture(e.pointerId); } catch (err) { /* bỏ qua */ }
    svg.classList.remove('dragging');
    if (d.uid != null) {
      if (d.moved && state.drag && !cancelled) {
        const from = state.beads.findIndex((b) => b.uid === d.uid);
        const dragged = state.beads[from];
        const rest = state.beads.filter((b) => b.uid !== d.uid);
        rest.splice(state.drag.k, 0, dragged);
        const changed = rest.some((b, i) => b !== state.beads[i]);
        state.drag = null;
        if (changed) { state.beads = rest; state.selected = d.uid; commit(); } else renderAll();
      } else if (!d.moved && !cancelled) {
        state.selected = state.selected === d.uid ? null : d.uid;
        renderAll();
      } else { state.drag = null; renderAll(); }
    } else if (!d.moved && !cancelled && state.selected != null) {
      state.selected = null; renderAll();
    }
  }
  svg.addEventListener('pointerup', (e) => endPointer(e, false));
  svg.addEventListener('pointercancel', (e) => endPointer(e, true));

  function setZoom(z) {
    view.zoom = clamp(z, ZMIN, ZMAX);
    if (view.zoom <= 1.001) { view.pan.x = 0; view.pan.y = 0; }
    renderScene(); renderToolbar();
  }
  $('#canvasWrap').addEventListener('wheel', (e) => { e.preventDefault(); setZoom(view.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1)); }, { passive: false });

  /* ---------- Lưu và xuất ảnh ---------- */
  function saveDesign() {
    if (!state.beads.length) { toast('Hãy thêm hạt vào vòng trước khi lưu.'); return; }
    const saved = lsGet(LS_SAVED) || [];
    const d = { id: 'd' + Date.now().toString(36), name: 'Thiết kế ' + (saved.length + 1), savedAt: Date.now(), cord: state.cord, sizeCm: state.sizeCm, beads: state.beads.map((b) => ({ uid: b.uid, pid: b.pid })) };
    saved.unshift(d);
    if (!lsSet(LS_SAVED, saved)) { toast('Trình duyệt không cho lưu cục bộ, thiết kế chưa được lưu.'); return; }
    renderSaved();
    toast('Đã lưu ' + d.name + ' trong mục Đã lưu.', 'Xem', () => { ui.tab = 'saved'; renderTabs(); openDrawer(true); });
  }

  let downloadsCap = null;
  function resolveDownloads() {
    try { if (window.claude && window.claude.use) window.claude.use('downloads').then((c) => { downloadsCap = c; }).catch(() => {}); } catch (e) { /* bỏ qua */ }
  }

  async function exportPNG() {
    if (!state.beads.length) { toast('Hãy thêm hạt vào vòng trước khi tải ảnh.'); return; }
    const btn = $('#btnPng'); btn.disabled = true;
    try {
      const l = layout(state.beads, state.sizeCm);
      let out = 0; l.items.forEach((it) => { out = Math.max(out, outward(it.p)); });
      const half = Math.max(30, l.R + out + 8), S = half * 2 * 1.16, W = 2000;
      const body = sceneMarkup(l, { cord: '#9C8E7C', selected: null, exporting: true });
      const markup = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + W + '" viewBox="' + -S / 2 + ' ' + -S / 2 + ' ' + S + ' ' + S + '">' +
        '<rect x="' + -S / 2 + '" y="' + -S / 2 + '" width="' + S + '" height="' + S + '" fill="#FBF8F3"/>' + body +
        '<text x="0" y="' + (S / 2 - S * 0.04) + '" text-anchor="middle" font-family="Georgia, \'Times New Roman\', serif" font-size="' + S * 0.026 + '" letter-spacing="' + S * 0.01 + '" fill="#1D2A4A">ATRA GEMS · ' + state.sizeCm + ' CM</text></svg>';
      const img = new Image();
      await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error('svg')); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup); });
      const cv = document.createElement('canvas'); cv.width = W; cv.height = W;
      cv.getContext('2d').drawImage(img, 0, 0, W, W);
      const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
      if (!blob) throw new Error('blob');
      const name = 'atra-gems-vong-tay-' + state.sizeCm + 'cm.png';
      if (downloadsCap) {
        try { await downloadsCap.save({ filename: name, data: blob }); toast('Đã gửi ảnh PNG để tải về.'); }
        catch (err) {
          if (err && err.code === 'declined') toast('Bạn đã huỷ việc tải ảnh.');
          else if (err && err.code === 'host_unavailable') toast('Ứng dụng này không lưu được tệp. Hãy mở trang bằng trình duyệt để tải ảnh.');
          else toast('Chưa tải được ảnh. Hãy thử lại sau ít giây.');
        }
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        toast('Đã tạo ảnh PNG.');
      }
    } catch (err) {
      toast('Không tạo được ảnh PNG. Hãy thử lại.');
    } finally { btn.disabled = false; }
  }

  /* ---------- Ngăn kéo (di động) ---------- */
  function openDrawer(open) {
    const lib = $('#lib');
    lib.classList.toggle('collapsed', !open);
    $('#drawerToggle').setAttribute('aria-expanded', String(open));
    $('#drawerToggle').innerHTML = icon(open ? 'down' : 'up', 18);
    $('#drawerToggle').setAttribute('aria-label', open ? 'Thu gọn thư viện' : 'Mở thư viện');
  }

  /* ---------- Gắn sự kiện ---------- */
  function bind() {
    $$('[data-icon]').forEach((el) => { el.innerHTML = icon(el.dataset.icon, +el.dataset.size || 18); });

    $('#sizes').innerHTML = DATA.sizesCm.map((cm) => '<button type="button" data-size="' + cm + '" aria-pressed="false">' + cm + ' cm</button>').join('');
    $('#sizes').addEventListener('click', (e) => { const b = e.target.closest('[data-size]'); if (b) setSize(+b.dataset.size); });

    $('#cords').innerHTML = '<span class="lbl">Dây</span><span style="display:inline-flex;gap:4px">' + DATA.cords.map((c) => '<button type="button" data-cord="' + esc(c.id) + '" aria-pressed="false">' + (c.image ? '<img src="' + esc(c.image) + '" alt="" onerror="this.remove()">' : '') + esc(c.name) + '</button>').join('') + '</span>';
    $('#cords').addEventListener('click', (e) => { const b = e.target.closest('[data-cord]'); if (b && b.dataset.cord !== state.cord) { state.cord = b.dataset.cord; commit(); } });
    $('#chips').innerHTML = '<button type="button" data-cat="all" aria-pressed="true">Tất cả</button>' + DATA.categories.map((c) => '<button type="button" data-cat="' + esc(c.id) + '" aria-pressed="false">' + esc(c.name) + '</button>').join('');
    $('#chips').addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (b) { ui.cat = b.dataset.cat; renderLibrary(); } });
    $('#q').addEventListener('input', (e) => { ui.q = e.target.value; renderLibrary(); });

    $('#grid').addEventListener('click', (e) => { const c = e.target.closest('[data-pid]'); if (c) addProduct(c.dataset.pid); });

    $('#tabs').addEventListener('click', (e) => {
      const t = e.target.closest('[data-tab]'); if (!t) return;
      ui.tab = t.dataset.tab; renderTabs();
      if (ui.tab === 'presets') renderPresets();
      if (ui.tab === 'saved') renderSaved();
      openDrawer(true);
    });
    $('#drawerToggle').addEventListener('click', () => openDrawer($('#lib').classList.contains('collapsed')));

    $('#presetList').addEventListener('click', (e) => {
      const b = e.target.closest('[data-preset]'); if (!b) return;
      const pr = DATA.presets.find((x) => x.id === b.dataset.preset); if (pr) applyPreset(pr);
    });

    const savedBox = $('#savedList');
    savedBox.addEventListener('click', (e) => {
      const ld = e.target.closest('[data-load]'), dl = e.target.closest('[data-del]');
      const saved = lsGet(LS_SAVED) || [];
      if (ld) {
        const d = saved.find((x) => x.id === ld.dataset.load); if (!d) return;
        state.beads = validBeads(d.beads).map((b) => newBead(b.pid)); state.sizeCm = DATA.sizesCm.includes(d.sizeCm) ? d.sizeCm : state.sizeCm; state.selected = null; state.cord = cordDef(d.cord).id || state.cord;
        commit(); toast('Đã mở ' + d.name + '.', 'Hoàn tác', undo);
      } else if (dl) {
        const id = dl.dataset.del;
        if (ui.confirmDel === id) {
          lsSet(LS_SAVED, saved.filter((x) => x.id !== id)); ui.confirmDel = null; renderSaved(); toast('Đã xoá thiết kế đã lưu.');
        } else {
          ui.confirmDel = id; renderSaved();
          setTimeout(() => { if (ui.confirmDel === id) { ui.confirmDel = null; renderSaved(); } }, 3500);
        }
      }
    });
    savedBox.addEventListener('change', (e) => {
      if (!e.target.classList.contains('name-in')) return;
      const id = e.target.closest('[data-sid]').dataset.sid;
      const saved = lsGet(LS_SAVED) || [], d = saved.find((x) => x.id === id);
      if (d) { d.name = e.target.value.trim() || d.name; lsSet(LS_SAVED, saved); e.target.value = d.name; }
    });

    $('#btnUndo').addEventListener('click', undo);
    $('#btnRedo').addEventListener('click', redo);
    $('#btnReset').addEventListener('click', resetDesign);
    $('#btnZoomIn').addEventListener('click', () => setZoom(view.zoom * 1.2));
    $('#btnZoomOut').addEventListener('click', () => setZoom(view.zoom / 1.2));
    $('#zoomVal').addEventListener('click', () => { view.pan.x = 0; view.pan.y = 0; setZoom(1); });
    $('#btnSave').addEventListener('click', saveDesign);
    $('#btnPng').addEventListener('click', exportPNG);
    $('#btnFill').addEventListener('click', autoFill);

    const insp = $('#insp');
    insp.addEventListener('click', (e) => {
      const a = e.target.closest('[data-act]');
      if (a) {
        const k = a.dataset.act;
        if (k === 'deselect') { state.selected = null; renderAll(); }
        else if (k === 'prev') moveSelected(-1);
        else if (k === 'next') moveSelected(1);
        else if (k === 'dup') duplicateSelected();
        else if (k === 'del') removeSelected();
        return;
      }
      const r = e.target.closest('.row[data-uid]');
      if (r) { state.selected = +r.dataset.uid; renderAll(); }
    });
    insp.addEventListener('change', (e) => { if (e.target.id === 'swapSel') swapSelected(e.target.value); });

    document.addEventListener('keydown', (e) => {
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA')) return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
      else if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
      else if ((e.key === 'Delete' || e.key === 'Backspace') && state.selected != null) { e.preventDefault(); removeSelected(); }
      else if (e.key === 'Escape' && state.selected != null) { state.selected = null; renderAll(); }
      else if (e.key === 'ArrowLeft' && state.selected != null && t.tagName !== 'BUTTON') { e.preventDefault(); moveSelected(-1); }
      else if (e.key === 'ArrowRight' && state.selected != null && t.tagName !== 'BUTTON') { e.preventDefault(); moveSelected(1); }
    });
  }

  /* ---------- Khởi động ---------- */
  async function init() {
    try {
      await loadData();
      await preloadImages();
    } catch (err) {
      $('#grid').innerHTML = '<p class="muted pad full">Không tải được products.json. Hãy kiểm tra tệp dữ liệu nằm cạnh trang.</p>';
      $('#scene').innerHTML = '';
      return;
    }
    resolveDownloads();
    state.sizeCm = DATA.defaultSizeCm || 16;
    const cur = lsGet(LS_CURRENT);
    if (cur && validBeads(cur.beads).length) {
      state.beads = validBeads(cur.beads);
      if (DATA.sizesCm.includes(cur.sizeCm)) state.sizeCm = cur.sizeCm;
    } else if (DATA.presets.length) {
      state.beads = buildPreset(DATA.presets[0], state.sizeCm).map((pid, i) => ({ uid: i + 1, pid: pid }));
    }
    if (cur && cordDef(cur.cord).id) state.cord = cur.cord;
    state.nextUid = state.beads.reduce((m, b) => Math.max(m, b.uid), 0) + 1;
    hist.stack = [snap()]; hist.i = 0;
    bind();
    renderTabs(); renderLibrary(); renderSaved(); renderAll();
    openDrawer(true);
  }
  init();
})();
