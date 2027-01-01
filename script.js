const KARTU = [
  {
    nama: "Charmander",
    foto: "API.jpg",
    harga: 200000,
    stok: 5,
    tipe: "Api",
    kelas: "Rare",
    cerita: "Nyala kecil di ekornya menjadi awal dari banyak petualangan.",
  },
  {
    nama: "Squirtle",
    foto: "AIR.webp",
    harga: 165000,
    stok: 5,
    tipe: "Air",
    kelas: "Rare",
    cerita:
      "Tenang, tangguh, dan selalu siap berlindung di balik tempurungnya.",
  },
  {
    nama: "Bulbasaur",
    foto: "DAUN.webp",
    harga: 150000,
    stok: 6,
    tipe: "Daun",
    kelas: "Rare",
    cerita: "Si pembawa benih yang setia, pembuka setiap koleksi hebat.",
  },
  {
    nama: "Pikachu",
    foto: "PETIR.webp",
    harga: 450000,
    stok: 3,
    tipe: "Petir",
    kelas: "Super Rare",
    cerita: "Ikon sepanjang masa dengan percikan yang tak pernah pudar.",
  },
  {
    nama: "Charizard",
    foto: "LANGKA.webp",
    harga: 1500000,
    stok: 2,
    tipe: "Langka",
    kelas: "Ultra Rare",
    cerita: "Sayap api yang paling diburu para kolektor.",
  },
  {
    nama: "Mewtwo",
    foto: "LEGENDA.jpg",
    harga: 2500000,
    stok: 1,
    tipe: "Legenda",
    kelas: "Legendary",
    cerita: "Hanya satu keping. Mahkota dari seluruh koleksi.",
  },
];
const KUNCI = "pokedek";
const $ = (id) => document.getElementById(id);
const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");
let stok = KARTU.map((k) => k.stok);
try {
  stok = JSON.parse(localStorage.getItem(KUNCI)) || stok;
} catch (e) {}
let keranjang = KARTU.map(() => 0);

function simpan() {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(stok));
    localStorage.setItem(KUNCI_GACHA, tarikan);
    localStorage.setItem("pokedekAlbum", JSON.stringify(album));
    localStorage.setItem(KUNCI_TAGIHAN, JSON.stringify(tagihan));
  } catch (e) {}
}

const PELUANG = [23, 27, 30, 12, 5, 3];
const MAKS_GACHA = 5;
const KUNCI_GACHA = "pokedekGacha";
let tarikan = 0;
try {
  tarikan = Number(localStorage.getItem(KUNCI_GACHA)) || 0;
} catch (e) {}
let memutar = false;
const BIAYA_GACHA = 350000;
const KUNCI_TAGIHAN = "pokedekTagihan";
let tagihan = [];
try {
  tagihan = JSON.parse(localStorage.getItem(KUNCI_TAGIHAN)) || [];
} catch (e) {}

const bobot = () => {
  const ada = (i) => stok[i] - keranjang[i] > 0;
  const buka = [0, 1, 2].every(ada);
  return PELUANG.map((p, i) => (buka && ada(i) ? p : 0));
};

function tampilGacha() {
  const b = bobot();
  const total = b.reduce((a, c) => a + c, 0);
  $("rate").innerHTML = KARTU.map((k, i) => {
    const persen = total ? ((b[i] / total) * 100).toFixed(1) : 0;
    return `<li><span>${k.nama}</span><b>${persen}%</b></li>`;
  }).join("");
  const sisa = MAKS_GACHA - tarikan;
  $("tarik").textContent =
    sisa > 0 ? `Tarik gacha (sisa ${sisa})` : "Kesempatan habis";
  $("tarik").disabled = sisa <= 0 || total === 0 || memutar;
}

function undi() {
  const b = bobot();
  let acak = Math.random() * b.reduce((a, c) => a + c, 0);
  return b.findIndex((p) => (acak -= p) < 0);
}

$("tarik").onclick = () => {
  if (memutar || tarikan >= MAKS_GACHA) return;
  const i = undi();
  if (i < 0) return;
  stok[i]--;
  tarikan++;
  tagihan.push(i);
  memutar = true;
  simpan();
  $("hasil").textContent = "✨";
  $("hasil").className = "putar";
  tampil();
  setTimeout(() => {
    const k = KARTU[i];
    memutar = false;
    $("hasil").className = "";
    $("hasil").innerHTML =
      `<img src="${k.foto}" alt="Kartu ${k.nama}"><p>Kamu dapat ${k.nama}! Masuk ke keranjang.</p>`;
    tampil();
  }, 1500);
};

