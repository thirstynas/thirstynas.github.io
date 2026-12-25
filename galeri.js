// T("teks Indonesia", "English text") memilih teks sesuai bahasa (lihat bahasa.js).
// TAMBAH KARYA: simpan gambar di folder karya/<klien>/, lalu daftarkan di sini.
// Galeri biasa:  gambar: [["nama-file.jpg", "Deskripsi gambar", "Caption (boleh kosong)"]]
// Gaya produk:   desain: [{ id, nama, jenis, poster, info, gambar: [["file", "Deskripsi", "Label"]] }]
//                poster jadi thumbnail, gambar tampil di halaman produknya.
const jersey = (id, nama, ciri, look) => ({
  id, nama, jenis: T("Desain Pakaian Olahraga Rajut", "Knit Sport Shirt Design"), poster: `${id}-poster.webp`,
  info: [[T("Seri", "Series"), T("Pakaian Olahraga Rajut Kerah Bulat", "Knitted Crewneck Sport Shirt Series")], [T("Tahun", "Year"), "2026"], [T("Tampilan", "Views"), T("3D Depan, 2D Depan, 2D Belakang", "3D Front, 2D Front, 2D Back")]],
  gambar: [
    [`${id}-3d.webp`, T(`Gambar 3D pakaian olahraga ${nama} tampak depan, ${ciri}`, `3D mockup of the ${nama} sport shirt, front view, ${look}`), T("3D Depan", "3D Front")],
    [`${id}-2d-depan.webp`, T(`Gambar 2D pakaian olahraga ${nama} tampak depan`, `2D drawing of the ${nama} sport shirt, front view`), T("2D Depan", "2D Front")],
    [`${id}-2d-belakang.webp`, T(`Gambar 2D pakaian olahraga ${nama} tampak belakang`, `2D drawing of the ${nama} sport shirt, back view`), T("2D Belakang", "2D Back")],
  ],
});
const KLIEN = {
  ez: { nama: "EZ Sportswear", jenis: T("Merek Pakaian Olahraga dari PT Mardi Persada Group", "Sportswear Brand of PT Mardi Persada Group"), logo: "karya/ez/logo.svg?v=21", gambar: [] },
  trc: { nama: "CV. TRC Garment", jenis: T("Pakaian Olahraga dan Media Sosial", "Sport Shirts and Social Media"), logo: "karya/trc/logo.svg?v=21", gambar: [
    ["01.jpg", T("Tiga pakaian futsal: motif kamuflase oranye, sapuan kuas biru, dan garis merah biru", "Three futsal sport shirts: orange camouflage, blue brush strokes, and red and blue stripes"), T("Desain Pakaian Futsal", "Futsal Sport Shirt Design")],
  ] },
  aether: { nama: "Aether.Troupe", jenis: T("Pakaian Olahraga dan Merek Sendiri", "Sport Shirts and Own Brand"), gambar: [
    ["01.jpg", T("Pakaian olahraga putih, buku panduan ukuran, dan kaos putih berlogo Aether.Troupe", "White sport shirt, size guide booklet, and white T-shirt with the Aether.Troupe logo"), T("Pakaian Olahraga dan Kaos Aether.Troupe", "Aether.Troupe Sport Shirt and T-shirt")],
  ] },
  matchpoint: { nama: "CV. Match Point", jenis: T("Pakaian Olahraga, Suvenir, dan Media Sosial", "Sport Shirts, Merchandise, and Social Media"), logo: "karya/matchpoint/logo.svg?v=21", gambar: [
    ["01.jpg", T("Suvenir Match Point: gantungan kunci, pin, kalender, tas kertas, dan botol minum", "Match Point merchandise: key ring, pins, calendar, paper bag, and drink bottle"), T("Suvenir Match Point", "Match Point Merchandise")],
  ] },
  galileo: { nama: "Galileo Maritime Academy", jenis: T("Poster, Brosur, dan Media Sosial", "Posters, Brochures, and Social Media"), logo: "karya/galileo/logo.svg?v=21", gambar: [
    ["01.jpg", T("Poster kursus IYT Worldwide VHF SRC", "IYT Worldwide VHF SRC course poster"), T("Poster Kursus IYT Worldwide VHF SRC", "IYT Worldwide VHF SRC Course Poster")],
    ["02.jpg", T("Poster kursus IYT Master of Yachts 200 Ton Limited", "IYT Master of Yachts 200 Ton Limited course poster"), T("Poster Kursus IYT Master of Yachts 200 Ton Limited", "IYT Master of Yachts 200 Ton Limited Course Poster")],
    ["03.jpg", T("Brosur daftar kursus: halaman dalam dan sampul", "Course list brochure: inside pages and cover"), T("Brosur Daftar Kursus", "Course List Brochure")],
  ] },
  "tn-concept-lab": { nama: "TN Concept Lab", jenis: T("Desain Konsep Pribadi, Bukan Pesanan Klien", "Personal Concept Designs, Not Client Commissions"), logo: "logo-putih.svg?v=4", desain: [
    jersey("inglaterra", "Inglaterra", "putih merah nomor 88", "white and red, number 88"),
    jersey("argentina", "República Argentina", "putih biru nomor 10", "white and blue, number 10"),
    jersey("brasil", "Brasil", "kuning hijau nomor 9", "yellow and green, number 9"),
  ] },
};

