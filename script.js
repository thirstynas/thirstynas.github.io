// Burn gradient dan objek olahraga dibuat dari kode, tanpa file gambar.
const css = getComputedStyle(document.documentElement);
const rgb = (name) => css.getPropertyValue(name).trim().match(/[0-9a-f]{2}/gi).map((h) => parseInt(h, 16));
const BURN = [1, 2, "mid", 3, 4].map((i) => rgb("--burn-" + i));
const RIM = BURN[3], RIM2 = BURN[1];

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const layer = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };

// 0..1 -> transparan, ungu tua, ungu, biru, dusty neon, terang
function heat(v, out, i) {
  v = clamp(v);
  const p = v * (BURN.length - 1), k = Math.min(BURN.length - 2, Math.floor(p)), f = p - k;
  for (let c = 0; c < 3; c++) out[i + c] = BURN[k][c] + (BURN[k + 1][c] - BURN[k][c]) * f;
  out[i + 3] = 255 * smooth(0, 0.42, v);
}

// Butiran film dan garis cetak halus supaya gradient tidak terlalu mulus
function grain(ctx, w, h, amount) {
  const n = layer(220, 220), g = n.getContext("2d"), d = g.createImageData(220, 220);
  for (let i = 0; i < d.data.length; i += 4) {
    d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = amount;
  }
  g.putImageData(d, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  ctx.fillStyle = ctx.createPattern(n, "repeat"); ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgb(0 0 0 / .07)";
  for (let x = 0; x < w; x += 6) ctx.fillRect(x, 0, 1, h);
  for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 1);
  ctx.restore();
}

// Pita cahaya: x,y pusat; a arah; near/far lebar kedua sisi; len panjang; p kuat
const burns = {
  hero: { w: 1600, h: 1000, fade: [0, 0.42], s: [
    { x: 1.52, y: 0.62, a: -1.02, near: 0.1, far: 0.34, len: 0.75, p: 1.05, bend: 0.35 },
    { x: 0.2, y: 1.12, a: 0.12, near: 0.12, far: 0.16, len: 0.5, p: 0.5, bend: 0 } ] },
  board: { w: 1200, h: 1500, fade: [0.12, 0.2], s: [
    { x: 0.82, y: 1.02, a: -0.62, near: 0.13, far: 0.24, len: 0.6, p: 0.95, bend: 0.25 },
    { x: -0.02, y: 0.2, a: 1.4, near: 0.08, far: 0.1, len: 0.3, p: 0.42, bend: 0 } ] },
  galeri: { w: 1600, h: 1000, fade: [0, 0.45], s: [{ x: 1.62, y: -0.02, a: 0.75, near: 0.16, far: 0.2, len: 0.5, p: 0.95, bend: 0.2 }] },
  contact: { w: 1600, h: 1000, fade: [0.5, 0.3], s: [{ x: 0.8, y: 0.74, a: -0.1, near: 0.18, far: 0.2, len: 0.62, p: 1.05, bend: 0.12 }] },
};
function burnField(streaks, u, v) {
  let sum = 0;
  for (const s of streaks) {
    const dx = u - s.x, dy = v - s.y, c = Math.cos(s.a), q = Math.sin(s.a);
    const along = dx * c + dy * q;
    let off = -dx * q + dy * c - s.bend * along * along + 0.025 * Math.sin(along * 7 + s.x * 9);
    off /= off < 0 ? s.far : s.near;
    sum += s.p * Math.exp(-off * off) * Math.exp(-((along / s.len) ** 2));
  }
  return sum;
}
// fade: burn mendingin (bukan sekadar transparan) di tepi atas dan bawah
function paintBurn(ctx, w, h, streaks, fade = [0, 0]) {
  const cool = (v) => (fade[0] ? smooth(0, fade[0], v) : 1) * (fade[1] ? smooth(0, fade[1], 1 - v) : 1);
  const sw = Math.round(w / 5), sh = Math.round(h / 5), c = layer(sw, sh), g = c.getContext("2d"), d = g.createImageData(sw, sh);
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) heat(burnField(streaks, x / sh, y / sh) * cool(y / sh), d.data, (y * sw + x) * 4);
  g.putImageData(d, 0, 0);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(c, 0, 0, w, h);
}

