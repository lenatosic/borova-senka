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

const PODACI = [
  { id: 'iglica', ime: 'Iglica', cena: 65, max: 2 },
  { id: 'sisarka', ime: 'Šišarka', cena: 95, max: 4 },
  { id: 'krosnja', ime: 'Krošnja', cena: 135, max: 6 }
];
const MERE = [
  { w: 1.05, H: 1.95, D: 2.0 },
  { w: 1.35, H: 2.5, D: 2.5 },
  { w: 1.7, H: 3.15, D: 3.0 }
];
const GALERIJA = ['Dnevni boravak', 'Spavaća soba', 'Sauna', 'Jutarnja kafa na terasi', 'Kućica u izmaglici'];

// Žičani model kućice. vrsta: 0 krov, 1 lajsne, 2 unutrašnjost, 3 prozor
function zice(n, unutra) {
  const { w, H, D } = MERE[n], L = [];
  const d = (v, a, b, c, e, f, g) => L.push([v, a, b, c, e, f, g]);
  const f = D / 2, z = f - 0.22, sirina = (y) => w * (1 - y / H);
  const seva = 7 + n * 2;
  for (let i = 0; i <= seva; i++) {
    const zz = -f + (D * i) / seva, v = i === 0 || i === seva ? 0 : 1;
    d(v, 0, H, zz, w, 0, zz); d(v, 0, H, zz, -w, 0, zz);
  }
  d(0, 0, H, -f, 0, H, f); d(0, w, 0, -f, w, 0, f); d(0, -w, 0, -f, -w, 0, f); d(0, -w, 0, f, w, 0, f); d(0, -w, 0, -f, w, 0, -f);
  const b = H * 0.46, u = w * 0.42;
  d(3, -sirina(b), b, z, sirina(b), b, z);
  d(3, 0, 0, z, 0, H * 0.94, z); d(3, -u, 0, z, -u, b, z); d(3, u, 0, z, u, b, z);
  const t = f + 0.55 + n * 0.12, q = w * 1.08;
  d(0, -q, 0, f, -q, 0, t); d(0, q, 0, f, q, 0, t); d(0, -q, 0, t, q, 0, t);
  for (let i = 1; i < 4; i++) d(1, -q, 0, f + ((t - f) * i) / 4, q, 0, f + ((t - f) * i) / 4);
  if (!unutra) return L;
  const kutija = (x, y, zz, a, c, e) => {
    const X = [x - a, x + a], Z = [zz - e, zz + e];
    [y, y + c].forEach((yy) => { d(2, X[0], yy, Z[0], X[1], yy, Z[0]); d(2, X[0], yy, Z[1], X[1], yy, Z[1]); d(2, X[0], yy, Z[0], X[0], yy, Z[1]); d(2, X[1], yy, Z[0], X[1], yy, Z[1]); });
    X.forEach((xx) => Z.forEach((zq) => d(2, xx, y, zq, xx, y + c, zq)));
  };
  const pod = (y) => { const s = sirina(y); d(2, -s, y, -f, s, y, -f); d(2, -s, y, 0.1, s, y, 0.1); d(2, -s, y, -f, -s, y, 0.1); d(2, s, y, -f, s, y, 0.1); };
  const krug = (x, y, zz, r, osa) => { for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.2832, c = ((i + 1) / 20) * 6.2832; osa ? d(2, x + Math.cos(a) * r, y + Math.sin(a) * r, zz, x + Math.cos(c) * r, y + Math.sin(c) * r, zz) : d(2, x + Math.cos(a) * r, y, zz + Math.sin(a) * r, x + Math.cos(c) * r, y, zz + Math.sin(c) * r); } };
  const kada = (x, zz, r) => { krug(x, 0, zz, r); krug(x, 0.42, zz, r); krug(x, 0.36, zz, r * 0.86); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832; d(2, x + Math.cos(a) * r, 0, zz + Math.sin(a) * r, x + Math.cos(a) * r, 0.42, zz + Math.sin(a) * r); } };
  if (n === 0) { kutija(-0.15, 0, -0.35, 0.36, 0.22, 0.46); kutija(0.62, 0, 0.35, 0.12, 0.34, 0.12); }
  if (n === 1) { pod(1.12); kutija(0, 1.12, -0.7, 0.36, 0.2, 0.44); kutija(-0.7, 0, -0.2, 0.22, 0.26, 0.5); kutija(0.85, 0, -0.5, 0.14, 0.5, 0.2); kada(w + 0.75, f - 0.1, 0.5); }
  if (n === 2) {
    pod(1.08); pod(2.05);
    kutija(-0.45, 1.08, -0.8, 0.32, 0.2, 0.42); kutija(0.45, 1.08, -0.8, 0.32, 0.2, 0.42); kutija(0, 2.05, -0.8, 0.3, 0.18, 0.4);
    kutija(-0.9, 0, -0.2, 0.24, 0.28, 0.6); kutija(1.1, 0, -0.5, 0.16, 0.6, 0.24);
    kada(w + 0.75, f, 0.52);
    const sx = -w - 0.95;
    krug(sx, 0.55, -0.9, 0.55, 1); krug(sx, 0.55, 0.5, 0.55, 1);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832, x = sx + Math.cos(a) * 0.55, y = 0.55 + Math.sin(a) * 0.55; d(2, x, y, -0.9, x, y, 0.5); }
  }
  return L;
}

const mnozi = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[i * 4 + j] += b[i * 4 + k] * a[k * 4 + j]; return o; };
const perspektiva = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); };
const pogled = (e, c) => {
  let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2]; const l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
  let xx = zz, xz = -zx; const m = Math.hypot(xx, xz); xx /= m; xz /= m;
  const yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;
  return new Float32Array([xx, yx, zx, 0, 0, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]);
};
const teren = (x, z) => 0.35 * Math.sin(x * 0.19 + 1) + 0.3 * Math.sin(z * 0.23 + x * 0.11) + Math.max(0, -z - 16) * 0.17 * (1 + 0.55 * Math.sin(x * 0.13 + 0.6)) - 0.2;
const KUCE = [{ x: 2.5, z: -0.4 }, { x: 5.4, z: -4.2 }, { x: 8.9, z: -7.8 }].map((k) => ({ ...k, y: teren(k.x, k.z) + 0.12 }));
const OKO = [[-1.9, 1.5, 6.2], [-2.3, 1.8, 7.4], [-2.8, 2.2, 9]];

