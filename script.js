// Ganti dengan nomor WhatsApp toko (format 62..., tanpa tanda + atau spasi)
const NOMOR_WA = "085758669690";

const produk = [
  { id: 1, nama: "Polo Navy",    kategori: "polo",   harga: 95000,  warna: "#1f3a5f" },
  { id: 2, nama: "Polo Merah",   kategori: "polo",   harga: 95000,  warna: "#b23a3a" },
  { id: 3, nama: "Polo Hijau",   kategori: "polo",   harga: 99000,  warna: "#3d6b4f" },
  { id: 4, nama: "Kemeja Putih", kategori: "kemeja", harga: 135000, warna: "#eeeeee" },
  { id: 5, nama: "Kemeja Biru",  kategori: "kemeja", harga: 140000, warna: "#6f9fd8" },
  { id: 6, nama: "Kemeja Hitam", kategori: "kemeja", harga: 145000, warna: "#2b2b2b" }
];

let keranjang = [];
try { keranjang = JSON.parse(localStorage.getItem("keranjang")) || []; } catch (e) {}

const $ = (id) => document.getElementById(id);
const rupiah = (angka) => "Rp" + angka.toLocaleString("id-ID");

// Gambar baju sederhana (bisa diganti foto asli dengan tag <img>)
function gambarBaju(warna) {
  return `<svg viewBox="0 0 200 200">
    <path fill="${warna}" stroke="#555" stroke-width="2"
      d="M70 30 L30 50 L15 95 L45 105 L55 85 L55 175 L145 175 L145 85 L155 105 L185 95 L170 50 L130 30 L100 45 Z"/>
    <path fill="#fff" stroke="#555" stroke-width="2"
      d="M70 30 L100 45 L85 62 Z M130 30 L100 45 L115 62 Z"/>
    <circle cx="100" cy="68" r="3" fill="#888"/>
    <circle cx="100" cy="85" r="3" fill="#888"/>
  </svg>`;
}

function tampilkanProduk() {
  const kata = $("cari").value.toLowerCase();
  const kategori = $("kategori").value;
  const hasil = produk.filter(p =>
    p.nama.toLowerCase().includes(kata) &&
    (kategori === "semua" || p.kategori === kategori)
  );

  $("daftarProduk").innerHTML = hasil.map(p => `
    <div class="kartu">
      ${gambarBaju(p.warna)}
      <h3>${p.nama}</h3>
      <p class="harga">${rupiah(p.harga)}</p>
      <select id="ukuran-${p.id}" aria-label="Ukuran">
        <option>S</option><option selected>M</option><option>L</option><option>XL</option>
      </select>
      <button class="btn" onclick="tambah(${p.id})">Tambah</button>
    </div>`).join("") || "<p>Produk tidak ditemukan.</p>";
}

function tambah(id) {
  const ukuran = $("ukuran-" + id).value;
  const item = keranjang.find(i => i.id === id && i.ukuran === ukuran);
  if (item) item.qty++;
  else keranjang.push({ id, ukuran, qty: 1 });
  simpan();
  $("keranjang").classList.add("buka");
}

function ubahQty(index, perubahan) {
  keranjang[index].qty += perubahan;
  if (keranjang[index].qty <= 0) keranjang.splice(index, 1);
  simpan();
}

function hitungTotal() {
  return keranjang.reduce((t, i) => t + produk.find(p => p.id === i.id).harga * i.qty, 0);
}

function simpan() {
  try { localStorage.setItem("keranjang", JSON.stringify(keranjang)); } catch (e) {}
  tampilkanKeranjang();
}

function tampilkanKeranjang() {
  $("isiKeranjang").innerHTML = keranjang.map((i, index) => {
    const p = produk.find(x => x.id === i.id);
    return `
      <div class="item baris">
        <div>
          <strong>${p.nama} (${i.ukuran})</strong><br>${rupiah(p.harga * i.qty)}
        </div>
        <div>
          <button class="btn kecil" onclick="ubahQty(${index}, -1)">-</button>
          ${i.qty}
          <button class="btn kecil" onclick="ubahQty(${index}, 1)">+</button>
        </div>
      </div>`;
  }).join("") || "<p>Keranjang masih kosong.</p>";

  $("jumlah").textContent = keranjang.reduce((t, i) => t + i.qty, 0);
  $("total").textContent = rupiah(hitungTotal());
}

$("cari").addEventListener("input", tampilkanProduk);
$("kategori").addEventListener("change", tampilkanProduk);
$("btnKeranjang").addEventListener("click", () => $("keranjang").classList.add("buka"));
$("btnTutup").addEventListener("click", () => $("keranjang").classList.remove("buka"));

$("formPesan").addEventListener("submit", (e) => {
  e.preventDefault();
  if (keranjang.length === 0) return alert("Keranjang masih kosong.");

  const daftar = keranjang.map(i => {
    const p = produk.find(x => x.id === i.id);
    return `- ${p.nama} (${i.ukuran}) x${i.qty}`;
  }).join("\n");

  const pesan = `Halo, saya ingin memesan:\n${daftar}\nTotal: ${rupiah(hitungTotal())}\nNama: ${$("nama").value}\nAlamat: ${$("alamat").value}`;
  window.open(`https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(pesan)}`, "_blank");
});

tampilkanProduk();
tampilkanKeranjang();