const $ = (s) => document.querySelector(s);
const make = (tag, props = {}, ...isi) => { const el = Object.assign(document.createElement(tag), props); el.append(...isi); return el; };

// Path blur: salinan gambar digeser melengkung berkali-kali. Warna jenuh dibuat dominan
// supaya jejaknya mengikuti warna desain, bukan putih kainnya.
const RUANG = 1.7; // kanvas lebih besar dari gambar, sama dengan scale() .jejak di style.css
async function pathBlur(src) {
  const img = make("img", { src });
  await img.decode();
  const w = 360, h = Math.round(w * img.naturalHeight / img.naturalWidth);
  const warna = make("canvas", { width: w, height: h }), a = warna.getContext("2d", { willReadFrequently: true });
  a.drawImage(img, 0, 0, w, h);
  const data = a.getImageData(0, 0, w, h), px = data.data;
  let kain = 0, isi = 0;
  for (let i = 0; i < px.length; i += 4) {
    const max = Math.max(px[i], px[i + 1], px[i + 2]), min = Math.min(px[i], px[i + 1], px[i + 2]);
    const jenuh = max > 30 ? (max - min) / max : 0, terang = jenuh > .3 ? Math.max(1, 215 / max) : 1;
    for (let k = 0; k < 3; k++) px[i + k] *= terang;
    kain += px[i + 3];
    px[i + 3] *= Math.min(1, .07 + jenuh * 1.2);
    isi += px[i + 3];
  }
  const kuat = Math.min(3.2, Math.max(1, .62 * kain / isi)); // desain yang dominan putih dikuatkan
  a.putImageData(data, 0, 0);
  const hasil = make("canvas", { className: "jejak", width: Math.round(w * RUANG), height: Math.round(h * RUANG) }), c = hasil.getContext("2d");
  const LANGKAH = 110;
  // Dua jejak: panjang ke kiri bawah, lebih pendek ke kanan atas
  for (const [arah, panjang, tebal] of [[-1, .8, .6], [1, 1.1, 1]]) {
    for (let i = 0; i < LANGKAH; i++) {
      const t = i / (LANGKAH - 1), j = t * panjang * arah;
      c.setTransform(1, 0, 0, 1, hasil.width / 2 - w * .3 * j, hasil.height / 2 + h * arah * (.42 * j * j - .1 * Math.abs(j)));
      c.rotate(-.5 * j);
      c.scale(1 + .12 * t, 1 + .12 * t);
      c.globalAlpha = .065 * kuat * tebal * (1 - t) ** .7;
      c.drawImage(warna, -w / 2, -h / 2);
    }
  }
  // Pudarkan tepinya supaya tidak terpotong dan tidak menutupi teks di samping
  c.setTransform(hasil.width / 2, 0, 0, hasil.height / 2, hasil.width / 2, hasil.height / 2);
  const pudar = c.createRadialGradient(0, 0, .52, 0, 0, .86);
  pudar.addColorStop(0, "#000"); pudar.addColorStop(1, "transparent");
  Object.assign(c, { globalAlpha: 1, globalCompositeOperation: "destination-in", fillStyle: pudar });
  c.fillRect(-1, -1, 2, 2);
  return hasil;
}