// Bentuk logo TN (dari logo.svg), dipakai di belakang foto
const LOGO = new Path2D("M265.35 53.09l-24.44 42.34 -17.9 -42.34 -29.41 0c-8.22,0 -15.28,4.08 -19.39,11.2l-66.87 115.82 42.34 0 24.44 -42.34 24.45 -42.34 0 0 17.9 42.34 -24.45 42.34 29.41 0c8.22,0 15.28,-4.08 19.39,-11.2l66.87 -115.82 -42.34 0zm-214.49 127.02l45.89 0 24.44 -42.34 -42.34 0 20.83 -36.07 -10.85 -6.27 14.47 0 42.34 0 24.44 -42.34 -42.34 0 24.44 -42.34 -29.41 0c-8.22,0 -15.28,4.08 -19.39,11.2l-17.98 31.14 -29.41 0c-8.22,0 -15.28,4.08 -19.39,11.2l-17.98 31.14 42.34 0 -29.5 51.09c-4.11,7.12 -4.11,15.27 0,22.39 4.11,7.12 11.17,11.2 19.39,11.2z");

// Angka atau logo raksasa yang bergerak kabur
function paintNumber(ctx, w, h, text, o) {
  const k = 4, sw = Math.round(w / k), sh = Math.round(h / k), c = layer(sw, sh), g = c.getContext("2d", { willReadFrequently: true });
  g.font = `800 ${o.size * sh}px "Scoutie Sans", "Arial Black", sans-serif`;
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff";
  const steps = 44, blur = o.blur * sh;
  g.globalCompositeOperation = "lighter"; g.globalAlpha = 1 / steps;
  for (let i = 0; i < steps; i++) {
    const t = (i / (steps - 1)) ** 1.7;
    const x = o.x * sw - Math.cos(o.a) * blur * t, y = o.y * sh - Math.sin(o.a) * blur * t;
    if (o.logo) {
      const z = (o.size * sw) / 289;
      g.setTransform(z, 0, 0, z, x - 163.2 * z, y - 95.5 * z); g.fill(LOGO, "evenodd"); g.resetTransform();
    } else g.fillText(text, x, y);
  }
  const d = g.getImageData(0, 0, sw, sh);
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
    const i = (y * sw + x) * 4, a = d.data[i + 3] / 255;
    const glow = 0.5 + 0.55 * smooth(0.1, 0.95, o.flip ? 1 - y / sh : y / sh) + 0.12 * Math.sin((x / sw) * 9 + y / sh * 5);
    heat(a * glow * o.p, d.data, i);
  }
  g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  g.putImageData(d, 0, 0);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(c, 0, 0, w, h);
}

// --- Bola: permukaan dihitung per piksel ---
const PHI = (1 + Math.sqrt(5)) / 2;
const PENTA = [], HEXA = [];
for (const a of [-1, 1]) for (const b of [-PHI, PHI]) PENTA.push([0, a, b], [a, b, 0], [b, 0, a]);
PENTA.forEach((v, i) => (PENTA[i] = norm(v)));
for (const a of [-1, 1]) for (const b of [-1, 1]) {
  for (const c of [-1, 1]) HEXA.push([a, b, c]);
  HEXA.push([0, a / PHI, b * PHI], [a / PHI, b * PHI, 0], [a * PHI, 0, b / PHI]);
}
HEXA.forEach((v, i) => (HEXA[i] = norm(v)));

// Tiap bola mengembalikan [terang permukaan, jarak ke jahitan]
const skins = {
  basket(x, y, z) {
    const arc = Math.abs(Math.abs(x) - (0.44 + 0.5 * y * y)) / Math.sqrt(1 + y * y);
    return [0.5, Math.min(Math.abs(x), Math.abs(y), arc) / 0.02];
  },
  sepakbola(x, y, z) {
    let a = -9, b = -9, dark = false;
    const test = (list, dist, isP) => {
      for (const n of list) {
        const d = (n[0] * x + n[1] * y + n[2] * z) / dist;
        if (d > a) { b = a; a = d; dark = isP; } else if (d > b) b = d;
      }
    };
    test(PENTA, 2.327, true); test(HEXA, 2.267, false);
    return [dark ? 0.07 : 0.86, (a - b) / 0.0052];
  },
  tenis(x, y, z) {
    const f = z - 1.35 * (x * x - y * y);
    return [0.72, Math.abs(f) / Math.sqrt(1 + 7.3 * (x * x + y * y)) / 0.035];
  },
  voli(x, y, z) {
    const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z), q = 4 / Math.PI;
    let s, t, f;
    if (ax >= ay && ax >= az) { s = Math.atan(y / ax) * q; t = Math.atan(z / ax) * q; f = 0; }
    else if (ay >= az) { s = Math.atan(z / ay) * q; t = Math.atan(x / ay) * q; f = 1; }
    else { s = Math.atan(x / az) * q; t = Math.atan(y / az) * q; f = 2; }
    const edge = Math.min(1 - Math.abs(s), 1 - Math.abs(t), Math.abs(Math.abs(s) - 1 / 3));
    return [Math.abs(s) < 1 / 3 ? 0.36 : 0.84, edge / 0.022];
  },
};

