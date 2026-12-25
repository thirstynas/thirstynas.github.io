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
  ez: { nama: "EZ Sportswear", jenis: T("Merek Pakaian Olahraga dari PT Mardi Persada Group", "Sportswear Brand of PT Mardi Persada Group"), gambar: [] },
  trc: { nama: "CV. TRC Garment", jenis: T("Pakaian Olahraga dan Media Sosial", "Sport Shirts and Social Media"), gambar: [
    ["01.jpg", T("Tiga pakaian futsal: motif kamuflase oranye, sapuan kuas biru, dan garis merah biru", "Three futsal sport shirts: orange camouflage, blue brush strokes, and red and blue stripes")],
  ] },
  aether: { nama: "Aether.Troupe", jenis: T("Pakaian Olahraga dan Merek Sendiri", "Sport Shirts and Own Brand"), gambar: [
    ["01.jpg", T("Pakaian olahraga putih, buku panduan ukuran, dan kaos putih berlogo Aether.Troupe", "White sport shirt, size guide booklet, and white T-shirt with the Aether.Troupe logo")],
  ] },
  matchpoint: { nama: "CV. Match Point", jenis: T("Pakaian Olahraga, Suvenir, dan Media Sosial", "Sport Shirts, Merchandise, and Social Media"), gambar: [
    ["01.jpg", T("Suvenir Match Point: gantungan kunci, pin, kalender, tas kertas, dan botol minum", "Match Point merchandise: key ring, pins, calendar, paper bag, and drink bottle")],
  ] },
  // logo: null = belum ada file logo, jadi cuma nama yang tampil
  galileo: { nama: "Galileo Maritime Academy", jenis: T("Poster, Brosur, dan Media Sosial", "Posters, Brochures, and Social Media"), logo: null, gambar: [
    ["01.jpg", T("Poster kursus IYT Worldwide VHF SRC", "IYT Worldwide VHF SRC course poster")],
    ["02.jpg", T("Poster kursus IYT Master of Yachts 200 Ton Limited", "IYT Master of Yachts 200 Ton Limited course poster")],
    ["03.jpg", T("Brosur daftar kursus: halaman dalam dan sampul", "Course list brochure: inside pages and cover")],
  ] },
  "tn-concept-lab": { nama: "TN Concept Lab", jenis: T("Desain Konsep Pribadi, Bukan Pesanan Klien", "Personal Concept Designs, Not Client Commissions"), logo: "logo-putih.svg?v=4", desain: [
    jersey("inglaterra", "Inglaterra", "putih merah nomor 88", "white and red, number 88"),
    jersey("argentina", "República Argentina", "putih biru nomor 10", "white and blue, number 10"),
    jersey("brasil", "Brasil", "kuning hijau nomor 9", "yellow and green, number 9"),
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

  document.title = `${produk ? produk.nama + " | " : ""}${klien.nama} | ${T("Galeri Nasrul Sarif", "Nasrul Sarif Gallery")}`;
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
    $(".back").textContent = T("Kembali ke Galeri", "Back to Gallery"); $(".back").href = galeri;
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
    for (const [k, v] of [[T("Proyek", "Project"), T(`${klien.nama}, Konsep Pribadi`, `${klien.nama}, Personal Concept`)], ...produk.info]) $(".detail dl").append(make("div", {}, make("dt", { textContent: k }), make("dd", { textContent: v })));
    show(0);
    $(".others b").textContent = T("Desain Lain", "More Designs");
    for (const d of klien.desain) if (d !== produk) lain(`${galeri}&desain=${d.id}`, d.nama);
  } else {
    for (const d of klien.desain || []) {
      $(".shots").append(make("li", {}, make("a", { className: "item", href: `${galeri}&desain=${d.id}` },
        make("span", { className: "frame" }, make("img", { src: url(d.poster), alt: "" })), make("b", { textContent: d.nama }), make("span", { textContent: d.jenis }))));
    }
    foto.forEach(([file, ket, caption], i) => {
      const b = make("button", { type: "button" }, make("img", { loading: i < 3 ? "eager" : "lazy", alt: "", src: url(file) }));
      b.setAttribute("aria-label", T(`Perbesar: ${ket}`, `Enlarge: ${ket}`));
      b.addEventListener("click", () => { show(i); viewer.showModal(); });
      $(".shots").append(make("li", {}, b, ...(caption ? [make("p", { textContent: caption })] : [])));
    });
    if (!foto.length && !klien.desain) {
      $(".shots").hidden = true; $(".empty").hidden = false;
      $(".empty").textContent = T("Desain di galeri ini sedang disiapkan. Sementara ini, lihat galeri lain di bawah.", "Designs for this gallery are on the way. In the meantime, see the other galleries below.");
    }
    for (const [k, v] of Object.entries(KLIEN)) if (k !== id) lain(`galeri.html?klien=${k}`, v.nama);
  }
}