let album = KARTU.map(() => 0);
try {
  album = JSON.parse(localStorage.getItem("pokedekAlbum")) || album;
} catch (e) {}

function tampilAlbum() {
  $("album").innerHTML = KARTU.map((k, i) =>
    album[i]
      ? `<figure><img src="${k.foto}" alt="${k.nama}"><figcaption>${k.nama} x${album[i]}</figcaption></figure>`
      : `<figure class="kosong"><div>?</div><figcaption>Belum dimiliki</figcaption></figure>`,
  ).join("");
  $("progres-album").textContent =
    `${album.filter(Boolean).length} dari ${KARTU.length} karakter terkumpul`;
}

function tampil() {
  tampilGacha();
  $("produk").innerHTML = KARTU.map((k, i) => {
    const sisa = stok[i] - keranjang[i];
    const teks =
      stok[i] === 0
        ? "Habis terjual"
        : sisa === 0
          ? "Sudah di keranjang"
          : "Tambah ke keranjang";
    return `<article class="kartu" data-tipe="${k.tipe}">
      <span class="lencana">${k.kelas}</span>
      <img src="${k.foto}" alt="Kartu ${k.nama}">
      <em>Anniversary Edition</em>
      <h3>${k.nama}</h3>
      <p class="cerita">${k.cerita}</p>
      <small>Tipe ${k.tipe} · Tersisa ${sisa} dari ${k.stok}</small>
      <p class="harga">${rupiah(k.harga)}</p>
      <button data-tambah="${i}" ${sisa === 0 ? "disabled" : ""}>${teks}</button>
    </article>`;
  }).join("");
  tampilAlbum();

  const baris = KARTU.map((k, i) =>
    keranjang[i]
      ? `<li><span>${k.nama} x${keranjang[i]}</span><span>${rupiah(k.harga * keranjang[i])} <button data-hapus="${i}">Hapus</button></span></li>`
      : "",
  ).join("");
  $("isi").innerHTML =
    baris + barisGacha() || "<li>Keranjang masih kosong.</li>";

  const jumlah = keranjang.reduce((a, b) => a + b, 0) + tagihan.length;
  $("jumlah").textContent = jumlah;
  $("total").textContent = "Total: " + rupiah(hitungTotal());
  $("bayar").disabled = jumlah === 0 || memutar;
}

function barisGacha() {
  return tagihan
    .slice(0, memutar ? -1 : undefined)
    .map(
      (i) =>
        `<li><span>Gacha: ${KARTU[i].nama}</span><span>${rupiah(BIAYA_GACHA)}</span></li>`,
    )
    .join("");
}

function hitungTotal() {
  const beli = KARTU.reduce((t, k, i) => t + k.harga * keranjang[i], 0);
  return beli + tagihan.length * BIAYA_GACHA;
}

document.addEventListener("click", (e) => {
  const { tambah, hapus } = e.target.dataset;
  if (tambah !== undefined) {
    keranjang[tambah]++;
    notif(`${KARTU[tambah].nama} masuk ke keranjang`);
  } else if (hapus !== undefined) keranjang[hapus]--;
  else return;
  $("pesan").textContent = "";
  tampil();
});

const metode = () =>
  document.querySelector('input[name="metode"]:checked').value;

$("bayar").onclick = () => {
  if (!$("nama").value.trim()) {
    $("pesan").textContent = "Isi nama pembeli dulu.";
    return;
  }
  $("struk").innerHTML = `<h2>Konfirmasi pembayaran</h2>
    <ul>${$("isi").innerHTML}</ul>
    <p class="harga">${rupiah(hitungTotal())}</p>
    <p>Metode: ${metode()}</p>`;
  $("struk")
    .querySelectorAll("button")
    .forEach((b) => b.remove());
  $("konfirmasi").hidden = false;
  $("tutup").textContent = "Kembali";
  $("dialog").showModal();
};

$("konfirmasi").onclick = () => {
  const total = hitungTotal();
  const nomor = "PKD-" + Date.now().toString().slice(-6);
  const stok0 = keranjang.map(
    (n, i) => n + tagihan.filter((t) => t === i).length,
  );
  stok = stok.map((s, i) => s - keranjang[i]);
  keranjang = KARTU.map(() => 0);
  KARTU.forEach((k, i) => (album[i] += stok0[i]));
  tagihan = [];
  simpan();
  tampil();
  $("struk").innerHTML = `<div class="sukses">✓</div>
    <h2>Pembayaran berhasil</h2>
    <p>No. pesanan ${nomor}</p>
    <p class="harga">${rupiah(total)}</p>
    <p id="pembeli"></p>`;
  $("pembeli").textContent = `Terima kasih, ${$("nama").value.trim()}!`;
  $("konfirmasi").hidden = true;
  $("tutup").textContent = "Selesai";
};