function makeBall(type, r, rot) {
  const size = Math.ceil(r * 2) + 4, c = layer(size, size), g = c.getContext("2d"), d = g.createImageData(size, size);
  const [ca, sa, cb, sb, cc, sc] = rot.flatMap((a) => [Math.cos(a), Math.sin(a)]);
  const key = norm([-0.55, -0.62, 0.56]), rim = norm([0.8, 0.42, -0.28]), rim2 = norm([0.1, 0.95, -0.25]), half = norm([key[0], key[1], key[2] + 1]);
  const skin = skins[type], m = size / 2;
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    const x = (px + 0.5 - m) / r, y = (py + 0.5 - m) / r, rr = x * x + y * y;
    if (rr > 1.02) continue;
    const z = Math.sqrt(Math.max(0, 1 - rr));
    // putar titik ke koordinat bola
    let X = x * ca - y * sa, Y = x * sa + y * ca, Z = z;
    let t = Y * cb - Z * sb; Z = Y * sb + Z * cb; Y = t;
    t = X * cc + Z * sc; Z = -X * sc + Z * cc; X = t;
    let [tone, seam] = skin(X, Y, Z);
    const groove = smooth(0.45, 1.15, seam);
    let nx = x, ny = y, nz = z, rough = 1;
    if (type === "basket") {
      const k = 215, wob = 1.6 * Math.sin(17 * X + 11 * Z) + 1.6 * Math.sin(19 * Y - 13 * X), p = Math.cos(k * X + wob) * Math.cos(k * Y - wob) + 0.6 * Math.cos(k * Z + wob);
      nx += 0.075 * Math.sin(k * X + wob) * groove; ny += 0.075 * Math.sin(k * Y - wob) * groove; rough = 0.9 + 0.09 * p + Math.random() * 0.1;
    } else if (type === "tenis") {
      rough = 0.72 + Math.random() * 0.5; nx += (Math.random() - 0.5) * 0.5; ny += (Math.random() - 0.5) * 0.5;
    } else rough = 0.97 + Math.random() * 0.05;
    const shoulder = smooth(0.9, 2.6, seam);
    tone = type === "tenis" ? (groove < 0.5 ? 1 : tone * rough) : tone * rough * (0.14 + 0.86 * groove) * (0.8 + 0.2 * shoulder);
    const diff = Math.max(0, nx * key[0] + ny * key[1] + nz * key[2]);
    const shine = type === "tenis" ? 0 : Math.pow(Math.max(0, nx * half[0] + ny * half[1] + nz * half[2]), 26) * 0.42 * groove * (0.15 + tone);
    // kontras tinggi, tanpa warna
    let v = tone * (0.035 + 1.22 * Math.pow(diff, 1.35)) + shine;
    v = 255 * clamp(v / (0.82 + 0.3 * v));
    // cahaya burn cuma di tepi
    const fres = Math.pow(1 - nz * 0.96, 2.1);
    const e1 = fres * smooth(0, 0.75, nx * rim[0] + ny * rim[1] + nz * rim[2]) * 1.5 * (0.35 + 0.65 * groove);
    const e2 = fres * smooth(0, 0.8, nx * rim2[0] + ny * rim2[1] + nz * rim2[2]) * 0.9 * (0.35 + 0.65 * groove);
    const i = (py * size + px) * 4;
    for (let k = 0; k < 3; k++) d.data[i + k] = Math.min(255, v + RIM[k] * e1 + RIM2[k] * e2);
    d.data[i + 3] = 255 * clamp((1 - Math.sqrt(rr)) * r + 0.5);
  }
  g.putImageData(d, 0, 0);
  return c;
}

function paintBall(ctx, type, o) {
  const ball = makeBall(type, o.r, o.rot), m = ball.width / 2;
  const n = 46;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = n; i > 0; i--) {
    const t = i / n;
    ctx.globalAlpha = 0.05 * (1 - t) ** 1.3;
    ctx.drawImage(ball, o.x - m - Math.cos(o.a) * o.trail * t, o.y - m - Math.sin(o.a) * o.trail * t);
  }
  ctx.restore();
  ctx.drawImage(ball, o.x - m, o.y - m);
}

