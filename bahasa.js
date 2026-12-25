// Ganti bahasa. Teks Inggris ada di atribut data-en di HTML, dan di T("indonesia", "inggris") di galeri.js.
// Link langsung ke versi Inggris: tambahkan ?lang=en di alamatnya.
const simpan = {
  baca() { try { return localStorage.getItem("bahasa"); } catch { return null; } },
  tulis(v) { try { localStorage.setItem("bahasa", v); } catch { /* mode privat: pakai alamat saja */ } },
};
const dariAlamat = new URLSearchParams(location.search).get("lang");
// Region pengunjung. Zona waktu perangkat dicek dulu karena langsung tersedia.
// Windows menyamakan WIB dengan Bangkok, WITA dengan Singapore, dan WIT dengan Tokyo,
// jadi khusus zona itu negaranya dipastikan lewat api.country.is (berdasarkan alamat IP).
const zona = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { return ""; } })();
const regionPasti = /^Asia\/(Jakarta|Pontianak|Makassar|Ujung_Pandang|Jayapura)$/.test(zona) ? "id"
  : /^(Asia\/(Bangkok|Singapore|Tokyo))?$/.test(zona) ? null : "en";
const regionTersimpan = () => { try { return sessionStorage.getItem("region"); } catch { return null; } };
const tebakan = zona === "Asia/Bangkok" || /^(id|in)\b/i.test(navigator.language || "") ? "id" : "en";

// Urutan: ?lang= di alamat, pilihan pengunjung lewat tombol, lalu region
const pilihan = [dariAlamat, simpan.baca()].find((v) => v === "id" || v === "en");
const EN = (pilihan || regionPasti || regionTersimpan() || tebakan) === "en";

async function pastikanRegion() {
  if (pilihan || regionPasti || regionTersimpan()) return;
  try {
    const r = await fetch("https://api.country.is/", { signal: AbortSignal.timeout(2500), credentials: "omit", referrerPolicy: "no-referrer" });
    const { country } = await r.json();
    if (!country) return;
    const bahasa = country === "ID" ? "id" : "en";
    sessionStorage.setItem("region", bahasa);
    if (bahasa !== T("id", "en") && !simpan.baca() && regionTersimpan() === bahasa) location.reload();
  } catch { /* layanan tidak terjangkau: tebakan tetap dipakai */ }
}
const T = (id, en) => (EN ? en : id);
pastikanRegion();
if (dariAlamat) simpan.tulis(T("id", "en"));

if (EN) {
  document.documentElement.lang = "en";
  document.querySelectorAll("[data-en]").forEach((el) => { el.innerHTML = el.dataset.en; });
  for (const a of ["alt", "aria-label", "content"]) {
    document.querySelectorAll(`[data-en-${a}]`).forEach((el) => el.setAttribute(a, el.getAttribute(`data-en-${a}`)));
  }
}

const tombolBahasa = document.querySelector(".lang");
tombolBahasa.querySelectorAll("b")[EN ? 1 : 0].className = "aktif";
tombolBahasa.setAttribute("aria-label", T("ID EN, ganti ke Bahasa Inggris", "ID EN, switch to Indonesian"));
tombolBahasa.title = T("Ganti ke Bahasa Inggris", "Switch to Indonesian");
tombolBahasa.addEventListener("click", () => {
  const baru = T("en", "id"), alamat = new URL(location.href);
  simpan.tulis(baru);
  if (simpan.baca() === baru) alamat.searchParams.delete("lang"); else alamat.searchParams.set("lang", baru);
  history.replaceState(null, "", alamat);
  location.reload();
});