const VS = `attribute vec3 p;attribute vec3 c;attribute vec3 s;uniform mat4 uV,uP;uniform vec3 uL;uniform vec2 uO;uniform float uT,uR,uS,uH,uM;varying vec4 vC;varying float vS;
void main(){vec3 q=p;float k=s.y;
if(k>.5&&k<1.5)q.x+=sin(uT*.8+p.z*.4+p.x*.3)*.014*p.y*p.y*.5;
if(k>2.5&&k<3.5)q+=vec3(sin(uT*.5+s.z*40.)*.9,sin(uT*.7+s.z*70.)*.4,cos(uT*.4+s.z*55.)*.9);
vec4 v=uV*vec4(q,1.);gl_Position=uP*v;gl_Position.xy+=uO*gl_Position.w;
float d=length(v.xyz),r=distance(p.xz,vec2(4.4,-3.));
float on=smoothstep(0.,5.,uR-r);if(k>3.5&&k<4.5)on=1.;
float ring=exp(-pow((r-uS)*.8,2.));
float fog=exp(-d*.019);if(k>3.5&&k<4.5)fog=.8;
float L=k<9.5?1.:(k<10.5?uL.x:(k<11.5?uL.y:uL.z));
vec3 col=c;float a=fog*on;
if(uM<.5){if(k>2.5&&k<3.5)a*=.35+.65*max(0.,sin(uT*1.6+s.z*90.));if(k>9.5)a*=.15+L;
if(k<2.5){col+=vec3(.75,.68,.42)*ring*.8;a*=1.+ring*.8;}a*=smoothstep(1.2,4.5,d);
gl_PointSize=clamp(s.x*uH/d*(1.+ring*.35),1.4,uH*.42);}
else if(uM<1.5){a*=.5+.5*L;}
else{col=k>9.5?mix(vec3(.07,.15,.12),c,L):c;col=mix(vec3(.051,.122,.09),col,fog*1.15);a=on;}
vS=gl_PointSize;vC=vec4(col,clamp(a,0.,1.));}`;
const FS = `precision highp float;varying vec4 vC;varying float vS;uniform float uM;void main(){float a=vC.a;if(uM<.5){float r=length(gl_PointCoord-.5)*2.;a*=vS>26.?pow(max(0.,1.-r),2.2):1.-smoothstep(.45,1.,r);}gl_FragColor=vec4(vC.rgb,a);}`;

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { izbor: 'sisarka', dolazak: '', odlazak: '', gosti: 2, ime: '', telefon: '', poslato: false, meni: false, fokus: 3, sat: 0, slika: 0, mapa: false, bezGL: false, scena: false };
    this.m = [];
    this.oz = [];
    this.svetla = [0, 0, 0];
    this.ugao = [0.6, 0.6, 0.6, 0.6];
    this.mis = [0, 0, 0, 0];
    this.R = {
      uvod: (e) => { this.uvod = e; }, suma: (e) => { this.suma = e; }, vece: (e) => { this.vece = e; }, svici: (e) => { this.svici = e; },
      m0: (e) => { this.m[0] = e; }, m1: (e) => { this.m[1] = e; }, m2: (e) => { this.m[2] = e; }, m3: (e) => { this.m[3] = e; },
      o0: (e) => { this.oz[0] = e; }, o1: (e) => { this.oz[1] = e; }, o2: (e) => { this.oz[2] = e; }
    };
    this.naMis = (e) => { this.mis[0] = (e.clientX / window.innerWidth) * 2 - 1; this.mis[1] = (Math.min(e.clientY, 900) / 900) * 2 - 1; };
    this.nagni = (e) => {
      if (this.miran || e.pointerType === 'touch') return;
      const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5, s = e.currentTarget.style;
      s.setProperty('--ry', x * 9 + 'deg'); s.setProperty('--rx', -y * 7 + 'deg'); s.setProperty('--px', -x * 26 + 'px'); s.setProperty('--py', -y * 20 + 'px');
    };
    this.ispravi = (e) => { ['--rx', '--ry', '--px', '--py'].forEach((p) => e.currentTarget.style.removeProperty(p)); };
    this.okreni = (e) => { const i = this.m.indexOf(e.currentTarget); if (i >= 0) { this.ugao[i] += (e.movementX || 0) * 0.012; this.crtajOdmah = true; } };
    this.probudi = () => { this.budan = performance.now(); };
    this.zice = [0, 1, 2].map((n) => zice(n, true));
  }

  componentDidMount() {
    this.rodjen = this.budan = performance.now();
    ['pointermove', 'pointerdown', 'touchstart'].forEach((n) => window.addEventListener(n, this.probudi, { passive: true }));
    this.mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.miran = this.mq.matches;
    this.naMq = () => { this.miran = this.mq.matches; };
    this.mq.addEventListener && this.mq.addEventListener('change', this.naMq);
    window.addEventListener('pointermove', this.naMis, { passive: true });
    this.kam = null; this.t0 = performance.now(); this.poslednji = 0; this.satOd = 0;
    this.korak = (t) => {
      this.raf = requestAnimationFrame(this.korak);
      if (document.hidden || t - this.poslednji < (window.innerHeight > 2500 ? 48 : 15)) return;
      if (window.innerHeight > 2500 && t - this.budan > 7000) return;
      const dt = Math.min(0.05, (t - this.poslednji) / 1000); this.poslednji = t;
      try { this.crtajSumu(t, dt); if (!this.state.scena && this.pr && (this.miran || this.tGL > 0.9)) this.setState({ scena: true }); } catch (e) { if (!this.pao) { this.pao = true; console.error(e); this.setState({ bezGL: true }); } }
      this.crtajModele(dt); this.crtajSvice(t); this.vreme(t);
    };
    this.raf = requestAnimationFrame(this.korak);
  }

  componentWillUnmount() { ['pointermove', 'pointerdown', 'touchstart'].forEach((n) => window.removeEventListener(n, this.probudi)); 
    cancelAnimationFrame(this.raf);
    window.removeEventListener('pointermove', this.naMis);
    this.mq && this.mq.removeEventListener && this.mq.removeEventListener('change', this.naMq);
    const x = this.gl && this.gl.getExtension('WEBGL_lose_context'); x && x.loseContext();
  }

  vidi(e) { if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight ? r : null; }

  velicina(c, k = 1) {
    const d = Math.min(window.devicePixelRatio || 1, window.innerHeight > 2500 ? 1 : 1.5) * k, w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    return d;
  }

  vreme(t) {
    if (this.miran || this.rucno || !this.vidi(this.vece)) { this.satOd = t; return; }
    if (t - this.satOd > 4200) { this.satOd = t; this.setState({ sat: (this.state.sat + 1) % 4 }); }
  }

  gradi() {
    const c = this.suma, gl = c.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error('webgl');
    this.gl = gl;
    c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.pr = null; this.pao = true; });
    c.addEventListener('webglcontextrestored', () => { this.pao = false; });
    const sh = (v, s) => { const o = gl.createShader(v); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
    let seme = 7; const rnd = () => { seme = (seme * 16807) % 2147483647; return seme / 2147483647; };
    const T = [], N = [], P = [], malo = c.clientWidth < 700 ? 0.6 : 1;
    const v = (A, x, y, z, r, g, b, s, k, q) => A.push(x, y, z, r, g, b, s || 0, k || 0, q || 0);
    // tlo
    for (let i = 0; i < 24000 * malo; i++) {
      const z = 12 - Math.pow(rnd(), 0.8) * 66, x = 4 + (rnd() - 0.5) * (44 + (12 - z) * 1.3), g = 0.3 + rnd() * 0.35;
      v(P, x, teren(x, z) + rnd() * 0.08, z, g * 0.9, g * 1.35, g * 0.95, 0.024 + rnd() * 0.026, 0, rnd());
    }
    // borovi
    const smeta = (x, z) => {
      if (x > -3.2 && x < 13 && z > 3.4) return true;
      for (let i = 0; i < 3; i++) {
        const a = KUCE[i], r = MERE[i].w + 1.5; if (Math.hypot(x - a.x, z - a.z) < r) return true;
        const o = OKO[i], t = Math.max(0, Math.min(1, ((x - a.x) * o[0] + (z - a.z) * o[2]) / (o[0] * o[0] + o[2] * o[2])));
        if (Math.hypot(x - a.x - o[0] * t, z - a.z - o[2] * t) < 1.9) return true;
      }
      return false;
    };
    let stabala = 0;
    for (let i = 0; i < 1500 && stabala < 240 * malo; i++) {
      const z = 9 - Math.pow(rnd(), 0.85) * 50, x = 4 + (rnd() - 0.5) * (34 + (9 - z) * 1.35);
      if (smeta(x, z)) continue;
      stabala++;
      const y0 = teren(x, z), h = 3.4 + rnd() * 3.6, R = h * (0.2 + rnd() * 0.06), n = Math.round((z > -14 ? 620 : 300) * malo), sl = 8 + Math.floor(rnd() * 4), ton = rnd();
      for (let j = 0; j < n; j++) {
        const t = 1 - Math.sqrt(rnd()), fr = (t * sl) % 1, r = R * (1 - t) * (1.08 - fr * 0.62) * (0.55 + 0.45 * Math.sqrt(rnd())), a = rnd() * 6.2832, sv = 0.35 + t * 0.4 + rnd() * 0.3;
        v(P, x + Math.cos(a) * r, y0 + h * (0.13 + t * 0.87) - r * 0.22, z + Math.sin(a) * r, sv * (0.62 + ton * 0.35), sv * 1.28, sv * (0.86 - ton * 0.2), 0.03 + rnd() * 0.03, 1, rnd());
      }
      for (let j = 0; j < 14; j++) v(P, x + (rnd() - 0.5) * 0.1, y0 + rnd() * h * 0.3, z + (rnd() - 0.5) * 0.1, 0.42, 0.33, 0.22, 0.03, 1, rnd());
    }
    // zvezde i svici
    for (let i = 0; i < 420; i++) { const a = rnd() * 6.2832, e = 0.16 + rnd() * 0.9, s = 0.3 + rnd() * 0.6; v(P, 4 + Math.cos(a) * Math.cos(e) * 90, Math.sin(e) * 90, Math.sin(a) * Math.cos(e) * 90, s, s, s * 0.88, 0.1 + rnd() * 0.22, 4, rnd()); }
    for (let i = 0; i < 90; i++) { const x = -5 + rnd() * 20, z = 6 - rnd() * 18; v(P, x, teren(x, z) + 0.4 + rnd() * 1.9, z, 1, 0.8, 0.42, 0.075, 3, rnd()); }
    // kućice
    KUCE.forEach((k, n) => {
      const { w, H, D } = MERE[n], f = D / 2, z = f - 0.22, id = 10 + n;
      const tr = (a, b, c2, col, kk) => [a, b, c2].forEach((q) => v(T, q[0] + k.x, q[1] + k.y, q[2] + k.z, col[0], col[1], col[2], 0, kk));
      const cet = (a, b, c2, d, col, kk) => { tr(a, b, c2, col, kk); tr(a, c2, d, col, kk); };
      const krov = [0.085, 0.165, 0.135], drvo = [0.3, 0.2, 0.12], toplo = [1, 0.74, 0.38];
      cet([0, H, -f], [0, H, f], [w, 0, f], [w, 0, -f], krov); cet([0, H, -f], [0, H, f], [-w, 0, f], [-w, 0, -f], [0.06, 0.13, 0.105]);
      tr([0, H, -f], [w, 0, -f], [-w, 0, -f], krov); tr([0, H, z], [w, 0, z], [-w, 0, z], drvo);
      const b = H * 0.46, s = (y) => w * (1 - y / H), u = w * 0.42, zz = z + 0.012;
      cet([-u, 0.04, zz], [-0.03, 0.04, zz], [-0.03, b - 0.05, zz], [-u, b - 0.05, zz], toplo, id); cet([u, 0.04, zz], [0.03, 0.04, zz], [0.03, b - 0.05, zz], [u, b - 0.05, zz], toplo, id);
      tr([-0.03, b + 0.06, zz], [-0.03, H * 0.9, zz], [-s(b) * 0.82, b + 0.06, zz], toplo, id); tr([0.03, b + 0.06, zz], [0.03, H * 0.9, zz], [s(b) * 0.82, b + 0.06, zz], toplo, id);
      const t = f + 0.55 + n * 0.12, q = w * 1.08;
      cet([-q, 0.02, -f], [q, 0.02, -f], [q, 0.02, t], [-q, 0.02, t], [0.24, 0.17, 0.11]); cet([-q, 0.02, t], [q, 0.02, t], [q, -0.6, t], [-q, -0.6, t], [0.1, 0.1, 0.07]); cet([-q, 0.02, -f], [-q, 0.02, t], [-q, -0.6, t], [-q, -0.6, -f], [0.08, 0.09, 0.065]);
      zice(n, false).forEach((l) => { const o = l[0] === 0 ? [1, 0.93, 0.78] : l[0] === 3 ? [0.35, 0.22, 0.12] : [0.4, 0.55, 0.45]; for (let i = 0; i < 2; i++) v(N, l[1 + i * 3] * 1.004 + k.x, l[2 + i * 3] * 1.004 + 0.012 + k.y, l[3 + i * 3] + (l[0] === 3 ? 0.03 : 0) + k.z, o[0], o[1], o[2], 0, id); });
      for (let i = 0; i < 420; i++) { const r = Math.sqrt(rnd()) * (1.6 + n * 0.5), a = rnd() * 3.1416, x = k.x + Math.cos(a) * r * 1.2, zq = k.z + t + Math.sin(a) * r; v(P, x, teren(x, zq) + 0.03 + rnd() * 0.05, zq, 1, 0.7, 0.34, 0.03, id, rnd()); }
      v(P, k.x, k.y + H * 0.3, k.z + z + 0.35, 0.85, 0.52, 0.2, 3.4 + n * 1.1, id, 0);
    });
    this.buf = [T, N, P].map((A) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(A), gl.STATIC_DRAW); return { b, n: A.length / 9 }; });
    this.U = {}; ['uV', 'uP', 'uL', 'uO', 'uT', 'uR', 'uS', 'uH', 'uM'].forEach((n) => { this.U[n] = gl.getUniformLocation(pr, n); });
    this.A = ['p', 'c', 's'].map((n) => gl.getAttribLocation(pr, n));
    this.pr = pr; this.tGL = 0;
  }

  crtajSumu(t, dt) {
    if (this.pao || !this.suma) return;
    const r = this.vidi(this.uvod); if (!r) return;
    if (!this.pr) this.gradi();
    const gl = this.gl, c = this.suma, d = this.velicina(c, this.kval || 1), asp = c.width / Math.max(1, c.height), uspravno = asp < 0.9;
    // slabiji uređaji: spusti rezoluciju scene ako kadrovi kasne
    this.spori = dt > 0.026 && window.innerHeight < 2500 ? (this.spori || 0) + 1 : Math.max(0, (this.spori || 0) - 1);
    if (this.spori > 24 && (this.kval || 1) > 0.5) { this.kval = (this.kval || 1) - 0.25; this.spori = 0; }
    this.tGL += dt; const T = this.miran ? 6 : this.tGL, F = this.state.fokus, skrol = Math.max(0, Math.min(1, -r.top / r.height));
    const dal = uspravno ? 1.62 : 1; let e, m, o;
    if (F === 3) { e = [2.0 + (uspravno ? 2.4 : 0), 3.1 * (uspravno ? 1.25 : 1), -2.4 + 16.4 * dal]; m = uspravno ? [5.2, 1.2, -4] : [4.6, 1.7, -3]; }
    else { const k = KUCE[F], q = OKO[F], z = uspravno ? 1.35 : 1; e = [k.x + q[0] * z, k.y + q[1] * z, k.z + q[2] * z]; m = [k.x, k.y + MERE[F].H * 0.45, k.z]; }
    o = uspravno ? [0, 0.34] : [0.36, F === 3 ? 0.1 : 0.08];
    if (!this.kam) this.kam = { e: this.miran ? e.slice() : [e[0] - 7, e[1] + 9, e[2] + 9], m: m.slice(), o: o.slice() };
    const K = this.kam, g = this.miran ? 1 : 1 - Math.exp(-dt * 2.8);
    for (let i = 0; i < 3; i++) { K.e[i] += (e[i] - K.e[i]) * g; K.m[i] += (m[i] - K.m[i]) * g; }
    for (let i = 0; i < 2; i++) { K.o[i] += (o[i] - K.o[i]) * g; this.mis[i + 2] += ((this.miran ? 0 : this.mis[i]) - this.mis[i + 2]) * Math.min(1, dt * 3); }
    const nj = this.miran ? 0 : Math.sin(T * 0.22) * 0.35;
    const V = pogled([K.e[0] + this.mis[2] * 1.1 + nj, Math.max(0.6, K.e[1] - this.mis[3] * 0.5 + skrol * 2.4), K.e[2] - skrol * 5], [K.m[0], K.m[1] + skrol * 0.6, K.m[2]]);
    const Pm = perspektiva(0.72, asp, 0.1, 200), U = this.U;
    const iz = PODACI.findIndex((p) => p.id === this.state.izbor);
    for (let i = 0; i < 3; i++) { const cilj = i === iz || i === F ? 1 : F === 3 ? 0.42 : 0.18; this.svetla[i] += (cilj - this.svetla[i]) * (this.miran ? 1 : Math.min(1, dt * 2.6)); }
    gl.viewport(0, 0, c.width, c.height); gl.clearColor(0.051, 0.122, 0.09, 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.pr); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND);
    gl.uniformMatrix4fv(U.uV, false, V); gl.uniformMatrix4fv(U.uP, false, Pm); gl.uniform3fv(U.uL, this.svetla); gl.uniform2fv(U.uO, K.o);
    gl.uniform1f(U.uT, T); gl.uniform1f(U.uR, this.miran ? 200 : 2 + Math.pow(T, 1.7) * 6); gl.uniform1f(U.uS, this.miran ? -99 : ((T * 6.5) % 62)); gl.uniform1f(U.uH, c.height * 1.35);
    [[0, gl.TRIANGLES, 2], [1, gl.LINES, 1], [2, gl.POINTS, 0]].forEach(([i, vrsta, mod]) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buf[i].b);
      this.A.forEach((a, j) => { if (a >= 0) { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 36, j * 12); } });
      gl.uniform1f(U.uM, mod); gl.depthMask(mod === 2); gl.blendFunc(gl.SRC_ALPHA, mod === 2 ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
      gl.drawArrays(vrsta, 0, this.buf[i].n);
    });
    const VP = mnozi(Pm, V), W = c.clientWidth, H = c.clientHeight; this.tacke = [];
    KUCE.forEach((k, i) => {
      const x = k.x, y = k.y + MERE[i].H, z = k.z + MERE[i].D / 2, w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15];
      const sx = ((VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w + K.o[0]) * 0.5 + 0.5, sy = 0.5 - ((VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / w + K.o[1]) * 0.5;
      this.tacke[i] = w > 0 ? [sx * W, sy * H, H / w] : null;
      const el = this.oz[i]; if (!el) return;
      const vid = w > 0 && (F === 3 || F === i) && sy * H > 160;
      el.style.transform = `translate(${(sx * W).toFixed(1)}px,${(sy * H - 80).toFixed(1)}px)`; el.style.opacity = vid ? Math.max(0, Math.min(1, (T - 1.6) * 1.2)) * (1 - skrol * 2) : 0;
    });
  }

  crtajModele(dt) {
    const iz = PODACI.findIndex((p) => p.id === this.state.izbor);
    this.m.forEach((c, i) => {
      if (!c || !this.vidi(c)) return;
      const d = this.velicina(c), n = i === 3 ? iz : i, x = c.getContext('2d'), W = c.width, H = c.height; if (!W) return;
      this.njih = (this.njih || 0) + (this.miran ? 0 : dt * 0.12);
      const a = this.ugao[i] - 0.12 + Math.sin(this.njih * 3 + i * 1.7) * 0.34, ca = Math.cos(a), sa = Math.sin(a), nag = 0.3, cn = Math.cos(nag), sn = Math.sin(nag), px = Math.min(W / 7.5, H / 4.05), cx = W / 2, cy = H * 0.84;
      const pr = (X, Y, Z) => { const u = X * ca + Z * sa, w = -X * sa + Z * ca, y = Y * cn - w * sn, q = w * cn + Y * sn, k = 11 / (11 - q); return [cx + u * px * k, cy - y * px * k, q]; };
      x.clearRect(0, 0, W, H); x.lineCap = 'round';
      [1.9, 2.7, 3.5].forEach((R, j) => { x.beginPath(); for (let s = 0; s <= 60; s++) { const q = (s / 60) * 6.2832, p = pr(Math.cos(q) * R, 0, Math.sin(q) * R); s ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.strokeStyle = 'rgba(169,211,180,' + (0.3 - j * 0.08) + ')'; x.lineWidth = d; x.setLineDash(j === 1 ? [2 * d, 7 * d] : []); x.stroke(); }); x.setLineDash([]);
      const M = MERE[n], z = M.D / 2 - 0.22, lice = [[-M.w, 0, z], [0, M.H, z], [M.w, 0, z]].map((q) => pr(...q));
      x.beginPath(); lice.forEach((p, s) => (s ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.fillStyle = 'rgba(255,196,110,.2)'; x.fill();
      this.zice[n].forEach((l) => {
        const p = pr(l[1], l[2], l[3]), q = pr(l[4], l[5], l[6]), dub = Math.max(0.35, Math.min(1, 0.72 + (p[2] + q[2]) * 0.09));
        x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]);
        x.strokeStyle = l[0] === 0 ? `rgba(246,240,227,${dub})` : l[0] === 1 ? `rgba(169,211,180,${dub * 0.34})` : l[0] === 2 ? `rgba(255,205,130,${dub * 0.85})` : `rgba(246,240,227,${dub * 0.7})`;
        x.lineWidth = (l[0] === 0 ? 1.7 : 1) * d; x.stroke();
      });
    });
  }

  crtajSvice(t) {
    const c = this.svici; if (!c || !this.vidi(c)) return;
    const d = this.velicina(c), x = c.getContext('2d'), W = c.width, H = c.height, T = this.miran ? 8 : t / 1000, jako = [0.12, 0.35, 0.75, 1][this.state.sat];
    this.jako = (this.jako || 0) + (jako - (this.jako || 0)) * 0.05;
    x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 70; i++) {
      const s = Math.sin(i * 91.7) * 0.5 + 0.5, q = Math.sin(i * 47.3 + 2) * 0.5 + 0.5, v = 0.02 + s * 0.03;
      const X = (((s * 7.3 + Math.sin(T * 0.25 + i) * 0.03) % 1) + 1) % 1 * W, Y = (1 - ((q + T * v) % 1)) * H, a = (0.3 + 0.7 * Math.max(0, Math.sin(T * 1.7 + i * 2.1))) * this.jako * 0.9, r = (5 + s * 9) * d;
      const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(255,214,140,${a})`); g.addColorStop(0.25, `rgba(255,170,80,${a * 0.4})`); g.addColorStop(1, 'rgba(255,150,60,0)');
      x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2);
    }
    x.globalCompositeOperation = 'source-over';
  }

  renderVals() {
    const s = this.state, DAN = 86400000;
    const uzmi = (id) => () => {
      const k = PODACI.find((p) => p.id === id);
      this.setState({ izbor: id, gosti: Math.min(this.state.gosti, k.max) });
    };
    const leti = (i) => () => { const k = PODACI[i]; this.setState({ fokus: this.state.fokus === i ? 3 : i, izbor: k.id, gosti: Math.min(this.state.gosti, k.max) }); };
    const kucice = PODACI.map((p) => {
      const on = p.id === s.izbor;
      return { ...p, izabrana: on, izaberi: uzmi(p.id), fon: on ? '#1b3529' : 'transparent', boja: on ? '#f6f0e3' : '#1b3529' };
    });
    const k = PODACI.find((p) => p.id === s.izbor);
    const iso = (t) => new Date(t).toISOString().slice(0, 10);
    const plus = (d, n) => iso(Date.parse(d) + n * DAN);
    const sad = new Date();
    const danas = iso(Date.UTC(sad.getFullYear(), sad.getMonth(), sad.getDate()));
    const noci = s.dolazak && s.odlazak ? Math.round((Date.parse(s.odlazak) - Date.parse(s.dolazak)) / DAN) : 0;
    const rec = noci % 10 === 1 && noci % 100 !== 11 ? 'noć' : 'noći';
    const lep = (d) => d ? d.split('-').reverse().map(Number).join('. ') + '.' : '';
    const ok = noci >= 2;
    const polje = (ime) => (e) => this.setState({ [ime]: e.target.value });
    const G = GALERIJA.length, idi = (i) => this.setState({ slika: ((i % G) + G) % G }), out = {};
    for (let i = 0; i < G; i++) {
      let d = (((i - s.slika) % G) + G) % G; if (d > 2) d -= G; const a = Math.abs(d);
      out['g' + i + 't'] = `translate(-50%, -50%) translateX(${d * 56}%) translateZ(${-a * 300}px) rotateY(${-d * 34}deg)`;
      out['g' + i + 'o'] = a === 0 ? 1 : a === 1 ? 0.85 : 0.4;
      out['g' + i + 'z'] = 5 - a;
      out['g' + i + 'k'] = () => { if (!this.povukao) idi(i); };
    }
    for (let i = 0; i < 4; i++) {
      out['f' + i] = s.fokus === i; out['fb' + i] = s.fokus === i ? '#f6f0e3' : 'transparent'; out['fc' + i] = s.fokus === i ? '#1b3529' : '#f6f0e3';
      out['v' + i] = s.sat === i; out['vo' + i] = s.sat === i ? 1 : 0.8;
      out['sat' + i] = () => { this.rucno = true; this.setState({ sat: i }); };
    }
    const R = this.R;
    return {
      utisci: this.props.utisciLink ?? 'Utisci.dc.html',
      ...out, kucice, danas, platno: s.bezGL ? 'none' : 'block', scenaO: s.scena ? 1 : 0,
      refUvod: R.uvod, refSuma: R.suma, refVece: R.vece, refSvici: R.svici, refM0: R.m0, refM1: R.m1, refM2: R.m2, refM3: R.m3, refO0: R.o0, refO1: R.o1, refO2: R.o2,
      nagni: this.nagni, ispravi: this.ispravi, okreni: this.okreni,
      letiSvuda: () => this.setState({ fokus: 3 }), leti0: leti(0), leti1: leti(1), leti2: leti(2),
      klikSuma: (e) => {
        const r = e.currentTarget.getBoundingClientRect(), z = r.width / (e.currentTarget.clientWidth || r.width), x = (e.clientX - r.left) / z, y = (e.clientY - r.top) / z; let naj = -1, dist = 1e9;
        (this.tacke || []).forEach((p, i) => { if (!p) return; const h = MERE[i].H * p[2] * 1.33, q = Math.hypot(x - p[0], y - p[1] - h * 0.6); if (q < h * 0.75 && q < dist) { dist = q; naj = i; } });
        if (naj >= 0) leti(naj)(); else if (s.fokus !== 3) this.setState({ fokus: 3 });
      },
      vFilter: ['brightness(1.28) saturate(1.05)', 'brightness(1.08) saturate(1.2)', 'brightness(.98) saturate(1)', 'brightness(.86) saturate(.95) contrast(1.05)'][s.sat],
      vZum: ['scale(1.02)', 'scale(1.05)', 'scale(1.08)', 'scale(1.12)'][s.sat],
      vToplo: [0.85, 0.6, 0.1, 0][s.sat], vNoc: [0, 0, 0.15, 0.36][s.sat],
      sLevo: ['0%', '25.5%', '51%', '76.5%'][s.sat], sGore: ['12px', '39px', '89px', '134px'][s.sat], sBoja: ['#ffd98f', '#ffb366', '#ff8a4d', '#e35d33'][s.sat],
      gNazad: () => idi(s.slika - 1), gNapred: () => idi(s.slika + 1), gNatpis: GALERIJA[s.slika],
      gDole: (e) => { this.povX = e.clientX; this.povukao = false; },
      gGore: (e) => { const d = e.clientX - (this.povX ?? e.clientX); if (Math.abs(d) > 40) { this.povukao = true; idi(this.state.slika + (d < 0 ? 1 : -1)); setTimeout(() => { this.povukao = false; }, 60); } },
      mapaRavna: s.mapa, mapaKlik: () => this.setState({ mapa: !s.mapa }), mapaNatpis: s.mapa ? 'Nagni mapu' : 'Ispravi mapu',
      mapaT: s.mapa ? 'rotateX(0deg) rotateZ(0deg) scale(1)' : 'rotateX(50deg) rotateZ(-20deg) scale(.85)', zrakT: s.mapa ? 'rotateX(-60deg) scaleY(.2)' : 'rotateX(-90deg) scaleY(1)', zrakO: s.mapa ? 0 : 1,
      meni: s.meni, meniZatvoren: !s.meni, meniNatpis: s.meni ? 'Zatvori meni' : 'Otvori meni',
      prebaciMeni: () => this.setState({ meni: !this.state.meni }), zatvoriMeni: () => this.setState({ meni: false }),
      uzmiIglicu: uzmi('iglica'), uzmiSisarku: uzmi('sisarka'), uzmiKrosnju: uzmi('krosnja'),
      dolazak: s.dolazak, odlazak: s.odlazak, ime: s.ime, telefon: s.telefon, gosti: s.gosti,
      najranijiOdlazak: plus(s.dolazak || danas, 2),
      naDolazak: (e) => {
        const d = e.target.value;
        const kratko = d && this.state.odlazak && Date.parse(this.state.odlazak) - Date.parse(d) < 2 * DAN;
        this.setState({ dolazak: d, odlazak: kratko ? plus(d, 2) : this.state.odlazak });
      },
      naOdlazak: polje('odlazak'), naIme: polje('ime'), naTelefon: polje('telefon'),
      manje: () => this.setState({ gosti: Math.max(1, this.state.gosti - 1) }),
      vise: () => this.setState({ gosti: Math.min(k.max, this.state.gosti + 1) }),
      najviseTekst: k.ime + ' prima najviše ' + k.max,
      racun: ok ? noci + ' ' + rec + ' × ' + k.cena + ' €' : (noci ? 'Najkraći boravak je 2 noći' : 'Izaberi datume za ukupnu cenu'),
      ukupno: ok ? (noci * k.cena).toLocaleString('de-DE') + ' €' : k.cena + ' € / noć',
      nijePoslato: !s.poslato, poslato: s.poslato,
      posalji: (e) => { e.preventDefault(); if (ok) this.setState({ poslato: true }); },
      klikPosalji: (e) => { const f = e.currentTarget.form; if (ok && (!f || f.reportValidity())) this.setState({ poslato: true }); else if (f) f.reportValidity(); },
      ponovo: () => this.setState({ poslato: false }),
      potvrda: k.ime + ', ' + lep(s.dolazak) + ' – ' + lep(s.odlazak) + ' Broj gostiju: ' + s.gosti + '. Ukupno ' + (noci * k.cena).toLocaleString('de-DE') + ' €.'
    };
  }
}

const DRVO = [{"c":[1,{"r":["refUvod"],"c":[5,{"r":["refSuma"],"e":{"click":["klikSuma"]},"a":{"style":["position: absolute; inset: 0; width: 100%; height: 100%; display: ",["platno"],"; opacity: ",["scenaO"],"; transition: opacity 1.2s ease; touch-action: pan-y"]}},3,{"r":["refO0"]},1,{"r":["refO1"]},1,{"r":["refO2"]},1,{"c":[1,{"c":[3,{"c":[9,{"a":{"href":[["utisci"]]}}]},1,{"a":{"aria-label":[["meniNatpis"]],"aria-expanded":[["meni"]]},"e":{"click":["prebaciMeni"]},"c":[{"i":["meni"],"h":"<svg aria-hidden=\"true\" width=\"26\" height=\"26\" viewBox=\"0 0 26 26\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M5 5 L21 21 M21 5 L5 21\"></path></svg>","c":[],"n":1},{"i":["meniZatvoren"],"h":"<svg aria-hidden=\"true\" width=\"26\" height=\"26\" viewBox=\"0 0 26 26\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 8 H23 M3 18 H23\"></path></svg>","c":[],"n":1}]},{"i":["meni"],"h":"<div class=\"mpanel\" style=\"position: absolute; left: -20px; right: -20px; top: 100%; padding: 0 20px 12px; flex-direction: column; background: #0d1f17\">\n<a href=\"#kucice\" style=\"display: flex; align-items: center; min-height: 52px; border-bottom: 1px solid #3a5a4a; text-decoration: none\">Kućice</a>\n<a href=\"#vece\" style=\"display: flex; align-items: center; min-height: 52px; border-bottom: 1px solid #3a5a4a; text-decoration: none\">Veče kod nas</a>\n<a href=\"#galerija\" style=\"display: flex; align-items: center; min-height: 52px; border-bottom: 1px solid #3a5a4a; text-decoration: none\">Galerija</a>\n<a href=\"#okolina\" style=\"display: flex; align-items: center; min-height: 52px; border-bottom: 1px solid #3a5a4a; text-decoration: none\">Okolina</a>\n<a style=\"display: flex; align-items: center; min-height: 52px; border-bottom: 1px solid #3a5a4a; text-decoration: none\">Utisci</a>\n<a href=\"#rezervacija\" style=\"display: flex; align-items: center; min-height: 52px; text-decoration: none\">Rezervacija</a>\n</div>","c":[{"c":[1,{"e":{"click":["zatvoriMeni"]}},1,{"e":{"click":["zatvoriMeni"]}},1,{"e":{"click":["zatvoriMeni"]}},1,{"e":{"click":["zatvoriMeni"]}},1,{"a":{"href":[["utisci"]]}},1,{"e":{"click":["zatvoriMeni"]}}]}],"n":1}]},1,{"c":[1,{"c":[3,{"c":[3,{"a":{"href":[["utisci"]]}}]}]},1,{"c":[1,{"e":{"click":["letiSvuda"]},"a":{"aria-pressed":[["f3"]],"style":["min-height: 50px; padding: 0 4px; border: 0; background: ",["fb3"],"; color: ",["fc3"],"; font-size: 15px; cursor: pointer"]}},1,{"e":{"click":["leti0"]},"a":{"aria-pressed":[["f0"]],"style":["min-height: 50px; padding: 0 4px; border: 0; border-left: 1px solid rgba(246,240,227,.4); background: ",["fb0"],"; color: ",["fc0"],"; font-size: 15px; cursor: pointer"]}},1,{"e":{"click":["leti1"]},"a":{"aria-pressed":[["f1"]],"style":["min-height: 50px; padding: 0 4px; border: 0; border-left: 1px solid rgba(246,240,227,.4); background: ",["fb1"],"; color: ",["fc1"],"; font-size: 15px; cursor: pointer"]}},1,{"e":{"click":["leti2"]},"a":{"aria-pressed":[["f2"]],"style":["min-height: 50px; padding: 0 4px; border: 0; border-left: 1px solid rgba(246,240,227,.4); background: ",["fb2"],"; color: ",["fc2"],"; font-size: 15px; cursor: pointer"]}}]}]}]}]},1,{"c":[3,{"c":[3,{"c":[1,{"c":[1,{"e":{"pointermove":["nagni"],"pointerleave":["ispravi"]}},1,{"c":[3,{"r":["refM0"],"e":{"pointermove":["okreni"]}},5,{"e":{"click":["uzmiIglicu"]}}]}]},1,{"c":[1,{"e":{"pointermove":["nagni"],"pointerleave":["ispravi"]}},1,{"c":[3,{"r":["refM1"],"e":{"pointermove":["okreni"]}},5,{"e":{"click":["uzmiSisarku"]}}]}]},1,{"c":[1,{"e":{"pointermove":["nagni"],"pointerleave":["ispravi"]}},1,{"c":[3,{"r":["refM2"],"e":{"pointermove":["okreni"]}},5,{"e":{"click":["uzmiKrosnju"]}}]}]}]}]},1,{"r":["refVece"],"c":[1,{"a":{"style":["position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 40%; filter: ",["vFilter"],"; transform: ",["vZum"]]}},1,{"a":{"style":["position: absolute; inset: 0; background: #ff9a4a; mix-blend-mode: soft-light; opacity: ",["vToplo"]]}},1,{"a":{"style":["position: absolute; inset: 0; background: #0b1c33; mix-blend-mode: multiply; opacity: ",["vNoc"]]}},1,{"r":["refSvici"]},3,{"c":[3,{"c":[1,{"c":[3,{"a":{"style":["position: absolute; left: ",["sLevo"],"; top: ",["sGore"],"; width: 30px; height: 30px; margin: -15px 0 0 -2px; border-radius: 50%; background: ",["sBoja"],"; box-shadow: 0 0 50px 14px ",["sBoja"]]}}]},1,{"c":[1,{"a":{"style":["position: relative; line-height: 1.5; opacity: ",["vo0"]]},"c":[1,{"c":[{"e":{"click":["sat0"]},"a":{"aria-pressed":[["v0"]]}}]}]},1,{"a":{"style":["position: relative; line-height: 1.5; opacity: ",["vo1"]]},"c":[1,{"c":[{"e":{"click":["sat1"]},"a":{"aria-pressed":[["v1"]]}}]}]},1,{"a":{"style":["position: relative; line-height: 1.5; opacity: ",["vo2"]]},"c":[1,{"c":[{"e":{"click":["sat2"]},"a":{"aria-pressed":[["v2"]]}}]}]},1,{"a":{"style":["position: relative; line-height: 1.5; opacity: ",["vo3"]]},"c":[1,{"c":[{"e":{"click":["sat3"]},"a":{"aria-pressed":[["v3"]]}}]}]}]}]}]}]},1,{"c":[1,{"c":[3,{"c":[1,{"e":{"click":["gNazad"]}},1,{"e":{"click":["gNapred"]}}]}]},1,{"e":{"pointerdown":["gDole"],"pointerup":["gGore"]},"c":[1,{"e":{"click":["g0k"]},"a":{"style":["position: absolute; left: 50%; top: 50%; width: 740px; height: 500px; object-fit: cover; cursor: pointer; transform: ",["g0t"],"; opacity: ",["g0o"],"; z-index: ",["g0z"]]}},1,{"e":{"click":["g1k"]},"a":{"style":["position: absolute; left: 50%; top: 50%; width: 740px; height: 500px; object-fit: cover; cursor: pointer; transform: ",["g1t"],"; opacity: ",["g1o"],"; z-index: ",["g1z"]]}},1,{"e":{"click":["g2k"]},"a":{"style":["position: absolute; left: 50%; top: 50%; width: 740px; height: 500px; object-fit: cover; cursor: pointer; transform: ",["g2t"],"; opacity: ",["g2o"],"; z-index: ",["g2z"]]}},1,{"e":{"click":["g3k"]},"a":{"style":["position: absolute; left: 50%; top: 50%; width: 740px; height: 500px; object-fit: cover; cursor: pointer; transform: ",["g3t"],"; opacity: ",["g3o"],"; z-index: ",["g3z"]]}},1,{"e":{"click":["g4k"]},"a":{"style":["position: absolute; left: 50%; top: 50%; width: 740px; height: 500px; object-fit: cover; cursor: pointer; transform: ",["g4t"],"; opacity: ",["g4o"],"; z-index: ",["g4z"]]}}]},1,{"c":[{"t":[["gNatpis"]]}]}]},1,{"c":[1,{"c":[3,{"c":[1,{"c":[1,{"a":{"style":["position: relative; transform-style: preserve-3d; transform: ",["mapaT"]]},"c":[9,{"a":{"style":["position: absolute; left: 50.1%; bottom: 57.2%; width: 3px; height: 150px; margin-left: -1px; background: linear-gradient(0deg, #1b3529, rgba(27,53,41,0)); transform-origin: 50% 100%; opacity: ",["zrakO"],"; transform: ",["zrakT"]]}}]}]},1,{"c":[1,{"e":{"click":["mapaKlik"]},"a":{"aria-pressed":[["mapaRavna"]]},"c":[{"t":[["mapaNatpis"]]}]}]}]}]}]},1,{"c":[1,{"c":[1,{"c":[5,{"r":["refM3"],"e":{"pointermove":["okreni"]}}]},1,{"c":[{"i":["nijePoslato"],"h":"<form class=\"s-forma\" style=\"display: flex; flex-direction: column; gap: 26px\">\n<fieldset style=\"margin: 0; padding: 0; border: 0; min-width: 0\">\n<legend style=\"padding: 0 0 10px; font-weight: 500\">Kućica</legend>\n<div style=\"display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px\"></div>\n</fieldset>\n<div style=\"display: grid; grid-template-columns: repeat(auto-fit, minmax(min(190px, 100%), 1fr)); gap: 24px 20px\">\n<div style=\"display: flex; flex-direction: column; gap: 4px; min-width: 0\"><label for=\"dolazak\" style=\"font-weight: 500\">Dolazak</label><input id=\"dolazak\" type=\"date\" required=\"\" style=\"box-sizing: border-box; width: 100%; height: 48px; padding: 0; border: 0; border-bottom: 1px solid #5d6b5c; border-radius: 0; background: transparent; color: #24352c\"></div>\n<div style=\"display: flex; flex-direction: column; gap: 4px; min-width: 0\"><label for=\"odlazak\" style=\"font-weight: 500\">Odlazak</label><input id=\"odlazak\" type=\"date\" required=\"\" style=\"box-sizing: border-box; width: 100%; height: 48px; padding: 0; border: 0; border-bottom: 1px solid #5d6b5c; border-radius: 0; background: transparent; color: #24352c\"></div>\n<div style=\"display: flex; flex-direction: column; gap: 4px; min-width: 0\"><label for=\"ime\" style=\"font-weight: 500\">Ime i prezime</label><input id=\"ime\" type=\"text\" required=\"\" autocomplete=\"name\" style=\"box-sizing: border-box; width: 100%; height: 48px; padding: 0; border: 0; border-bottom: 1px solid #5d6b5c; border-radius: 0; background: transparent; color: #24352c\"></div>\n<div style=\"display: flex; flex-direction: column; gap: 4px; min-width: 0\"><label for=\"telefon\" style=\"font-weight: 500\">Telefon</label><input id=\"telefon\" type=\"tel\" required=\"\" autocomplete=\"tel\" style=\"box-sizing: border-box; width: 100%; height: 48px; padding: 0; border: 0; border-bottom: 1px solid #5d6b5c; border-radius: 0; background: transparent; color: #24352c\"></div>\n</div>\n<div style=\"display: flex; align-items: center; justify-content: space-between; gap: 16px\">\n<span id=\"gosti-natpis\"><span style=\"font-weight: 500\">Broj gostiju</span><br><span style=\"font-size: 16px\">…</span></span>\n<div role=\"group\" aria-labelledby=\"gosti-natpis\" style=\"display: flex; align-items: center; gap: 6px\">\n<button type=\"button\" aria-label=\"Manje gostiju\" style=\"width: 46px; height: 46px; border: 1px solid #1b3529; border-radius: 0; background: none; color: #1b3529; font-size: 22px; line-height: 1; cursor: pointer\">−</button>\n<output aria-live=\"polite\" style=\"width: 44px; text-align: center; font-weight: 600; font-size: 20px\">…</output>\n<button type=\"button\" aria-label=\"Više gostiju\" style=\"width: 46px; height: 46px; border: 1px solid #1b3529; border-radius: 0; background: none; color: #1b3529; font-size: 22px; line-height: 1; cursor: pointer\">+</button>\n</div>\n</div>\n<div aria-live=\"polite\" style=\"display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 20px; padding-top: 24px; border-top: 1px solid #b9ab8a\">\n<span>…</span><strong style=\"font-family: 'Cormorant Garamond', Garamond, Georgia, serif; font-weight: 600; font-size: 44px; line-height: 1; color: #1b3529\">…</strong>\n</div>\n<button type=\"button\" class=\"puno\" style=\"min-height: 60px; border: 0; border-radius: 0; background: #1b3529; color: #f6f0e3; font-weight: 600; cursor: pointer\">Pošalji upit</button>\n</form>","c":[{"e":{"submit":["posalji"]},"c":[1,{"c":[3,{"c":[{"f":["kucice"],"h":"<button type=\"button\"><span class=\"kime\" style=\"display: block; font-family: 'Cormorant Garamond', Garamond, Georgia, serif; font-weight: 600; font-size: 24px; line-height: 1.1\">…</span>…</button>","c":[{"e":{"click":["k","izaberi"]},"a":{"aria-pressed":[["k","izabrana"]],"style":["min-height: 76px; padding: 8px 4px; border: 1px solid #1b3529; border-radius: 0; background: ",["k","fon"],"; color: ",["k","boja"],"; cursor: pointer; line-height: 1.3"]},"c":[{"c":[{"t":[["k","ime"]]}]},{"t":[["k","cena"]," €"]}]}],"n":1,"as":"k"}]}]},1,{"c":[1,{"c":[1,{"a":{"min":[["danas"]],"value":[["dolazak"]]},"e":{"input":["naDolazak"]}}]},1,{"c":[1,{"a":{"min":[["najranijiOdlazak"]],"value":[["odlazak"]]},"e":{"input":["naOdlazak"]}}]},1,{"c":[1,{"a":{"value":[["ime"]]},"e":{"input":["naIme"]}}]},1,{"c":[1,{"a":{"value":[["telefon"]]},"e":{"input":["naTelefon"]}}]}]},1,{"c":[1,{"c":[2,{"c":[{"t":[["najviseTekst"]]}]}]},1,{"c":[1,{"e":{"click":["manje"]}},1,{"c":[{"t":[["gosti"]]}]},1,{"e":{"click":["vise"]}}]}]},1,{"c":[1,{"c":[{"t":[["racun"]]}]},{"c":[{"t":[["ukupno"]]}]}]},1,{"e":{"click":["klikPosalji"]}}]}],"n":1},{"i":["poslato"],"h":"<div role=\"status\" style=\"display: flex; flex-direction: column; align-items: flex-start; gap: 18px\">\n<h3 style=\"margin: 0; font-family: 'Cormorant Garamond', Garamond, Georgia, serif; font-weight: 500; font-size: 46px; line-height: 1; color: #1b3529\">Upit je poslat</h3>\n<p style=\"margin: 0\">…</p>\n<p style=\"margin: 0\">Javljamo se telefonom u roku od jednog dana.</p>\n<button type=\"button\" style=\"min-height: 50px; padding: 0 24px; border: 1px solid #1b3529; border-radius: 0; background: none; color: #1b3529; font-weight: 500; cursor: pointer\">Izmeni upit</button>\n</div>","c":[{"c":[3,{"c":[{"t":[["potvrda"]]}]},3,{"e":{"click":["ponovo"]}}]}],"n":1}]}]}]}]},1,{"c":[1,{"c":[5,{"a":{"href":[["utisci"]]}}]}]}]}];
const strana = pokreni(Component, {"utisciLink":"utisci.html"}, DRVO, document.getElementById('sajt'));
strana.componentDidMount && strana.componentDidMount();