// Lantai: tikungan lintasan lari atau lapangan bola
function paintFloor(ctx, w, h, kind) {
  const d = ctx.getImageData(0, 0, w, h), a = d.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const depth = y / h - 0.4;
    if (depth <= 0.002) continue;
    const Z = 0.36 / depth, X = (x / w - 0.5) * Z * 1.35 * (w / h) / 0.8;
    const px = 0.0021 * Z * Z + 0.004;
    let line, base;
    if (kind === "lintasan") {
      const lane = (Math.hypot(X + 4.6, Z * 0.95) - 3.2) * 2.1, inside = lane > -0.05 && lane < 8.05;
      line = inside ? 1 - smooth(0.035, 0.035 + px * 2, Math.abs(lane - Math.round(lane))) : 0;
      base = inside ? 52 + Math.random() * 34 : 20 + Math.random() * 12;
    } else {
      const c = Z - 1.55, R = Math.hypot(X, c);
      const near = Math.min(Math.abs(R - 0.78), Math.abs(c) * 0.9, Math.max(0, R - 0.05));
      line = 1 - smooth(0.022, 0.022 + px * 2.2, near);
      base = (Math.floor(X * 1.6 + 50) % 2 ? 58 : 36) + Math.random() * 40;
    }
    const fog = smooth(0, 0.16, depth);
    const light = 0.3 + 0.9 * Math.exp(-(((x / w - 0.4) / 0.36) ** 2)) * smooth(0, 0.35, depth);
    const v = base * light + line * 225 * light;
    const i = (y * w + x) * 4;
    for (let k = 0; k < 3; k++) a[i + k] = a[i + k] * (1 - fog * 0.93) + v * fog;
    a[i + 3] = 255;
  }
  ctx.putImageData(d, 0, 0);
}

// Foto tanpa latar -> hitam putih kontras, dengan pantulan cahaya burn
function paintPhoto(ctx, w, h, img) {
  const s = Math.min((w * 1.08) / img.width, (h * 0.94) / img.height), iw = img.width * s, ih = img.height * s;
  const c = layer(w, h), g = c.getContext("2d"), put = () => g.drawImage(img, (w - iw) / 2, h - ih, iw, ih);
  put();
  g.globalCompositeOperation = "saturation"; g.fillStyle = "#808080"; g.fillRect(0, 0, w, h);
  // kontras lebih tegas, bentuk wajah tetap
  const copy = layer(w, h); copy.getContext("2d").drawImage(c, 0, 0);
  g.globalCompositeOperation = "overlay"; g.globalAlpha = 0.75; g.drawImage(copy, 0, 0);
  g.globalCompositeOperation = "screen"; g.globalAlpha = 0.32; g.drawImage(copy, 0, 0); g.globalAlpha = 1;
  const glow = g.createLinearGradient(w * 0.35, h * 0.3, w, h);
  glow.addColorStop(0.35, "rgb(0 0 0 / 0)"); glow.addColorStop(1, `rgba(${RIM},.75)`);
  g.globalCompositeOperation = "soft-light"; g.fillStyle = glow; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = "destination-in"; put();
  ctx.drawImage(c, 0, 0);
}
const posters = {
  foto: { no: { logo: true, x: 0.54, y: 0.235, size: 0.74, a: -0.4, blur: 0.08, p: 1.02 }, type: "sepakbola", ball: { x: 0.5, y: 0.71, r: 0.31, rot: [0.5, 0.35, 0.3], a: -0.9, trail: 0.7 },
    burn: [{ x: 0.85, y: 0.98, a: -0.7, near: 0.08, far: 0.14, len: 0.4, p: 0.8, bend: 0.2 }] },
  lapangan: { no: { x: 0.5, y: 0.22, size: 0.56, a: 0.1, blur: 0.09, p: 1.1 }, floor: "lapangan",
    burn: [{ x: 0.2, y: 0.38, a: 0, near: 0.06, far: 0.16, len: 0.5, p: 0.6, bend: 0 }] },
  sepakbola: { no: { x: 0.52, y: 0.5, size: 0.98, a: -0.5, blur: 0.17, p: 1.02 }, ball: { x: 0.53, y: 0.47, r: 0.27, rot: [0.5, 0.35, 0.3], a: -0.62, trail: 0.62 },
    burn: [{ x: 0.86, y: 0.98, a: -0.7, near: 0.07, far: 0.13, len: 0.35, p: 0.8, bend: 0.2 }] },
  basket: { no: { x: 0.44, y: 0.44, size: 1.02, a: 0.2, blur: 0.15, p: 1, flip: true }, ball: { x: 0.74, y: 0.74, r: 0.47, rot: [-0.45, 0.5, 0.65], a: 0.9, trail: 0.4 },
    burn: [{ x: 0.0, y: 0.1, a: -0.8, near: 0.12, far: 0.1, len: 0.4, p: 0.75, bend: 0.2 }] },
  tenis: { no: { x: 0.44, y: 0.52, size: 1.05, a: 0.25, blur: 0.13, p: 0.98 }, ball: { x: 0.62, y: 0.36, r: 0.2, rot: [0.6, 0.9, 0.4], a: -0.95, trail: 0.95 },
    burn: [{ x: 0.0, y: 0.98, a: 0.6, near: 0.08, far: 0.14, len: 0.36, p: 0.85, bend: 0 }] },
  lintasan: { no: { x: 0.54, y: 0.25, size: 0.6, a: 0.1, blur: 0.09, p: 1.1 }, floor: "lintasan",
    burn: [{ x: 0.8, y: 0.38, a: 0, near: 0.06, far: 0.16, len: 0.5, p: 0.6, bend: 0 }] },
  voli: { no: { x: 0.55, y: 0.5, size: 1.02, a: 0.55, blur: 0.17, p: 1, flip: true }, ball: { x: 0.38, y: 0.62, r: 0.28, rot: [0.5, 0.55, 0.6], a: 2.3, trail: 0.7 },
    burn: [{ x: 0.82, y: 0.04, a: 0.5, near: 0.1, far: 0.1, len: 0.4, p: 0.8, bend: 0 }] },
};

