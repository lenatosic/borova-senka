// Oživljava već ispisan HTML: vezuje događaje i menja samo delove koji zavise od stanja.
const daj = (v, p) => { for (const k of p) v = v == null ? v : v[k]; return v; };
const slozi = (d, v) => (typeof d === 'number' || typeof d === 'string') ? d : d.length === 1 && Array.isArray(d[0]) ? daj(v, d[0]) : d.map((x) => (Array.isArray(x) ? daj(v, x) ?? '' : x)).join('');
const komad = (html) => { const t = document.createElement('template'); t.innerHTML = html; return t.content; };
class DCLogic {
  constructor(props) { this.props = props || {}; }
  setState(x) { Object.assign(this.state, x); if (!this.ceka) { this.ceka = true; queueMicrotask(() => { this.ceka = false; this.osvezi && this.osvezi(this.renderVals()); }); } }
}
// deca: broj = preskoči toliko čvorova; {t} tekst; {a,e,r,c} element; {f|i,h,c,n} ponavljanje ili uslov
function vezi(rod, deca, v, sveze) {
  let cvor = rod.firstChild; const osv = [];
  for (const d of deca) {
    if (typeof d === 'number') { for (let i = 0; i < d; i++) cvor = cvor.nextSibling; continue; }
    if (d.t) { const c = cvor; cvor = cvor.nextSibling; let st; osv.push((v) => { const n = String(slozi(d.t, v) ?? ''); if (n !== st) { st = n; if (c.data !== n) c.data = n; } }); continue; }
    if (d.h !== undefined) {
      const kraj = document.createTextNode(''), red = [];
      const lista = (v) => d.f ? (daj(v, d.f) || []).map((x) => ({ ...v, [d.as]: x })) : daj(v, d.i) ? [v] : [];
      const uzmi = (v, izvor, nov) => { const cv = []; for (let i = 0; i < d.n; i++) { cv.push(izvor.c); izvor.c = izvor.c.nextSibling; } return cv; };
      if (!sveze) { const iz = { c: cvor }; lista(v).forEach((q) => { const cv = uzmi(q, iz); red.push({ cv, u: vezi({ firstChild: cv[0] }, d.c, q, false) }); }); cvor = iz.c; }
      rod.insertBefore(kraj, cvor);
      osv.push((v) => {
        const l = lista(v);
        while (red.length > l.length) red.pop().cv.forEach((c) => c.remove());
        l.forEach((q, i) => {
          if (!red[i]) { const f = komad(d.h); const cv = [...f.childNodes]; red[i] = { cv, u: vezi(f, d.c, q, true) }; red[i].u(q); kraj.parentNode.insertBefore(f, kraj); }
          else red[i].u(q);
        });
      });
      continue;
    }
    const el = cvor; cvor = cvor.nextSibling;
    if (d.a) for (const k in d.a) { let st; osv.push((v) => { let n = slozi(d.a[k], v); if (typeof n === 'boolean' && k.startsWith('aria-')) n = String(n); if (n === st) return; st = n; if (k === 'value') { if (el.value !== n) el.value = n; } else if (n == null || n === false) el.removeAttribute(k); else if (el.getAttribute(k) !== String(n)) el.setAttribute(k, n); }); }
    if (d.e) for (const k in d.e) { let f = daj(v, d.e[k]); el.addEventListener(k, (e) => f && f(e)); osv.push((v) => { f = daj(v, d.e[k]); }); }
    if (d.r) daj(v, d.r)(el);
    if (d.c) osv.push(vezi(el, d.c, v, sveze));
  }
  return (v) => osv.forEach((f) => f(v));
}
function pokreni(C, props, drvo, koren) { const k = new C(props); k.osvezi = vezi(koren, drvo, k.renderVals(), false); k.osvezi(k.renderVals()); return k; }

