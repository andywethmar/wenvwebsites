// Everything that glows: desk monitors, the project board, the directors' dashboard and the boardroom screen.
import * as THREE from 'three';
import { rnd } from './textures.js';

export function makeScreens({ SHOW }) {
  const canvasMat = (w, h, ei = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return { c, ctx: c.getContext('2d'), t, m: new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: ei, roughness: .25, metalness: .1 }) }; };
  const SCREENS = [];
  function makeScreen(kind) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 300; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .05, roughness: .22, metalness: .1 });
    const s = { c, ctx: c.getContext('2d'), t, m, kind, off: rnd() * 100, text: '', on: false }; SCREENS.push(s); paintScreen(s, 0); return s;
  }
  const UIC = { code: ['#0d1117', '#e6edf3'], test: ['#0d1117', '#e6edf3'], design: ['#f3f4f6', '#111'], sheet: ['#ffffff', '#202124'], charts: ['#0f1722', '#e6edf3'], mail: ['#ffffff', '#202124'], doc: ['#ffffff', '#202124'], crm: ['#f7f7f5', '#111'], social: ['#fafafa', '#111'], host: ['#0b1020', '#d8e3ff'] };
  function paintScreen(s, T) {
    const c = s.ctx, w = 512, h = 300, [bg, fg] = UIC[s.kind] || UIC.doc; c.fillStyle = bg; c.fillRect(0, 0, w, h);
    const sd = Math.floor(s.off * 7) ; let q = sd; const r = () => ((q = (q * 9301 + 49297) % 233280) / 233280);
    const top = (title, col) => { c.fillStyle = col; c.fillRect(0, 0, w, 26); c.fillStyle = '#fff'; c.font = '600 14px sans-serif'; c.fillText(title, 12, 18); };
    const scroll = Math.floor(T * 3 + s.off) % 40;
    if (s.kind === 'code' || s.kind === 'test' || s.kind === 'host') {
      c.fillStyle = '#161b22'; c.fillRect(0, 0, 96, h); for (let i = 0; i < 14; i++) { c.fillStyle = i === 3 ? '#1f6feb' : '#8b949e'; c.fillRect(12, 40 + i * 17, 40 + r() * 34, 6); }
      for (let i = 0; i < 22; i++) { const ln = i + scroll; q = ln * 77 + 13; const ind = [0, 1, 2, 2, 1, 3, 2][ln % 7] * 16; let x = 108 + ind; c.fillStyle = '#6e7681'; c.font = '11px monospace'; c.fillText(String(ln + 1), 100 - 26, 26 + i * 12.5);
        for (let k = 0; k < 1 + Math.floor(r() * 4); k++) { const ww = 14 + r() * 60; c.fillStyle = pick2(r, ['#ff7b72', '#79c0ff', '#d2a8ff', '#a5d6ff', '#7ee787', '#e6edf3', '#ffa657']); c.fillRect(x, 18 + i * 12.5, ww, 6); x += ww + 7; } }
      if (s.kind === 'test') { c.fillStyle = '#0f2a1a'; c.fillRect(300, h - 70, 200, 60); c.fillStyle = '#3fb950'; c.font = '600 16px monospace'; c.fillText('✓ 128 passed', 314, h - 34); }
      if (s.kind === 'host') { c.fillStyle = '#0f2a1a'; c.fillRect(300, h - 70, 200, 60); c.fillStyle = '#3fb950'; c.font = '600 14px monospace'; c.fillText('deploy main ✓ live', 312, h - 34); }
    } else if (s.kind === 'design') {
      c.fillStyle = '#e5e7eb'; c.fillRect(0, 0, 52, h); c.fillRect(w - 90, 0, 90, h); c.fillStyle = '#fff'; c.fillRect(70, 18, 340, 264);
      c.fillStyle = '#111'; c.fillRect(84, 30, 312, 120); c.fillStyle = '#efebe5'; c.font = '300 26px sans-serif'; c.fillText('Eerst je website.', 100, 90);
      for (let i = 0; i < 3; i++) { c.fillStyle = ['#d9d2c7', '#b9ad9c', '#262524'][i]; c.fillRect(84 + i * 106, 162, 96, 100); }
      const cx = 140 + (Math.sin(T * .7 + s.off) * .5 + .5) * 220, cy = 60 + (Math.cos(T * .9 + s.off) * .5 + .5) * 180; c.fillStyle = '#ff4d6d'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 12, cy + 16); c.lineTo(cx + 3, cy + 15); c.fill();
    } else if (s.kind === 'charts') {
      top('Analytics · deze week', '#1f2937'); c.strokeStyle = '#263241'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(20, 70 + i * 40); c.lineTo(w - 20, 70 + i * 40); c.stroke(); }
      q = 42; for (let i = 0; i < 12; i++) { const v = 30 + r() * 120 + Math.sin(T + i) * 6; c.fillStyle = i % 2 ? '#3a86ff' : '#00b4d8'; c.fillRect(30 + i * 38, 250 - v, 24, v); }
      c.strokeStyle = '#ff6b4a'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 12; i++) c.lineTo(42 + i * 38, 150 - Math.sin(i * .7 + T * .3) * 40 - i * 4); c.stroke(); c.lineWidth = 1;
    } else if (s.kind === 'crm') {
      top('Prospects', '#111'); for (let i = 0; i < 9; i++) { c.fillStyle = i === (Math.floor(T) % 9) ? '#eef3ff' : '#fff'; c.fillRect(10, 36 + i * 28, w - 20, 24); c.fillStyle = '#333'; c.fillRect(20, 44 + i * 28, 90 + (i * 37 % 60), 7); c.fillStyle = '#999'; c.fillRect(200, 44 + i * 28, 70, 7); c.fillStyle = ['#3a86ff', '#ffbe0b', '#2bd46a', '#999'][i % 4]; c.fillRect(w - 110, 41 + i * 28, 80, 14); }
    } else if (s.kind === 'sheet') { // a ledger without figures: rows, categories, a small chart
      top('Overzicht', '#1e7e45'); c.fillStyle = '#f1f3f4'; c.fillRect(0, 26, w, 22); c.fillStyle = '#5f6368'; for (let i = 0; i < 4; i++) c.fillRect(16 + i * 86, 33, 44, 7);
      const sel = Math.floor(T / 2 + s.off) % 9; for (let i = 0; i < 9; i++) { const y = 52 + i * 24; c.fillStyle = i === sel ? '#e6f4ea' : i % 2 ? '#fafafa' : '#fff'; c.fillRect(0, y, 350, 22); c.fillStyle = '#3c4043'; c.fillRect(16, y + 8, 50 + (i * 37 % 26), 6); c.fillStyle = ['#3a86ff', '#e05297', '#2bd46a', '#ffbe0b', '#8338ec'][i % 5]; c.fillRect(102, y + 6, 46, 10); c.fillStyle = '#9aa0a6'; c.fillRect(188, y + 8, 30, 6); c.fillStyle = '#202124'; const bw = 22 + (i * 53 % 34); c.fillRect(336 - bw, y + 8, bw, 6); }
      c.fillStyle = '#f8f9fa'; c.fillRect(360, 34, 140, 232); q = 7; for (let i = 0; i < 5; i++) { const v = 40 + r() * 120; c.fillStyle = ['#3a86ff', '#e05297', '#2bd46a', '#ffbe0b', '#8338ec'][i]; c.fillRect(374 + i * 24, 250 - v, 16, v); }
      c.fillStyle = '#1e7e45'; c.fillRect(0, 272, w, 28); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(16, 282, 90, 8); c.fillRect(w - 110, 282, 94, 8);
    } else if (s.kind === 'social') {
      top('Instagram · @wenvwebsites', '#c13584'); for (let i = 0; i < 9; i++) { c.fillStyle = ['#d9d2c7', '#262524', '#b9ad9c', '#efebe5', '#6f6b66'][i % 5]; c.fillRect(20 + (i % 3) * 100, 40 + Math.floor(i / 3) * 84, 94, 78); }
      c.fillStyle = '#eee'; c.fillRect(330, 40, 160, 240); c.fillStyle = '#999'; for (let i = 0; i < 8; i++) c.fillRect(342, 56 + i * 26, 120, 7);
    } else {
      top(s.kind === 'mail' ? 'Inbox · info@wenvwebsites.nl' : 'Document', s.kind === 'mail' ? '#1a73e8' : '#3c4043');
      if (s.kind === 'mail') for (let i = 0; i < 9; i++) { c.fillStyle = i === 1 ? '#e8f0fe' : '#fff'; c.fillRect(8, 34 + i * 29, w - 16, 26); c.fillStyle = '#5f6368'; c.fillRect(18, 44 + i * 29, 70, 7); c.fillStyle = '#9aa0a6'; c.fillRect(110, 44 + i * 29, 200 + (i * 53 % 120), 7); }
      else { c.fillStyle = '#f1f3f4'; c.fillRect(0, 26, w, h); c.fillStyle = '#fff'; c.fillRect(110, 34, 290, h - 34); for (let i = 0; i < 18; i++) { c.fillStyle = i === 0 ? '#202124' : '#9aa0a6'; c.fillRect(130, 54 + i * 13, i === 0 ? 150 : 180 + (i * 41 % 70), i === 0 ? 8 : 5); } }
    }
    if (s.text) { c.fillStyle = 'rgba(10,12,16,.82)'; c.fillRect(0, h - 40, w, 40); c.fillStyle = '#2bd46a'; c.beginPath(); c.arc(16, h - 20, 5, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '500 16px sans-serif'; let t = s.text; while (c.measureText(t).width > w - 44 && t.length > 4) t = t.slice(0, -2); c.fillText(t === s.text ? t : t + '…', 30, h - 14); }
    s.t.needsUpdate = true;
  }
  function pick2(r, a) { return a[Math.floor(r() * a.length)]; }
  function paintGame(s, T) { const c = s.ctx; c.fillStyle = '#140a2e'; c.fillRect(0, 0, 512, 300); for (let i = 0; i < 30; i++) { const x = (i * 97 + T * 60 * (1 + i % 3)) % 540 - 20, y = (i * 53) % 300; c.fillStyle = ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0'][i % 4]; c.fillRect(x, y, 16, 16); } c.fillStyle = '#fff'; c.font = '700 22px monospace'; c.fillText('SCORE ' + String(Math.floor(T * 37) % 99999).padStart(5, '0'), 16, 30); s.t.needsUpdate = true; }

  /* ---------- big screens ---------- */
  const INK = '#1d1d1f', STONE = '#efebe5', MUTE = '#6f6b66', GOLD = '#c9a24a';
  const fit = (c, t, max) => { t = String(t); if (c.measureText(t).width <= max) return t; while (t.length > 3 && c.measureText(t + '…').width > max) t = t.slice(0, -1); return t + '…'; };
  const sp = (c, v) => { if ('letterSpacing' in c) c.letterSpacing = v + 'px'; };
  // project board on the work floor
  const board = canvasMat(1024, 576); let boardArgs = [SHOW ? 'Zo werken we' : 'Projectbord · open taken', null];
  function drawBoard(title, rows) { boardArgs = [title, rows]; const c = board.ctx, w = 1024, h = 576; c.fillStyle = '#f7f6f2'; c.fillRect(0, 0, w, h); c.fillStyle = INK; c.fillRect(0, 0, w, 76); c.fillStyle = '#f2e6c9'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = '600 38px Jost, sans-serif'; c.fillText(title, 30, 52); c.fillStyle = '#8d8a84'; c.font = '500 20px Jost, sans-serif'; sp(c, 5); c.textAlign = 'right'; c.fillText('W&V WEBSITES', w - 30, 48); sp(c, 0); c.textAlign = 'left';
    if (!rows) { [['1', 'Kennismaken', 'We komen graag langs'], ['2', 'Wij bouwen', 'Binnen dagen live'], ['3', 'Jij bekijkt', 'Eerst zien'], ['4', 'Jij bepaalt', 'Dan jouw prijs']].forEach(([n, t, s], i) => { const x = 30 + i * 246; c.fillStyle = ['#f4a259', '#3a86ff', '#e05297', '#2bd46a'][i]; c.fillRect(x, 108, 226, 8); c.fillStyle = '#ffffff'; c.fillRect(x, 116, 226, 380); c.fillStyle = STONE; c.font = '300 150px Jost, sans-serif'; c.fillText(n, x + 18, 262); c.fillStyle = INK; c.font = '600 30px Jost, sans-serif'; c.fillText(t, x + 18, 330); c.fillStyle = MUTE; c.font = '400 21px Jost, sans-serif'; c.fillText(s, x + 18, 366); for (let q = 0; q < 3; q++) { c.fillStyle = '#e4dfd6'; c.fillRect(x + 18, 400 + q * 24, 150 - q * 34, 8); } }); c.fillStyle = MUTE; c.font = '400 22px Jost, sans-serif'; c.fillText('Eerst je website. Dan jouw prijs.', 30, 542); }
    else { rows.slice(0, 11).forEach((r, i) => { const y = 122 + i * 40; c.fillStyle = r.color || '#3a86ff'; c.beginPath(); c.arc(42, y - 8, 9, 0, 7); c.fill(); c.fillStyle = INK; c.font = '600 24px Jost, sans-serif'; c.fillText(r.who, 62, y); c.fillStyle = '#4d4a46'; c.font = '400 24px Jost, sans-serif'; c.fillText(fit(c, r.txt, 780), 200, y); });
      if (rows.length > 11) { c.fillStyle = MUTE; c.font = '400 20px Jost, sans-serif'; c.fillText(`+ ${rows.length - 11} meer`, 62, 560); }
      if (!rows.length) { c.fillStyle = MUTE; c.font = '400 28px Jost, sans-serif'; c.fillText('Geen open taken. Iedereen is vrij.', 40, 140); } }
    board.t.needsUpdate = true; }
  drawBoard(...boardArgs);

  // dashboard between the directors: the state of the office, plus real figures when the portal supplies them
  const kpi = canvasMat(1280, 720); let kpiData = null;
  function drawKpi(live) { const c = kpi.ctx, w = 1280, h = 720, L = live || kpi.live || { people: [], time: '', weather: '' }; kpi.live = L;
    c.fillStyle = '#0f1419'; c.fillRect(0, 0, w, h); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    c.fillStyle = '#f2e6c9'; c.font = '500 34px Jost, sans-serif'; sp(c, 3); c.fillText('W&V', 40, 62); sp(c, 0); c.fillStyle = '#8b96a3'; c.font = '400 24px Jost, sans-serif'; c.fillText(SHOW ? 'Het kantoor, nu' : 'Dashboard directie', 128, 60);
    c.textAlign = 'right'; c.fillStyle = '#ffffff'; c.font = '300 54px Jost, sans-serif'; c.fillText(L.time || '', w - 40, 70); c.fillStyle = '#8b96a3'; c.font = '400 22px Jost, sans-serif'; c.fillText(L.weather || '', w - 190, 62); c.textAlign = 'left';
    c.fillStyle = '#1c2530'; c.fillRect(40, 92, w - 80, 2);
    const P = L.people || [], cnt = k => P.filter(p => p.s === k).length;
    const tiles = (kpiData && kpiData.tiles && kpiData.tiles.length ? kpiData.tiles.slice(0, 6) : [{ label: 'Aan het werk', value: cnt('w'), c: '#2bd46a' }, { label: 'In overleg', value: cnt('m'), c: '#7b61ff' }, { label: 'Even pauze', value: cnt('a'), c: '#ffbe0b' }, { label: 'Op kantoor', value: P.length, c: '#4cc9f0' }]);
    const n = tiles.length, gap = 18, tw = (w - 80 - gap * (n - 1)) / n;
    tiles.forEach((t, i) => { const x = 40 + i * (tw + gap); c.fillStyle = '#18212b'; c.fillRect(x, 116, tw, 176); c.fillStyle = t.c || ['#2bd46a', '#3a86ff', '#ffbe0b', '#e05297', '#4cc9f0', '#f4a259'][i % 6]; c.fillRect(x, 116, 6, 176); c.fillStyle = '#ffffff'; let fs = n > 4 ? 74 : 92; c.font = `300 ${fs}px Jost, sans-serif`; while (fs > 30 && c.measureText(String(t.value)).width > tw - 44) { fs -= 4; c.font = `300 ${fs}px Jost, sans-serif`; } c.fillText(String(t.value), x + 28, 222); c.fillStyle = '#9aa6b3'; c.font = `400 ${n > 4 ? 20 : 24}px Jost, sans-serif`; c.fillText(fit(c, t.label, tw - 40), x + 28, 266); });
    // who is doing what
    c.fillStyle = '#8b96a3'; c.font = '500 18px Jost, sans-serif'; sp(c, 4); c.fillText('TEAM', 40, 340); sp(c, 0);
    const cols = 5, cw = (w - 80) / cols; P.slice(0, 15).forEach((p, i) => { const x = 40 + (i % cols) * cw, y = 366 + Math.floor(i / cols) * 72; c.fillStyle = '#151d26'; c.fillRect(x, y, cw - 14, 58); c.fillStyle = p.c; c.beginPath(); c.arc(x + 28, y + 29, 12, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.font = '500 22px Jost, sans-serif'; c.fillText(p.n, x + 52, y + 27); c.fillStyle = p.s === 'w' ? '#2bd46a' : p.s === 'm' ? '#a99bff' : p.s === 'a' ? '#ffbe0b' : '#8b96a3'; c.font = '400 17px Jost, sans-serif'; c.fillText(fit(c, p.t, cw - 80), x + 52, y + 48); });
    // footer: the line of the house, or what the portal wants to say
    c.fillStyle = '#1c2530'; c.fillRect(40, 600, w - 80, 2); c.fillStyle = GOLD; c.font = '300 40px Jost, sans-serif'; c.fillText(fit(c, (kpiData && kpiData.note) || 'Eerst je website. Dan jouw prijs.', w - 80), 40, 664);
    kpi.t.needsUpdate = true; }
  drawKpi();

  // boardroom screen: shows what the meeting is about
  const meet = canvasMat(1280, 720); let meetData = null;
  const AGENDA = { Planning: ['Waar staan we', 'Wie doet wat', 'Volgende stap'], 'Nieuwe websites': ['Kennismaking', 'Eerste ontwerp', 'De klant bepaalt de prijs'], 'Design review': ['Eerste indruk', 'Kleur en typografie', 'Mobiel en tablet'], Livegang: ['Laatste test', 'Domein en e-mail', 'Live zetten'], Weekstart: ['Terugblik op vorige week', 'Deze week', 'Vragen en ideeën'] };
  function drawMeet(d, slide = 0) { if (d !== undefined) meetData = d; const c = meet.ctx, w = 1280, h = 720, D = meetData; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    if (!D) { c.fillStyle = '#111111'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '500 190px Jost, sans-serif'; sp(c, 14); c.fillText('W&V', w / 2 + 7, 370); c.font = '400 34px Jost, sans-serif'; sp(c, 16); c.fillText('WEBSITES · INNOVATIONS', w / 2 + 8, 450); sp(c, 0); c.fillStyle = '#8d8a84'; c.font = '300 30px Jost, sans-serif'; c.fillText('Boardroom', w / 2, 610); c.textAlign = 'left'; meet.t.needsUpdate = true; return; }
    if (D.lunch) { c.fillStyle = '#1f2a26'; c.fillRect(0, 0, w, h); c.fillStyle = '#f1f1e8'; c.textAlign = 'center'; c.font = '300 120px Jost, sans-serif'; c.fillText('Lunch', w / 2, 340); c.fillStyle = GOLD; c.font = '400 40px Jost, sans-serif'; c.fillText('Het hele team zit in de kantine', w / 2, 430); c.textAlign = 'left'; meet.t.needsUpdate = true; return; }
    const items = D.items && D.items.length ? D.items : (AGENDA[D.topic] || ['Stand van zaken', 'Afspraken', 'Volgende stap']).map(t => ({ t })), nSl = items.length + 1, s = ((slide % nSl) + nSl) % nSl;
    c.fillStyle = STONE; c.fillRect(0, 0, w, h); c.fillStyle = INK; c.fillRect(0, 0, w, 96); c.fillStyle = '#f2e6c9'; c.font = '500 30px Jost, sans-serif'; sp(c, 3); c.fillText('W&V', 40, 60); sp(c, 0); c.fillStyle = '#ffffff'; c.font = '400 30px Jost, sans-serif'; c.fillText(fit(c, D.topic || 'Overleg', 760), 130, 60); c.fillStyle = '#8d8a84'; c.textAlign = 'right'; c.font = '400 24px Jost, sans-serif'; c.fillText(`${s + 1} / ${nSl}`, w - 40, 60); c.textAlign = 'left';
    if (s === 0) { c.fillStyle = INK; c.font = '300 84px Jost, sans-serif'; c.fillText(fit(c, D.topic || 'Overleg', w - 120), 60, 230); c.fillStyle = GOLD; c.fillRect(60, 262, 120, 5);
      items.slice(0, 6).forEach((it, i) => { const y = 340 + i * 54; c.fillStyle = it.c || INK; c.beginPath(); c.arc(74, y - 11, 9, 0, 7); c.fill(); c.fillStyle = INK; c.font = '400 34px Jost, sans-serif'; c.fillText(fit(c, (it.who ? it.who + ' · ' : '') + it.t, w - 180), 100, y); }); }
    else { const it = items[s - 1]; c.fillStyle = MUTE; c.font = '500 22px Jost, sans-serif'; sp(c, 5); c.fillText(it.who ? it.who.toUpperCase() : 'PUNT ' + s, 60, 170); sp(c, 0); c.fillStyle = INK; c.font = '300 64px Jost, sans-serif';
      // wrap the line over two rows
      const words = String(it.t).split(' '); let l1 = '', l2 = ''; for (const wd of words) { if (!l2 && c.measureText(l1 + ' ' + wd).width < 640) l1 += (l1 ? ' ' : '') + wd; else l2 += (l2 ? ' ' : '') + wd; } c.fillText(l1, 60, 260); if (l2) c.fillText(fit(c, l2, 640), 60, 336);
      // a sketch of a page on the right: neutral, it only says "we are looking at a website"
      const x = 760, y = 150; c.fillStyle = '#ffffff'; c.fillRect(x, y, 460, 430); c.fillStyle = '#dcd8d2'; c.fillRect(x, y, 460, 34); for (let q = 0; q < 3; q++) { c.fillStyle = ['#e05a4a', '#e9c46a', '#2bd46a'][q]; c.beginPath(); c.arc(x + 20 + q * 22, y + 17, 6, 0, 7); c.fill(); }
      c.fillStyle = it.c || '#262524'; c.fillRect(x + 24, y + 58, 412, 150); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(x + 48, y + 100, 200, 14); c.fillRect(x + 48, y + 128, 130, 10); c.fillStyle = GOLD; c.fillRect(x + 48, y + 158, 96, 26);
      for (let q = 0; q < 3; q++) { c.fillStyle = ['#d9d2c7', '#b9ad9c', '#efebe5'][q]; c.fillRect(x + 24 + q * 140, y + 228, 132, 110); c.fillStyle = '#cfc9bf'; c.fillRect(x + 24 + q * 140, y + 350, 100, 8); c.fillRect(x + 24 + q * 140, y + 366, 70, 8); }
      c.fillStyle = MUTE; c.font = '400 24px Jost, sans-serif'; (D.people || []).length && c.fillText(fit(c, 'Aan tafel: ' + D.people.map(p => p.n).join(', '), 640), 60, 440); }
    // who is at the table
    let x = 60; for (const p of (D.people || []).slice(0, 14)) { c.fillStyle = p.c; c.beginPath(); c.arc(x + 18, 652, 18, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.font = '600 20px Jost, sans-serif'; c.textAlign = 'center'; c.fillText(p.n[0], x + 18, 659); c.textAlign = 'left'; x += 46; }
    meet.t.needsUpdate = true; }
  drawMeet(null);
  const redraw = () => { drawBoard(...boardArgs); drawKpi(); drawMeet(); };
  if (typeof document !== 'undefined' && document.fonts && document.fonts.load) Promise.all(['300', '400', '500', '600'].map(w => document.fonts.load(w + ' 40px Jost'))).then(redraw).catch(() => { });

  return { SCREENS, makeScreen, paintScreen, paintGame, board, drawBoard, kpi, drawKpi, setKpis(d) { kpiData = d || null; drawKpi(); }, meet, drawMeet, get meetData() { return meetData; } };
}