async function drawPoster(canvas) {
  const o = posters[canvas.dataset.poster], tall = canvas.dataset.poster === "foto";
  const w = (canvas.width = tall ? 880 : 960), h = (canvas.height = tall ? 1100 : 720);
  let photo = null;
  if (canvas.dataset.photo) {
    photo = new Image(); photo.src = canvas.dataset.photo;
    await photo.decode().catch(() => { photo = null; });
  }
  const ctx = canvas.getContext("2d"), bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#1d1e24"); bg.addColorStop(1, "#0e0f12");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  paintBurn(ctx, w, h, o.burn);
  paintNumber(ctx, w, h, canvas.dataset.no, o.no);
  if (o.floor) paintFloor(ctx, w, h, o.floor);
  if (photo) paintPhoto(ctx, w, h, photo);
  else if (o.ball) paintBall(ctx, o.type || canvas.dataset.poster, { ...o.ball, x: o.ball.x * w, y: o.ball.y * h, r: o.ball.r * w, trail: o.ball.trail * w });
  grain(ctx, w, h, 16);
}
// Nama yang panjang otomatis mengecil supaya muat selebar layar
function fitName() {
  const el = document.querySelector(".hero .last");
  if (!el) return;
  el.style.fontSize = ""; el.style.width = "max-content";
  const ratio = el.parentElement.clientWidth / el.offsetWidth;
  if (ratio < 1) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) * ratio * 0.985 + "px";
}
addEventListener("resize", fitName);

async function start() {
  // angka memakai font halaman, jadi tunggu sebentar sampai siap
  await Promise.race([
    Promise.all([document.fonts.load('800 100px "Scoutie Sans"', "0123456789"), document.fonts.load('900 100px "Anybody"', "NASRUL")]).catch(() => {}),
    new Promise((r) => setTimeout(r, 2500)),
  ]);
  fitName();
  document.querySelectorAll("canvas[data-burn]").forEach((el) => {
    const b = burns[el.dataset.burn];
    el.width = b.w; el.height = b.h;
    const ctx = el.getContext("2d");
    paintBurn(ctx, b.w, b.h, b.s, b.fade);
    grain(ctx, b.w, b.h, 16);
  });
  // poster digambar satu per satu saat hampir terlihat
  const seen = new IntersectionObserver((items) => items.forEach((it) => {
    if (it.isIntersecting) { seen.unobserve(it.target); drawPoster(it.target); }
  }), { rootMargin: "600px" });
  document.querySelectorAll("canvas[data-poster]").forEach((el) => seen.observe(el));
}
start();

// Menu di layar kecil (halaman galeri tidak punya menu)
const menu = document.querySelector(".menu"), links = document.querySelector(".nav nav");
if (menu) {
  const toggle = (open) => { links.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); };
  menu.addEventListener("click", () => toggle(!links.classList.contains("open")));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) toggle(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") toggle(false); });
}