$("tutup").onclick = () => $("dialog").close();

tampil();

function notif(teks) {
  $("notif").textContent = teks;
  $("notif").classList.add("muncul");
  clearTimeout(notif.waktu);
  notif.waktu = setTimeout(() => $("notif").classList.remove("muncul"), 2000);
}

$("pajang").innerHTML = [3, 5, 4]
  .map((i) => `<img src="${KARTU[i].foto}" alt="Kartu ${KARTU[i].nama}">`)
  .join("");

$("produk").onpointermove = (e) => {
  const kartu = e.target.closest(".kartu");
  if (!kartu || e.pointerType !== "mouse") return;
  const r = kartu.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  kartu.style.transform = `perspective(700px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
};
$("produk").onpointerout = (e) => {
  const kartu = e.target.closest(".kartu");
  if (kartu) kartu.style.transform = "";
};

const nav = document.querySelector("nav");
const linkKeranjang = nav.querySelector('a[href="#keranjang"]');
const menu = document.createElement("div");
menu.className = "menu";
$("album").closest("section").id = "album-saya";
document.querySelector("details").closest("section").id = "tanya";
menu.innerHTML = [
  ["gacha", "Gacha"],
  ["koleksi", "Koleksi"],
  ["album-saya", "Album"],
  ["tanya", "Tanya Kolektor"],
]
  .map(([id, teks]) => `<a href="#${id}">${teks}</a>`)
  .join("");
menu.append(linkKeranjang);
nav.append(menu);

const detail = document.createElement("dialog");
document.body.append(detail);
$("produk").addEventListener("click", (e) => {
  if (e.target.tagName !== "IMG") return;
  const k = KARTU.find((k) => e.target.alt === `Kartu ${k.nama}`);
  detail.innerHTML = `<img class="besar" src="${k.foto}" alt="Kartu ${k.nama}">
    <h2>${k.nama}</h2>
    <p>${k.cerita}</p>
    <p class="harga">${rupiah(k.harga)}</p>
    <form method="dialog"><button>Tutup</button></form>`;
  detail.showModal();
});

const keAtas = document.createElement("button");
keAtas.id = "ke-atas";
keAtas.textContent = "↑";
keAtas.setAttribute("aria-label", "Kembali ke atas");
keAtas.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
document.body.append(keAtas);
window.addEventListener("scroll", () =>
  keAtas.classList.toggle("muncul", window.scrollY > 500),
);

if ("IntersectionObserver" in window) {
  const pengamat = new IntersectionObserver((daftar) => {
    daftar.forEach((d) => {
      if (!d.isIntersecting) return;
      d.target.classList.add("tampak");
      pengamat.unobserve(d.target);
    });
  });
  document.querySelectorAll("main section").forEach((s) => {
    s.classList.add("muncul-halus");
    pengamat.observe(s);
  });
}

$("filter")?.remove();

const selesaikanBayar = $("konfirmasi").onclick;
$("konfirmasi").onclick = () => {
  const dibeli = keranjang.map(
    (n, i) => n + tagihan.filter((t) => t === i).length,
  );
  const pemilik = $("nama").value.trim();
  selesaikanBayar();
  const tanggal = new Date().toLocaleDateString("id-ID", { dateStyle: "long" });
  KARTU.forEach((k, i) => {
    for (let n = dibeli[i] - 1; n >= 0; n--) {
      const edisi = k.stok - stok[i] - n;
      const lembar = document.createElement("div");
      lembar.className = "sertifikat";
      lembar.innerHTML = `<small>Pokedek · Anniversary Limited Edition</small>
        <h3>Sertifikat Kepemilikan</h3>
        <img src="${k.foto}" alt="Kartu ${k.nama}">
        <p>Diberikan kepada</p>
        <p class="pemilik"></p>
        <p><b>${k.nama}</b> · ${k.kelas}</p>
        <p>Edisi ${edisi} dari ${k.stok}</p>
        <small>${tanggal}</small>`;
      lembar.querySelector(".pemilik").textContent = pemilik;
      $("struk").append(lembar);
    }
  });
  const cetak = document.createElement("button");
  cetak.textContent = "Cetak / simpan PDF";
  cetak.onclick = () => window.print();
  $("struk").append(cetak);
};
