// TAMBAH KARYA: simpan gambar di folder karya/<klien>/, lalu daftarkan di sini.
// Galeri biasa:  gambar: [["nama-file.jpg", "Deskripsi gambar", "Caption (boleh kosong)"]]
// Gaya produk:   desain: [{ id, nama, jenis, poster, info, gambar: [["file", "Deskripsi", "Label"]] }]
//                poster jadi thumbnail, gambar tampil di halaman produknya.
const jersey = (id, nama, ciri) => ({
  id, nama, jenis: "Knit Jersey Design", poster: `${id}-poster.webp`,
  info: [["Seri", "Knitted Crewneck Jersey Series"], ["Tahun", "2026"], ["Tampilan", "3D depan, 2D depan, 2D belakang"]],
  gambar: [
    [`${id}-3d.webp`, `Mockup 3D jersey ${nama} tampak depan, ${ciri}`, "3D depan"],
    [`${id}-2d-depan.webp`, `Gambar 2D jersey ${nama} tampak depan`, "2D depan"],
    [`${id}-2d-belakang.webp`, `Gambar 2D jersey ${nama} tampak belakang`, "2D belakang"],
  ],
});
const KLIEN = {
  ez: { nama: "EZ Sportswear", jenis: "Brand sportswear dari PT Mardi Persada Group", gambar: [] },
  trc: { nama: "CV. TRC Garment", jenis: "Jersey dan media sosial", gambar: [
    ["01.jpg", "Tiga jersey futsal: motif kamuflase oranye, sapuan kuas biru, dan garis merah biru"],
  ] },
  aether: { nama: "Aether.Troupe", jenis: "Jersey dan brand sendiri", gambar: [
    ["01.jpg", "Jersey putih, buku panduan ukuran, dan kaos putih berlogo Aether.Troupe"],
  ] },
  matchpoint: { nama: "CV. Match Point", jenis: "Jersey, merchandise, dan media sosial", gambar: [
    ["01.jpg", "Merchandise Match Point: gantungan kunci, pin, kalender, tas kertas, dan botol minum"],
  ] },
  // logo: null = belum ada file logo, jadi cuma nama yang tampil
  galileo: { nama: "Galileo Maritime Academy", jenis: "Poster, brosur, dan media sosial", logo: null, gambar: [
    ["01.jpg", "Poster kursus IYT Worldwide VHF SRC"],
    ["02.jpg", "Poster kursus IYT Master of Yachts 200 Ton Limited"],
    ["03.jpg", "Brosur daftar kursus: halaman dalam dan sampul"],
  ] },
  "tn-concept-lab": { nama: "TN Concept Lab", jenis: "Desain konsep pribadi, bukan pesanan klien", logo: "logo-putih.svg", desain: [
    jersey("inglaterra", "Inglaterra", "putih merah nomor 88"),
    jersey("argentina", "República Argentina", "putih biru nomor 10"),
    jersey("brasil", "Brasil", "kuning hijau nomor 9"),
  ] },
};

const param = new URLSearchParams(location.search), id = param.get("klien");
const klien = Object.hasOwn(KLIEN, id) ? KLIEN[id] : null;
const $ = (s) => document.querySelector(s);
const make = (tag, props = {}, ...isi) => { const el = Object.assign(document.createElement(tag), props); el.append(...isi); return el; };

if (!klien) location.replace("index.html#karya");
else {
  const url = (file) => `karya/${id}/${file}`;
  const galeri = `galeri.html?klien=${id}`;
  const produk = klien.desain?.find((d) => d.id === param.get("desain"));
  const foto = produk ? produk.gambar : klien.gambar || [];

  document.title = `${produk ? produk.nama + " | " : ""}${klien.nama} | Galeri Nasrul Sarif`;
  $("h1").textContent = produk ? produk.nama : klien.nama;
  $(".kind").textContent = produk ? produk.jenis : klien.jenis;
  if (produk || klien.logo === null) $(".client-logo").hidden = true;
  else $(".client-logo").src = klien.logo || url("logo.png");

  // Gambar ukuran penuh
  const viewer = $(".viewer"), big = $(".viewer img"), one = foto.length < 2;
  let now = 0, pilih = () => {};
  const show = (i) => {
    now = (i + foto.length) % foto.length;
    const [file, ket, caption] = foto[now];
    [big.src, big.alt] = [url(file), ket];
    $(".viewer p").textContent = caption || "";
    pilih(now);
  };
  $(".prev").hidden = $(".next").hidden = one;
  $(".prev").addEventListener("click", () => show(now - 1));
  $(".next").addEventListener("click", () => show(now + 1));
  $(".close").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
  addEventListener("keydown", (e) => {
    if (one || !(produk || viewer.open)) return;
    if (e.key === "ArrowLeft") show(now - 1);
    if (e.key === "ArrowRight") show(now + 1);
  });

  const lain = (href, nama) => $(".others").append(make("a", { href, textContent: nama }));

  if (produk) {
    // Halaman produk
    $(".gallery").classList.add("is-product");
    $(".shots").hidden = true; $(".product").hidden = false;
    $(".back").textContent = "Kembali ke galeri"; $(".back").href = galeri;
    $(".detail").prepend($(".heading"));
    const besar = $(".stage img");
    foto.forEach(([file, , label], i) => {
      const b = make("button", { type: "button" }, make("img", { src: url(file), alt: "" }), make("span", { textContent: label }));
      b.addEventListener("click", () => show(i));
      $(".thumbs").append(b);
    });
    pilih = (i) => {
      [besar.src, besar.alt] = [url(foto[i][0]), foto[i][1]];
      [...$(".thumbs").children].forEach((b, k) => b.setAttribute("aria-current", k === i));
    };
    $(".zoom").addEventListener("click", () => viewer.showModal());
    $(".step-prev").addEventListener("click", () => show(now - 1));
    $(".step-next").addEventListener("click", () => show(now + 1));
    for (const [k, v] of [["Proyek", `${klien.nama}, konsep pribadi`], ...produk.info]) $(".detail dl").append(make("div", {}, make("dt", { textContent: k }), make("dd", { textContent: v })));
    show(0);
    $(".others b").textContent = "Desain lain";
    for (const d of klien.desain) if (d !== produk) lain(`${galeri}&desain=${d.id}`, d.nama);
  } else {
    for (const d of klien.desain || []) {
      $(".shots").append(make("li", {}, make("a", { className: "item", href: `${galeri}&desain=${d.id}` },
        make("span", { className: "frame" }, make("img", { src: url(d.poster), alt: "" })), make("b", { textContent: d.nama }), make("span", { textContent: d.jenis }))));
    }
    foto.forEach(([file, ket, caption], i) => {
      const b = make("button", { type: "button" }, make("img", { loading: i < 3 ? "eager" : "lazy", alt: "", src: url(file) }));
      b.setAttribute("aria-label", `Perbesar: ${ket}`);
      b.addEventListener("click", () => { show(i); viewer.showModal(); });
      $(".shots").append(make("li", {}, b, ...(caption ? [make("p", { textContent: caption })] : [])));
    });
    if (!foto.length && !klien.desain) {
      $(".shots").hidden = true; $(".empty").hidden = false;
      $(".empty").textContent = "Desain di galeri ini sedang disiapkan. Sementara ini, lihat galeri lain di bawah.";
    }
    for (const [k, v] of Object.entries(KLIEN)) if (k !== id) lain(`galeri.html?klien=${k}`, v.nama);
  }
}
