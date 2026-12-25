// Ganti bahasa. Teks Inggris ada di atribut data-en di HTML, dan di T("indonesia", "inggris") di galeri.js.
// Link langsung ke versi Inggris: tambahkan ?lang=en di alamatnya.
const simpan = {
  baca() { try { return localStorage.getItem("bahasa"); } catch { return null; } },
  tulis(v) { try { localStorage.setItem("bahasa", v); } catch { /* mode privat: pakai alamat saja */ } },
};
const dariAlamat = new URLSearchParams(location.search).get("lang");
const EN = (["id", "en"].includes(dariAlamat) ? dariAlamat : simpan.baca()) === "en";
const T = (id, en) => (EN ? en : id);
if (dariAlamat) simpan.tulis(T("id", "en"));

if (EN) {
  document.documentElement.lang = "en";
  document.querySelectorAll("[data-en]").forEach((el) => { el.textContent = el.dataset.en; });
  for (const a of ["alt", "aria-label", "content"]) {
    document.querySelectorAll(`[data-en-${a}]`).forEach((el) => el.setAttribute(a, el.getAttribute(`data-en-${a}`)));
  }
}

const tombolBahasa = document.querySelector(".lang");
tombolBahasa.querySelectorAll("b")[EN ? 1 : 0].className = "aktif";
tombolBahasa.setAttribute("aria-label", T("ID EN, switch to English", "ID EN, ganti ke Bahasa Indonesia"));
tombolBahasa.title = T("Switch to English", "Ganti ke Bahasa Indonesia");
tombolBahasa.addEventListener("click", () => {
  const baru = T("en", "id"), alamat = new URL(location.href);
  simpan.tulis(baru);
  if (simpan.baca() === baru) alamat.searchParams.delete("lang"); else alamat.searchParams.set("lang", baru);
  history.replaceState(null, "", alamat);
  location.reload();
});