const IMENA = ['Iglica', 'Šišarka', 'Krošnja'];
const MESTA = [0, 1, 2, 0, 1, 2]; // kojoj kućici pripada kartica
const OCENE = [5, 5, 5, 5, 4, 5]; // ocena uz svaku karticu, istim redom; prosek se računa odavde
const zarez = (x) => x.toFixed(1).replace('.', ',');
const sirina = (x) => (x / 5) * 100 + '%';
const natpis = (x) => 'Ocena ' + String(x).replace('.', ',') + ' od 5';
const utisaka = (n) => n + (n % 10 === 1 && n % 100 !== 11 ? ' utisak' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? ' utiska' : ' utisaka');
const PI2 = Math.PI * 2;
const UGAO = (k, n) => (k * PI2) / 3 + [-0.24, 0.24, 0][n];

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { akt: 0, filter: 0, spremno: 0, kuc: 1, ocena: 5, ime: '', tekst: '', moji: [] };
    this.ras = 1; this.k = []; this.A = UGAO(0, 0); this.sjaj = [];
    this.probudi = () => { this.budan = performance.now(); };
    this.rVatra = (e) => { this.platno = e; };
    this.rK = MESTA.map((_, i) => (e) => { this.k[i] = e; });
    this.nagni = (e) => {
      if (this.miran || e.pointerType === 'touch') return;
      const r = e.currentTarget.getBoundingClientRect(), s = e.currentTarget.style;
      s.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 10 + 'deg'); s.setProperty('--rx', -((e.clientY - r.top) / r.height - 0.5) * 10 + 'deg');
    };
    this.ispravi = (e) => { e.currentTarget.style.removeProperty('--rx'); e.currentTarget.style.removeProperty('--ry'); };
  }

  svetla() {
    const l = MESTA.map((k, i) => ({ k, a: UGAO(k, i < 3 ? 0 : 1) }));
    this.state.moji.forEach((m) => l.push({ k: m.k, a: UGAO(m.k, 2) }));
    return l;
  }

  componentDidMount() {
    this.rodjen = this.budan = performance.now();
    ['pointermove', 'pointerdown', 'touchstart'].forEach((n) => window.addEventListener(n, this.probudi, { passive: true }));
    this.mq = window.matchMedia('(prefers-reduced-motion: reduce)'); this.miran = this.mq.matches;
    this.naMq = () => { this.miran = this.mq.matches; };
    this.mq.addEventListener && this.mq.addEventListener('change', this.naMq);
    this.gradi(); this.setState({ spremno: 1 });
    this.pre = 0; this.T = 4; this.od = performance.now();
    this.korak = (t) => {
      this.raf = requestAnimationFrame(this.korak);
      if (document.hidden || t - this.pre < (window.innerHeight > 2500 ? 48 : 15)) return;
      if (window.innerHeight > 2500 && t - this.budan > 7000) return;
      const dt = Math.min(0.05, (t - this.pre) / 1000); this.pre = t; const c0 = performance.now(); this.crtaj(dt);
      // slabiji uređaji: crtaj svaku drugu ili treću tačku
      this.cena = (this.cena || 4) * 0.9 + (performance.now() - c0) * 0.1; if (t - (this.menjao || 0) > 900) { if (this.cena > 8 && this.ras < 4) { this.ras++; this.menjao = t; } }
      if (this.miran || this.rucno || !this.uKadru) this.od = t;
      else if (t - this.od > 6000) { this.od = t; this.setState({ akt: (this.state.akt + 1) % this.svetla().length }); }
    };
    this.raf = requestAnimationFrame(this.korak);
  }

  componentWillUnmount() { ['pointermove', 'pointerdown', 'touchstart'].forEach((n) => window.removeEventListener(n, this.probudi));  cancelAnimationFrame(this.raf); this.mq && this.mq.removeEventListener && this.mq.removeEventListener('change', this.naMq); }

  gradi() {
    let s = 11; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    this.drvece = [];
    for (let i = 0; this.drvece.length < 74 && i < 500; i++) {
      const a = r() * PI2, R = 9.5 + r() * 11, blizu = [0, 1, 2].some((k) => { const d = Math.abs(((a - (k * PI2) / 3 + Math.PI * 3) % PI2) - Math.PI); return d < 0.3 && R < 13.5; });
      if (blizu) continue;
      const h = 4 + r() * 4, sir = h * (0.2 + r() * 0.06), n = 210, p = new Float32Array(n * 3), x = Math.sin(a) * R, z = Math.cos(a) * R, sl = 8 + Math.floor(r() * 4);
      for (let j = 0; j < n; j++) { const t = 1 - Math.sqrt(r()), q = sir * (1 - t) * (1.08 - ((t * sl) % 1) * 0.6) * (0.5 + 0.5 * Math.sqrt(r())), b = r() * PI2; p[j * 3] = x + Math.cos(b) * q; p[j * 3 + 1] = h * (0.1 + t * 0.9) - q * 0.2; p[j * 3 + 2] = z + Math.sin(b) * q; }
      this.drvece.push({ x, z, p, ton: r() });
    }
    this.tlo = []; for (let i = 0; i < 1500; i++) { const a = r() * PI2, R = 1 + Math.sqrt(r()) * 13; this.tlo.push([Math.sin(a) * R, 0, Math.cos(a) * R, R]); }
    this.zv = []; for (let i = 0; i < 170; i++) this.zv.push([r() * PI2, 0.12 + r() * 0.8, r()]);
    this.iskre = []; for (let i = 0; i < 90; i++) this.iskre.push([r(), r(), r(), r()]);
    const sprajt = (a, b) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, a); g.addColorStop(0.35, b); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; };
    this.zar = sprajt('rgba(255,236,180,1)', 'rgba(255,160,60,.42)'); this.plam = sprajt('rgba(255,150,50,.85)', 'rgba(220,70,20,.32)');
    // žičana kućica okrenuta ka vatri
    this.zice = []; const w = 1.7, H = 3, D = 2.6, d = (...q) => this.zice.push(q);
    for (let i = 0; i <= 8; i++) { const z = -D / 2 + (D * i) / 8, v = i % 8 ? 0.35 : 1; d(v, 0, H, z, w, 0, z); d(v, 0, H, z, -w, 0, z); }
    d(1, 0, H, -D / 2, 0, H, D / 2); d(1, w, 0, -D / 2, w, 0, D / 2); d(1, -w, 0, -D / 2, -w, 0, D / 2); d(1, -w, 0, D / 2, w, 0, D / 2); d(0.8, 0, 0, D / 2, 0, H, D / 2); d(0.8, -0.92, 1.38, D / 2, 0.92, 1.38, D / 2);
  }

  crtaj(dt) {
    const c = this.platno; if (!c) return;
    const b = c.getBoundingClientRect(); this.uKadru = b.width > 0 && b.bottom > 0 && b.top < window.innerHeight; if (!this.uKadru) return;
    const dp = Math.min(window.devicePixelRatio || 1, window.innerHeight > 2500 ? 1 : 1.5), W = Math.round(c.clientWidth * dp), H = Math.round(c.clientHeight * dp);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const x = c.getContext('2d'), usp = W / H < 0.9, L = this.svetla(), akt = Math.min(this.state.akt, L.length - 1);
    if (!this.miran) this.T += dt; const T = this.T;
    const sred = (L[akt].k * PI2) / 3; let raz = sred + (L[akt].a - sred) * 0.3 - this.A; raz = ((raz + Math.PI) % PI2 + PI2) % PI2 - Math.PI; this.A += raz * (this.miran ? 1 : 1 - Math.exp(-dt * 2.8));
    const ug = Math.PI - this.A + (this.miran ? 0 : Math.sin(T * 0.25) * 0.04), ca = Math.cos(ug), sa = Math.sin(ug), kam = usp ? 10.2 : 9, F = H * (usp ? 0.8 : 1.12), cx = W * (usp ? 0.5 : 0.71), cy = H * (usp ? 0.21 : 0.46), oko = 2.5;
    const P = (X, Y, Z) => { const u = X * ca + Z * sa, q = kam - (-X * sa + Z * ca); return q < 0.8 ? null : [cx + (u * F) / q, cy - ((Y - oko) * F) / q, q]; };
    x.globalCompositeOperation = 'source-over'; x.fillStyle = '#0d1f17'; x.fillRect(0, 0, W, H);
    this.zv.forEach((z) => { const a = ((z[0] + ug) % PI2 + PI2) % PI2 - Math.PI; if (Math.abs(a) > 1.2) return; x.fillStyle = `rgba(246,240,227,${0.25 + z[2] * 0.5})`; const v = (0.8 + z[2]) * dp; x.fillRect(cx + Math.tan(a) * F, cy - z[1] * F * 0.8, v, v); });
    x.globalCompositeOperation = 'lighter';
    const tr = 0.85 + 0.15 * Math.sin(T * 9) * Math.sin(T * 5.3);
    this.drvece.forEach((d) => {
      const o = P(d.x, 2, d.z); if (!o || o[2] < 3) return;
      const a = Math.min(1, 15 / o[2]), v = Math.max(1.1 * dp, (0.052 * F) / o[2]), top = Math.max(0, 1 - Math.hypot(d.x, d.z) / 16) * 90 * tr;
      x.fillStyle = `rgba(${Math.round(80 + d.ton * 50 + top)},${Math.round(185 + top * 0.3)},${Math.round(125 - d.ton * 30)},${a})`;
      for (let i = 0; i < d.p.length; i += 3 * this.ras) { const p = P(d.p[i], d.p[i + 1], d.p[i + 2]); p && x.fillRect(p[0], p[1], v, v); }
    });
    for (let i = 0; i < this.tlo.length; i += this.ras) { const t = this.tlo[i], p = P(t[0], t[1], t[2]); if (!p) continue; const j = Math.max(0, 1 - t[3] / 7) * tr, v = Math.max(1, (0.03 * F) / p[2]); x.fillStyle = `rgba(${Math.round(90 + j * 165)},${Math.round(125 + j * 55)},${Math.round(90 - j * 20)},${0.3 + j * 0.55})`; x.fillRect(p[0], p[1], v, v); }
    // kućice
    [0, 1, 2].forEach((k) => {
      const a = (k * PI2) / 3, R = 10.8, m = [0.8, 1, 1.2][k], on = L[akt].k === k; this.sjaj[k] = (this.sjaj[k] || 0) + ((on ? 1 : 0.25) - (this.sjaj[k] || 0)) * (this.miran ? 1 : 0.05); const sj = this.sjaj[k];
      const G = (X, Y, Z) => { const zz = R - Z * m, xx = X * m; return P(Math.sin(a) * zz + Math.cos(a) * xx, Y * m, Math.cos(a) * zz - Math.sin(a) * xx); };
      const f = [G(-1.45, 0.05, 1.3), G(0, 2.75, 1.3), G(1.45, 0.05, 1.3)]; if (f.some((q) => !q)) return;
      x.beginPath(); f.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.closePath(); x.fillStyle = `rgba(255,186,96,${0.08 + sj * 0.5})`; x.fill();
      this.zice.forEach((l) => { const p = G(l[1], l[2], l[3]), q = G(l[4], l[5], l[6]); if (!p || !q) return; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.lineWidth = dp * 1.2; x.strokeStyle = `rgba(246,240,227,${l[0] * (0.3 + sj * 0.6)})`; x.stroke(); });
      const g = G(0, 0.9, 1.4), v = (4.6 * m * F) / g[2]; x.globalAlpha = sj * 0.55; x.drawImage(this.zar, g[0] - v / 2, g[1] - v / 2, v, v); x.globalAlpha = 1;
    });
    // ognjište
    const o = P(0, 0, 0), M = F / o[2];
    x.globalCompositeOperation = 'source-over'; x.lineCap = 'round';
    [[-0.6, 0.02, 0.6, 0.2], [0.6, 0.02, -0.6, 0.2], [-0.42, 0.22, 0.46, 0.1]].forEach((q) => { x.beginPath(); x.moveTo(o[0] + q[0] * M, o[1] - q[1] * M); x.lineTo(o[0] + q[2] * M, o[1] - q[3] * M); x.lineWidth = 0.17 * M; x.strokeStyle = '#4a2f1e'; x.stroke(); });
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = 0.55 * tr; x.drawImage(this.plam, o[0] - 3.2 * M, o[1] - 2.6 * M, 6.4 * M, 5.2 * M);
    for (let i = 0; i < 46; i++) { const z = this.iskre[i], t = (z[0] + T * (0.55 + z[1] * 0.5)) % 1, s = (0.72 - t * 0.6) * M, X = o[0] + (z[2] - 0.5) * 0.62 * M * (1 - t) + Math.sin(T * 3 + i) * 0.05 * M, Y = o[1] - (0.12 + t * (0.9 + z[3] * 0.6)) * M; x.globalAlpha = (1 - t) * 0.42; x.drawImage(t < 0.35 ? this.zar : this.plam, X - s / 2, Y - s * 0.8, s, s * 1.6); }
    for (let i = 46; i < 90; i++) { const z = this.iskre[i], t = (z[0] + T * (0.1 + z[1] * 0.14)) % 1, s = 0.09 * M, X = o[0] + (z[2] - 0.5 + Math.sin(T + i) * 0.3) * (0.6 + t * 2.4) * M; x.globalAlpha = (1 - t) * 0.9; x.drawImage(this.zar, X - s / 2, o[1] - (0.6 + t * 4) * M, s, s); }
    x.globalAlpha = 1;
    // svetla utisaka
    this.mete = [];
    L.map((l, i) => { const R = 4.6, y = 1.5 + Math.sin(T * 0.9 + i * 1.8) * 0.12; return [i, P(Math.sin(l.a) * R, y, Math.cos(l.a) * R)]; }).filter((q) => q[1]).sort((p, q) => q[1][2] - p[1][2]).forEach(([i, p]) => {
      const on = i === akt, m = F / p[2], bl = on ? 1 : Math.max(0, Math.min(1, (p[2] - 9) / 2)); if (!bl) return; this.mete[i] = [p[0] / dp, p[1] / dp, (0.7 * m) / dp];
      const v = (on ? 2.7 : 1.25) * m * (on ? 0.94 + tr * 0.08 : 1); x.globalAlpha = on ? 1 : 0.75 * bl; x.drawImage(this.zar, p[0] - v / 2, p[1] - v / 2, v, v); x.globalAlpha = 1;
      // fenjer u obliku kućice
      const q = 0.2 * m * (on ? 1.35 : 1); x.beginPath(); x.moveTo(p[0], p[1] - q); x.lineTo(p[0] + q * 0.85, p[1] + q * 0.8); x.lineTo(p[0] - q * 0.85, p[1] + q * 0.8); x.closePath(); x.lineWidth = dp * 1.4; x.strokeStyle = on ? '#fff6e0' : `rgba(246,240,227,${0.7 * bl})`; x.stroke();
    });
  }

  renderVals() {
    const s = this.state, L = this.svetla(), n = L.length, akt = Math.min(s.akt, n - 1);
    const cit = (el, k) => { const q = el && el.querySelector('.' + k); return q ? q.textContent.trim() : ''; };
    const idi = (i) => { this.rucno = true; this.setState({ akt: ((i % n) + n) % n }); };
    const m = s.moji[akt - 6], el = this.k[akt], polje = (p) => (e) => this.setState({ [p]: e.target.value });
    const out = {};
    MESTA.forEach((k, i) => { out['rk' + i] = this.rK[i]; out['dk' + i] = s.filter === 0 || s.filter === k + 1 ? 'flex' : 'none'; });
    for (let i = 0; i < 4; i++) { const on = s.filter === i; out['fp' + i] = on; out['ff' + i] = on ? '#1b3529' : 'transparent'; out['fb' + i] = on ? '#f6f0e3' : '#1b3529'; out['fil' + i] = () => this.setState({ filter: i }); }
    OCENE.forEach((o, i) => { out['w' + i] = sirina(o); out['on' + i] = natpis(o); });
    const sve = OCENE.map((o, i) => ({ k: MESTA[i], o })).concat(s.moji.map((q) => ({ k: q.k, o: q.o })));
    const pros = (l) => Math.round((l.reduce((z, q) => z + q.o, 0) / l.length) * 10) / 10, pr = pros(sve);
    const vid = sve.filter((q) => s.filter === 0 || q.k === s.filter - 1).length;
    const posl = s.moji[s.moji.length - 1];
    return {
      ...out, pocetna: this.props.pocetna ?? 'Main.dc.html', refVatra: this.rVatra, nagni: this.nagni, ispravi: this.ispravi,
      prosek: zarez(pr), prosekSirina: sirina(pr), prosekNatpis: 'Prosečna ' + natpis(pr).toLowerCase(), ukupno: utisaka(sve.length), prikazano: utisaka(vid) + (s.filter ? ', ' + IMENA[s.filter - 1] : ''),
      raspodela: [5, 4, 3, 2, 1].map((o) => { const b = sve.filter((q) => q.o === o).length; return { ime: o + (o === 5 ? ' zvezdica' : o === 1 ? ' zvezdica' : ' zvezdice'), broj: b, sirina: (b / sve.length) * 100 + '%' }; }),
      poKucici: IMENA.map((ime, k) => { const p = pros(sve.filter((q) => q.k === k)); return { ime, prosek: zarez(p), sirina: sirina(p), natpis: natpis(p) }; }),
      citati: [m ? { sirina: m.sirina, natpis: m.natpis, tekst: m.tekst, potpis: m.ime + ', ' + m.opis } : { sirina: sirina(OCENE[akt]), natpis: natpis(OCENE[akt]), tekst: cit(el, 'tekst') || '[Ovde ide utisak gosta]', potpis: (cit(el, 'ime') || '[Ime gosta]') + ', ' + (cit(el, 'opis') || IMENA[MESTA[akt]]) + ' (primer)' }],
      nazad: () => idi(akt - 1), napred: () => idi(akt + 1),
      klikVatra: (e) => { const r = e.currentTarget.getBoundingClientRect(), z = r.width / (e.currentTarget.clientWidth || r.width), X = (e.clientX - r.left) / z, Y = (e.clientY - r.top) / z; let naj = -1, d = 1e9; (this.mete || []).forEach((q, i) => { if (!q) return; const h = Math.hypot(X - q[0], Y - q[1]); if (h < Math.max(30, q[2]) && h < d) { d = h; naj = i; } }); if (naj >= 0) idi(naj); },
      moji: s.moji.filter((q) => s.filter === 0 || s.filter === q.k + 1),
      kucice: IMENA.map((ime, i) => ({ ime, on: s.kuc === i, izaberi: () => this.setState({ kuc: i }), fon: s.kuc === i ? '#1b3529' : 'transparent', boja: s.kuc === i ? '#f6f0e3' : '#1b3529' })),
      ocene: [1, 2, 3, 4, 5].map((o) => ({ on: s.ocena === o, natpis: 'Ocena ' + o + ' od 5', daj: () => this.setState({ ocena: o }), fon: o <= s.ocena ? '#a8741f' : 'transparent' })),
      ime: s.ime, tekst: s.tekst, naIme: polje('ime'), naTekst: polje('tekst'), ostalo: 'Ostalo je znakova: ' + (280 - s.tekst.length),
      stani: (e) => e.preventDefault(),
      posalji: (e) => {
        const f = e.currentTarget.form; if (f && !f.reportValidity()) return; if (!s.ime.trim() || !s.tekst.trim()) return;
        this.rucno = true;
        this.setState({ moji: [{ k: s.kuc, tekst: s.tekst.trim(), ime: s.ime.trim(), opis: IMENA[s.kuc], o: s.ocena, sirina: sirina(s.ocena), natpis: natpis(s.ocena), ini: s.ime.trim().split(/\s+/).filter((q) => q !== 'i').slice(0, 2).map((q) => q[0].toUpperCase()).join('') }], akt: 6, filter: 0 });
      },
      pise: !posl, gotovo: !!posl, hvala: posl ? posl.ime : ''
    };
  }
}