// Ubah gambar jadi garis tipis satu warna: cari tepi, ambil puncaknya saja, buang bintik kecil.
// Fungsi ini dijalankan di Web Worker supaya halaman tidak tersendat, jadi jangan pakai variabel dari luar.
const WARNA_SKETSA = [241, 238, 240];
function hitungGaris(px, w, h, warna) {
  const n = w * h, terang = new Float32Array(n), isi = new Float32Array(n), kuat = new Float32Array(n), arah = new Int16Array(n), garis = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    isi[i] = px[i * 4 + 3];
    terang[i] = (px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11) * isi[i] / 255;
  }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    for (const v of [terang, isi]) {
      const gx = v[i - w + 1] + 2 * v[i + 1] + v[i + w + 1] - v[i - w - 1] - 2 * v[i - 1] - v[i + w - 1];
      const gy = v[i + w - 1] + 2 * v[i + w] + v[i + w + 1] - v[i - w - 1] - 2 * v[i - w] - v[i - w + 1];
      const m = Math.sqrt(gx * gx + gy * gy);
      if (m <= kuat[i]) continue;
      kuat[i] = m;
      const ax = Math.abs(gx), ay = Math.abs(gy);
      arah[i] = ax > 2.4 * ay ? 1 : ay > 2.4 * ax ? w : gx * gy > 0 ? w + 1 : w - 1;
    }
  }
  for (let i = w + 1; i < n - w - 1; i++) if (kuat[i] > 48 && kuat[i] >= kuat[i - arah[i]] && kuat[i] > kuat[i + arah[i]]) garis[i] = 1;
  px.fill(0);
  const tetangga = [1, -1, w, -w, w + 1, w - 1, -w + 1, -w - 1];
  for (let i = 0; i < n; i++) {
    if (garis[i] !== 1) continue;
    const rangkai = [i]; garis[i] = 2;
    for (let k = 0; k < rangkai.length; k++) for (const d of tetangga) if (garis[rangkai[k] + d] === 1) { garis[rangkai[k] + d] = 2; rangkai.push(rangkai[k] + d); }
    if (rangkai.length < w / 28) continue;
    // Tebal 2 piksel di ukuran kerja, jadi sekitar 1 piksel di layar
    for (const q of rangkai) for (const d of [0, 1, w, w + 1]) { const o = (q + d) * 4; px[o] = warna[0]; px[o + 1] = warna[1]; px[o + 2] = warna[2]; px[o + 3] = 255; }
  }
  return px;
}
let pekerja = null, nomor = 0;
const tunggu = new Map();
try {
  pekerja = new Worker(URL.createObjectURL(new Blob([`${hitungGaris}; onmessage = ({ data: [no, px, w, h, warna] }) => { hitungGaris(px, w, h, warna); postMessage([no, px], [px.buffer]); };`], { type: "text/javascript" })));
  pekerja.onmessage = ({ data: [no, px] }) => { tunggu.get(no)?.(px); tunggu.delete(no); };
  pekerja.onerror = () => { pekerja = null; for (const selesai of tunggu.values()) selesai(null); tunggu.clear(); };
} catch { pekerja = null; }
async function garisSketsa(img) {
  const w = innerWidth < 861 ? 900 : 1400, h = Math.round(w * img.naturalHeight / img.naturalWidth);
  const kv = make("canvas", { width: w, height: h }), c = kv.getContext("2d", { willReadFrequently: true });
  c.filter = "blur(1.4px)"; c.drawImage(img, 0, 0, w, h); c.filter = "none";
  const data = c.getImageData(0, 0, w, h);
  const px = pekerja
    ? await new Promise((selesai) => { const no = ++nomor; tunggu.set(no, selesai); pekerja.postMessage([no, data.data, w, h, WARNA_SKETSA], [data.data.buffer]); })
    : hitungGaris(data.data, w, h, WARNA_SKETSA);
  if (!px) throw new Error("sketsa gagal");
  c.putImageData(new ImageData(px, w, h), 0, 0);
  return kv;
}

// Gambar beserta garis sketsanya, disimpan supaya animasi berikutnya langsung jalan
const paket = new Map();
function siapkan(src) {
  if (!paket.has(src)) {
    paket.set(src, (async () => { const img = make("img", { src }); await img.decode(); return { img, garis: await garisSketsa(img) }; })().catch(() => { paket.delete(src); return null; }));
    if (paket.size > 14) paket.delete(paket.keys().next().value);
  }
  return paket.get(src);
}

