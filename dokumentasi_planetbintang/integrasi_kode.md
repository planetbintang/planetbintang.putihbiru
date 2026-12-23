# Pokok Integrasi dan Kode PlanetBintang PutihBiru

## Tujuan
- Mendaftarkan identitas sistem pada objek `window.PB`.
- Mengirim peristiwa `pb:sistem:terdaftar`.
- Meneruskan data pendaftaran ke indeks dokumentasi.
- Menjadi jembatan komunikasi antarkomponen pada peramban.

## Kode pendaftaran
```javascript
(function () {
  "use strict";
  const pb = window.PB = window.PB || {};
  pb.sistem = pb.sistem || {};
  pb.sistem["planetbintang.putihbiru"] = {
    nama: "planetbintang.putihbiru",
    jenis: "Pusat sistem PlanetBintang PutihBiru",
    repositori: "https://github.com/planetbintang/planetbintang.putihbiru",
    cabang: "io",
    status: "terdaftar",
    waktu: new Date().toISOString()
  };
  window.dispatchEvent(new CustomEvent("pb:sistem:terdaftar", {
    detail: pb.sistem["planetbintang.putihbiru"]
  }));
})();
```

## Kode penerima peristiwa
```javascript
window.addEventListener("pb:sistem:terdaftar", function (event) {
  const sistem = event.detail;
  if (!sistem || !sistem.nama) return;
  document.dispatchEvent(new CustomEvent("pb:indeks:diperbarui", {
    detail: sistem
  }));
});
```

## Batas integrasi
- Kode berjalan pada lingkungan peramban.
- Kode ini tidak menyediakan autentikasi atau penyimpanan backend.
- Akses repositori privat dan operasi tulis wajib melalui backend dengan otorisasi.
- Status aktif harus dibuktikan melalui pengujian koneksi dan fungsi.