const DRVO = [{"c":[1,{"c":[1,{"r":["refVatra"],"e":{"click":["klikVatra"]}},3,{"c":[1,{"c":[1,{"a":{"href":[["pocetna"]]}},1,{"c":[5,{"a":{"href":[["pocetna"]]}}]}]},1,{"c":[2,{"f":["citati"],"h":"<figure class=\"procitaj s-fig\" aria-live=\"polite\" style=\"margin: 0; max-width: 560px; min-height: 212px; padding-top: 20px; border-top: 1px solid #5d7a6a\">\n<blockquote class=\"s-citat\" style=\"margin: 0; font-family: 'Cormorant Garamond', Garamond, Georgia, serif; font-weight: 500; font-size: 27px; line-height: 1.25; text-wrap: pretty\">…</blockquote>\n<figcaption style=\"margin-top: 14px; display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; color: #e3cf9f\"><span class=\"zv svetle\" role=\"img\"></span><span>…</span></figcaption>\n</figure>","c":[{"c":[1,{"c":[{"t":[["c","tekst"]]}]},1,{"c":[{"a":{"aria-label":[["c","natpis"]],"style":["background-size: ",["c","sirina"]," 100%"]}},{"c":[{"t":[["c","potpis"]]}]}]}]}],"n":1,"as":"c"},{"c":[1,{"e":{"click":["nazad"]}},1,{"e":{"click":["napred"]}}]}]}]}]},1,{"c":[1,{"c":[3,{"c":[1,{"c":[1,{"c":[{"t":[["prosek"]]}]},1,{"c":[{"a":{"aria-label":[["prosekNatpis"]],"style":["background-size: ",["prosekSirina"]," 100%"]}},{"c":[{"t":[["ukupno"]]}]}]}]},1,{"c":[{"f":["raspodela"],"h":"<div style=\"display: grid; grid-template-columns: 92px minmax(0, 1fr) 20px; align-items: center; gap: 14px; font-size: 16px; line-height: 1.5\"><span>…</span><span aria-hidden=\"true\"></span><span style=\"text-align: right; font-weight: 600\">…</span></div>","c":[{"c":[{"c":[{"t":[["d","ime"]]}]},{"a":{"style":["height: 8px; background: linear-gradient(#a8741f, #a8741f) 0 0 / ",["d","sirina"]," 100% no-repeat #e2d6bb"]}},{"c":[{"t":[["d","broj"]]}]}]}],"n":1,"as":"d"}]},1,{"c":[{"f":["poKucici"],"h":"<div style=\"display: flex; align-items: center; gap: 16px; min-height: 46px\"><span style=\"flex: 1; font-family: 'Cormorant Garamond', Garamond, Georgia, serif; font-weight: 600; font-size: 24px; line-height: 1; color: #1b3529\">…</span><span class=\"zv\" role=\"img\"></span><span style=\"width: 28px; text-align: right; font-weight: 600\">…</span></div>","c":[{"c":[{"c":[{"t":[["p","ime"]]}]},{"a":{"aria-label":[["p","natpis"]],"style":["background-size: ",["p","sirina"]," 100%"]}},{"c":[{"t":[["p","prosek"]]}]}]}],"n":1,"as":"p"}]}]},1,{"c":[1,{"c":[{"t":[["prikazano"]]}]},1,{"c":[1,{"e":{"click":["fil0"]},"a":{"aria-pressed":[["fp0"]],"style":["min-height: 50px; padding: 0 4px; border: 0; background: ",["ff0"],"; color: ",["fb0"],"; font-size: 15px; cursor: pointer"]}},1,{"e":{"click":["fil1"]},"a":{"aria-pressed":[["fp1"]],"style":["min-height: 50px; padding: 0 4px; border: 0; border-left: 1px solid #1b3529; background: ",["ff1"],"; color: ",["fb1"],"; font-size: 15px; cursor: pointer"]}},1,{"e":{"click":["fil2"]},"a":{"aria-pressed":[["fp2"]],"style":["min-height: 50px; padding: 0 4px; border: 0; border-left: 1px solid #1b3529; background: ",["ff2"],"; color: ",["fb2"],"; font-size: 15px; cursor: pointer"]}},1,{"e":{"click":["fil3"]},"a":{"aria-pressed":[["fp3"]],"style":["min-height: 50px; padding: 0 4px; border: 0; border-left: 1px solid #1b3529; background: ",["ff3"],"; color: ",["fb3"],"; font-size: 15px; cursor: pointer"]}}]}]},1,{"c":[{"f":["moji"],"h":"<article class=\"kartica\" style=\"display: flex; flex-direction: column; background: #eae0ca; box-shadow: inset 0 0 0 2px #1b3529\">\n<div style=\"flex: 1; padding: 28px; display: flex; flex-direction: column; gap: 20px\">\n<div style=\"display: flex; align-items: center; gap: 14px\"><span aria-hidden=\"true\" style=\"flex: none; width: 50px; height: 50px; display: grid; place-items: center; background: #1b3529; color: #f6f0e3; font-family: 'Cormorant Garamond', Garamond, Georgia, serif; font-weight: 600; font-size: 21px; line-height: 1\">…</span>\n<div style=\"min-width: 0; line-height: 1.4\"><p style=\"margin: 0; font-weight: 600; color: #1b3529; overflow-wrap: anywhere\">…</p><p style=\"margin: 0; font-size: 16px\">…</p></div></div>\n<span class=\"zv\" role=\"img\"></span>\n<p style=\"margin: 0; font-size: 18px; line-height: 1.6; text-wrap: pretty; overflow-wrap: anywhere\">…</p>\n</div>\n</article>","c":[{"e":{"pointermove":["nagni"],"pointerleave":["ispravi"]},"c":[1,{"c":[1,{"c":[{"c":[{"t":[["m","ini"]]}]},1,{"c":[{"c":[{"t":[["m","ime"]]}]},{"c":[{"t":[["m","opis"]]}]}]}]},1,{"a":{"aria-label":[["m","natpis"]],"style":["background-size: ",["m","sirina"]," 100%"]}},1,{"c":[{"t":[["m","tekst"]]}]}]}]}],"n":1,"as":"m"},{"r":["rk0"],"e":{"pointermove":["nagni"],"pointerleave":["ispravi"]},"a":{"style":["display: ",["dk0"],"; flex-direction: column; background: #eae0ca"]},"c":[1,{"c":[3,{"a":{"aria-label":[["on0"]],"style":["background-size: ",["w0"]," 100%"]}}]}]},1,{"r":["rk1"],"e":{"pointermove":["nagni"],"pointerleave":["ispravi"]},"a":{"style":["display: ",["dk1"],"; flex-direction: column; background: #eae0ca"]},"c":[1,{"c":[3,{"a":{"aria-label":[["on1"]],"style":["background-size: ",["w1"]," 100%"]}}]}]},1,{"r":["rk2"],"e":{"pointermove":["nagni"],"pointerleave":["ispravi"]},"a":{"style":["display: ",["dk2"],"; flex-direction: column; background: #eae0ca"]},"c":[1,{"c":[3,{"a":{"aria-label":[["on2"]],"style":["background-size: ",["w2"]," 100%"]}}]}]},1,{"r":["rk3"],"e":{"pointermove":["nagni"],"pointerleave":["ispravi"]},"a":{"style":["display: ",["dk3"],"; flex-direction: column; background: #eae0ca"]},"c":[1,{"c":[3,{"a":{"aria-label":[["on3"]],"style":["background-size: ",["w3"]," 100%"]}}]}]},1,{"r":["rk4"],"e":{"pointermove":["nagni"],"pointerleave":["ispravi"]},"a":{"style":["display: ",["dk4"],"; flex-direction: column; background: #eae0ca"]},"c":[1,{"c":[3,{"a":{"aria-label":[["on4"]],"style":["background-size: ",["w4"]," 100%"]}}]}]},1,{"r":["rk5"],"e":{"pointermove":["nagni"],"pointerleave":["ispravi"]},"a":{"style":["display: ",["dk5"],"; flex-direction: column; background: #eae0ca"]},"c":[1,{"c":[3,{"a":{"aria-label":[["on5"]],"style":["background-size: ",["w5"]," 100%"]}}]}]}]}]},1,{"c":[1,{"c":[1,{"c":[5,{"a":{"href":[["pocetna"]]}}]},1,{"c":[{"i":["pise"],"h":"<form style=\"display: flex; flex-direction: column; gap: 24px\">\n<fieldset style=\"margin: 0; padding: 0; border: 0; min-width: 0\">\n<legend style=\"padding: 0 0 10px; font-weight: 500\">Gde si boravio</legend>\n<div style=\"display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px\"></div>\n</fieldset>\n<div role=\"group\" aria-label=\"Ocena\" style=\"display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px\">\n<span style=\"font-weight: 500\">Ocena</span>\n<div style=\"display: flex\"></div>\n</div>\n<div style=\"display: flex; flex-direction: column; gap: 4px\"><label for=\"u-ime\" style=\"font-weight: 500\">Ime</label><input id=\"u-ime\" type=\"text\" required=\"\" maxlength=\"60\" autocomplete=\"given-name\" style=\"box-sizing: border-box; width: 100%; height: 48px; padding: 0; border: 0; border-bottom: 1px solid #5d6b5c; border-radius: 0; background: transparent; color: #24352c\"></div>\n<div style=\"display: flex; flex-direction: column; gap: 8px\"><label for=\"u-tekst\" style=\"font-weight: 500\">Tvoj utisak</label><textarea id=\"u-tekst\" required=\"\" maxlength=\"280\" rows=\"4\" style=\"box-sizing: border-box; width: 100%; padding: 12px; border: 1px solid #5d6b5c; border-radius: 0; background: transparent; color: #24352c; line-height: 1.5; resize: vertical\"></textarea><span style=\"font-size: 15px\">…</span></div>\n<button type=\"button\" class=\"puno\" style=\"min-height: 60px; border: 0; background: #1b3529; color: #f6f0e3; font-weight: 600; cursor: pointer\">Upali svetlo</button>\n</form>","c":[{"e":{"submit":["stani"]},"c":[1,{"c":[3,{"c":[{"f":["kucice"],"h":"<button type=\"button\">…</button>","c":[{"e":{"click":["k","izaberi"]},"a":{"aria-pressed":[["k","on"]],"style":["min-height: 58px; padding: 6px 2px; border: 1px solid #1b3529; background: ",["k","fon"],"; color: ",["k","boja"],"; cursor: pointer; font-family: 'Cormorant Garamond', Garamond, Georgia, serif; font-weight: 600; font-size: 22px; line-height: 1.1"]},"c":[{"t":[["k","ime"]]}]}],"n":1,"as":"k"}]}]},1,{"c":[3,{"c":[{"f":["ocene"],"h":"<button type=\"button\" style=\"width: 48px; height: 48px; padding: 0; border: 0; background: none; cursor: pointer\"><svg aria-hidden=\"true\" width=\"32\" height=\"32\" viewBox=\"0 0 24 24\" style=\"display: block; margin: auto\"><path d=\"M12 1.6l3.2 6.6 7.2 1-5.2 5.1 1.2 7.2L12 18.1l-6.4 3.4 1.2-7.2L1.6 9.2l7.2-1z\" stroke=\"#a8741f\" stroke-width=\"1.2\" stroke-linejoin=\"round\"></path></svg></button>","c":[{"e":{"click":["o","daj"]},"a":{"aria-label":[["o","natpis"]],"aria-pressed":[["o","on"]]},"c":[{"c":[{"a":{"fill":[["o","fon"]]}}]}]}],"n":1,"as":"o"}]}]},1,{"c":[1,{"a":{"value":[["ime"]]},"e":{"input":["naIme"]}}]},1,{"c":[1,{"a":{"value":[["tekst"]]},"e":{"input":["naTekst"]}},{"c":[{"t":[["ostalo"]]}]}]},1,{"e":{"click":["posalji"]}}]}],"n":1},{"i":["gotovo"],"h":"<div role=\"status\" style=\"display: flex; flex-direction: column; align-items: flex-start; gap: 18px\">\n<h3 style=\"margin: 0; font-family: 'Cormorant Garamond', Garamond, Georgia, serif; font-weight: 500; font-size: 46px; line-height: 1; color: #1b3529\">…</h3>\n<p style=\"margin: 0\">Tvoje svetlo gori u krugu. Utisak objavljujemo kad ga pročitamo.</p>\n<a class=\"puno\" href=\"#vrh\" style=\"display: inline-flex; align-items: center; min-height: 54px; padding: 0 26px; background: #1b3529; color: #f6f0e3; font-weight: 600; text-decoration: none\">Vidi svoje svetlo</a>\n</div>","c":[{"c":[1,{"c":[{"t":["Hvala, ",["hvala"]]}]}]}],"n":1}]}]}]}]},1,{"c":[1,{"c":[5,{"a":{"href":[["pocetna"]]}}]}]}]}];
const strana = pokreni(Component, {"pocetna":"index.html"}, DRVO, document.getElementById('sajt'));
strana.componentDidMount && strana.componentDidMount();