// Animasi sketsa: gambar lama memudar, garis digoreskan, lalu warnanya diarsir
const LAMA_SKETSA = 1500; // milidetik
const berjalan = new Set();
const hentikanSketsa = () => { for (const stop of [...berjalan]) stop(); };
function mainkanSketsa(asli, lama, { img, garis }, penuhi) {
  const kv = make("canvas", { className: "sketsa" });
  asli.after(kv);
  const skala = Math.min(devicePixelRatio || 1, 2), W = kv.width = Math.round(kv.clientWidth * skala), H = kv.height = Math.round(kv.clientHeight * skala);
  if (!W || !H) return kv.remove();
  const c = kv.getContext("2d");
  // Tiap gambar diperkecil sekali saja di awal, jadi tiap frame ringan
  const lapisan = (el, iw, ih) => {
    const k = make("canvas", { width: W, height: H }), g = k.getContext("2d"), s = Math[penuhi ? "max" : "min"](W / iw, H / ih);
    g.imageSmoothingQuality = "high";
    if (el) g.drawImage(el, (W - iw * s) / 2, (H - ih * s) / 2, iw * s, ih * s);
    return k;
  };
  const dulu = lama && lapisan(lama, lama.naturalWidth, lama.naturalHeight), warna = lapisan(img, img.naturalWidth, img.naturalHeight), gores = lapisan(garis, garis.width, garis.height);
  const topeng = lapisan(null, 1, 1), l = topeng.getContext("2d");
  // Arsiran zigzag miring dari kiri atas ke kanan bawah
  const BARIS = 15, titik = [];
  for (let i = 0; i <= BARIS; i++) {
    const d = (W + H) * i / BARIS, geser = Math.sin(i * 12.9) * H * .02;
    titik.push(i % 2 ? [d + geser, -H * .05] : [d - H * 1.1 + geser, H * 1.05]);
  }
  const arsir = (t, isi) => {
    if (t <= 0) return;
    if (t >= 1) return c.drawImage(isi, 0, 0);
    l.globalCompositeOperation = "source-over"; l.clearRect(0, 0, W, H);
    l.lineWidth = (W + H) / BARIS * 1.15; l.lineCap = l.lineJoin = "round";
    const maju = t * BARIS, penuh = Math.floor(maju), sisa = maju - penuh;
    l.beginPath(); l.moveTo(...titik[0]);
    for (let i = 1; i <= penuh; i++) l.lineTo(...titik[i]);
    const [x0, y0] = titik[penuh], [x1, y1] = titik[penuh + 1];
    l.lineTo(x0 + (x1 - x0) * sisa, y0 + (y1 - y0) * sisa); l.stroke();
    l.globalCompositeOperation = "source-in"; l.drawImage(isi, 0, 0);
    c.drawImage(topeng, 0, 0);
  };
  const rentang = (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
  let mulai, bingkai;
  const stop = () => { cancelAnimationFrame(bingkai); kv.remove(); asli.style.opacity = ""; berjalan.delete(stop); };
  const gambar = (waktu) => {
    mulai ??= waktu;
    const t = (waktu - mulai) / LAMA_SKETSA;
    if (t >= 1) return stop();
    c.globalAlpha = 1; c.clearRect(0, 0, W, H);
    if (dulu && t < .2) { c.globalAlpha = 1 - rentang(t, 0, .2); c.drawImage(dulu, 0, 0); }
    c.globalAlpha = 1; arsir(rentang(t, .5, .97), warna);
    c.globalAlpha = 1 - rentang(t, .8, 1); arsir(rentang(t, .04, .56), gores);
    bingkai = requestAnimationFrame(gambar);
  };
  asli.style.opacity = 0;
  if (dulu) c.drawImage(dulu, 0, 0);
  berjalan.add(stop);
  bingkai = requestAnimationFrame(gambar);
}

// ---- Halaman. Pindah desain atau galeri cukup mengganti isinya, tanpa memuat ulang halaman. ----
const viewer = $(".viewer"), big = $(".viewer img"), besar = $(".stage img");
const diam = matchMedia("(prefers-reduced-motion: reduce)");
const jejak = new Map();
let id, klien, produk, foto = [], now = 0, terpasang = "", giliran = 0, siaga;
const url = (file) => `karya/${id}/${file}`;

// Pasang gambar utama halaman produk; berganti lewat animasi sketsa
async function pasang(i) {
  const src = url(foto[i][0]), ket = foto[i][1], no = ++giliran;
  [...$(".thumbs").children].forEach((b, k) => b.setAttribute("aria-current", k === i));
  const animasi = terpasang && terpasang !== src && !viewer.open && !diam.matches;
  const [lama, baru] = animasi ? await Promise.all([siapkan(terpasang), siapkan(src)]) : [];
  if (no !== giliran) return;
  hentikanSketsa();
  [besar.src, besar.alt] = [src, ket]; terpasang = src;
  if (lama && baru) mainkanSketsa(besar, lama.img, baru);
  if (!jejak.has(src)) jejak.set(src, pathBlur(src).catch(() => null));
  const kanvas = await jejak.get(src);
  if (no !== giliran) return;
  if (kanvas !== $(".jejak")) { $(".jejak")?.remove(); if (kanvas) $(".stage").prepend(kanvas); }
}
function show(i) {
  now = (i + foto.length) % foto.length;
  const [file, ket, caption] = foto[now];
  [big.src, big.alt] = [url(file), ket];
  $(".viewer p").textContent = caption || "";
  if (produk) pasang(now);
}
$(".prev").addEventListener("click", () => show(now - 1));
$(".next").addEventListener("click", () => show(now + 1));
$(".step-prev").addEventListener("click", () => show(now - 1));
$(".step-next").addEventListener("click", () => show(now + 1));
$(".zoom").addEventListener("click", () => viewer.showModal());
$(".close").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
addEventListener("keydown", (e) => {
  if (foto.length < 2 || !(produk || viewer.open)) return;
  if (e.key === "ArrowLeft") show(now - 1);
  if (e.key === "ArrowRight") show(now + 1);
});

let alamat;
function tampilkan(pindah) {
  alamat = location.search;
  const param = new URLSearchParams(location.search), dariProduk = !!produk;
  id = param.get("klien");
  klien = Object.hasOwn(KLIEN, id) ? KLIEN[id] : null;
  if (!klien) return location.replace("index.html#karya");
  const galeri = `galeri.html?klien=${id}`, desain = klien.desain || [];
  produk = desain.find((d) => d.id === param.get("desain"));
  foto = produk ? produk.gambar : klien.gambar || [];
  giliran++; clearTimeout(siaga); hentikanSketsa();
  if (viewer.open) viewer.close();
  if (!produk || !dariProduk) terpasang = "";

  const heading = $(".heading"), shots = $(".shots"), detail = $(".detail dl"), kosong = !foto.length && !desain.length;
  document.title = `${produk ? produk.nama + " | " : ""}${klien.nama} | ${T("Galeri Nasrul Sarif", "Nasrul Sarif Gallery")}`;
  $("h1").textContent = produk ? produk.nama : klien.nama;
  $(".kind").textContent = produk ? produk.jenis : klien.jenis;
  const logo = $(".client-logo");
  logo.hidden = !!produk || klien.logo === null;
  if (!logo.hidden) logo.src = klien.logo || url("logo.png");
  $(".gallery").classList.toggle("is-product", !!produk);
  if (produk) $(".detail").prepend(heading); else shots.before(heading);
  $(".product").hidden = !produk; shots.hidden = !!produk || kosong; $(".empty").hidden = !kosong;
  $(".empty").textContent = T("Desain di galeri ini sedang disiapkan. Sementara ini, lihat galeri lain di bawah.", "Designs for this gallery are on the way. In the meantime, see the other galleries below.");
  $(".back span").textContent = produk ? T("Kembali ke Galeri", "Back to Gallery") : T("Kembali ke Karya", "Back to Work");
  $(".back").href = produk ? galeri : "index.html#karya";
  $(".prev").hidden = $(".next").hidden = foto.length < 2;

  // Panah samping dan daftar di bawah
  const semua = Object.entries(KLIEN);
  const urutan = produk ? desain.map((d) => [`${galeri}&desain=${d.id}`, d.nama]) : semua.map(([k, v]) => [`galeri.html?klien=${k}`, v.nama]);
  const posisi = produk ? desain.indexOf(produk) : semua.findIndex(([k]) => k === id);
  for (const [kelas, geser, kata] of [[".ke-prev", -1, T("Sebelumnya", "Previous")], [".ke-next", 1, T("Berikutnya", "Next")]]) {
    const [href, nama] = urutan.at((posisi + geser) % urutan.length), a = $(kelas);
    a.href = href; a.setAttribute("aria-label", `${kata}: ${nama}`); a.lastElementChild.textContent = nama;
  }
  $(".pindah").hidden = urutan.length < 2;
  $(".others").replaceChildren(make("b", { textContent: produk ? T("Desain Lain", "More Designs") : T("Galeri Lain", "More Galleries") }),
    ...urutan.filter((_, i) => i !== posisi).map(([href, textContent]) => make("a", { href, textContent })));

  $(".thumbs").replaceChildren(); shots.replaceChildren(); detail.replaceChildren();
  const gambarBaru = [];
  if (produk) {
    foto.forEach(([file, , label], i) => {
      const b = make("button", { type: "button" }, make("img", { src: url(file), alt: "" }), make("span", { textContent: label }));
      b.addEventListener("click", () => show(i));
      $(".thumbs").append(b);
    });
    for (const [k, v] of [[T("Proyek", "Project"), T(`${klien.nama}, Konsep Pribadi`, `${klien.nama}, Personal Concept`)], ...produk.info]) detail.append(make("div", {}, make("dt", { textContent: k }), make("dd", { textContent: v })));
    show(0);
  } else {
    for (const d of desain) {
      const img = make("img", { src: url(d.poster), alt: "" });
      gambarBaru.push(img);
      shots.append(make("li", {}, make("a", { className: "item", href: `${galeri}&desain=${d.id}` },
        make("span", { className: "frame" }, img), make("b", { textContent: d.nama }), make("span", { textContent: d.jenis }))));
    }
    foto.forEach(([file, ket, caption], i) => {
      const img = make("img", { loading: i < 3 ? "eager" : "lazy", alt: "", src: url(file) }), b = make("button", { type: "button" }, img);
      gambarBaru.push(img);
      b.setAttribute("aria-label", T(`Perbesar: ${ket}`, `Enlarge: ${ket}`));
      b.addEventListener("click", () => { show(i); viewer.showModal(); });
      shots.append(make("li", {}, b, ...(caption ? [make("p", { textContent: caption })] : [])));
    });
  }

  if (pindah && !diam.matches) {
    // Teks muncul halus, gambar galeri yang terlihat digambar lewat sketsa
    for (const el of [heading, ...(produk ? [$(".thumbs"), detail] : [$(".empty")])]) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: "ease-out" });
    const no = giliran;
    for (const img of gambarBaru) {
      if (img.getBoundingClientRect().top > innerHeight) continue;
      img.style.opacity = 0;
      siapkan(img.src).then((p) => { if (no !== giliran || !p) img.style.opacity = ""; else mainkanSketsa(img, null, p, true); });
    }
  }

  // Siapkan tampilan lain dan tetangga lebih awal, setelah animasi selesai
  if (!diam.matches) siaga = setTimeout(async () => {
    const no = giliran, daftar = produk ? foto.map(([file]) => url(file)) : [];
    for (const geser of [1, -1]) {
      if (produk) daftar.push(url(desain.at((posisi + geser) % desain.length).gambar[0][0]));
      else {
        const [k, v] = semua.at((posisi + geser) % semua.length);
        for (const file of [...(v.desain || []).map((d) => d.poster), ...(v.gambar || []).map(([f]) => f)].slice(0, 3)) daftar.push(`karya/${k}/${file}`);
        if (v.logo !== null) new Image().src = v.logo || `karya/${k}/logo.png`;
      }
    }
    for (const src of daftar) {
      if (no !== giliran && !produk) return;
      await siapkan(src);
      if (produk && !jejak.has(src)) { jejak.set(src, pathBlur(src).catch(() => null)); await jejak.get(src); }
      await new Promise((r) => setTimeout(r, 40));
    }
  }, pindah ? LAMA_SKETSA + 200 : 700);
}

for (const tempat of [".pindah", ".others"]) $(tempat).addEventListener("click", (e) => {
  const a = e.target.closest("a");
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  history.pushState(null, "", a.href);
  scrollTo({ top: 0, behavior: "instant" });
  tampilkan(true);
});
// Klik "Hubungi Saya" (#kontak) juga memicu popstate, jadi gambar ulang hanya kalau halamannya benar-benar berganti
addEventListener("popstate", () => { if (location.search !== alamat) tampilkan(true); });
tampilkan(false);
