# Integrasi dan Kode Sistem — planetbintang.putihbiru

Kode berikut aktif pada peramban untuk mendaftarkan pusat sistem dan menerbitkan peristiwa yang dapat diterima komponen lain.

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

## Penerima peristiwa
```javascript
window.addEventListener("pb:sistem:terdaftar", function (event) {
  const sistem = event.detail;
  if (!sistem || !sistem.nama) return;
  document.dispatchEvent(new CustomEvent("pb:indeks:diperbarui", {detail: sistem}));
});
```

Kode ini mengaktifkan komunikasi peristiwa pada peramban. Akses repositori privat, penyimpanan, autentikasi, dan operasi tulis tetap harus melalui layanan backend dengan otorisasi yang sah.
