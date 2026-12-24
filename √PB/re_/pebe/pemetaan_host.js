const polaNama = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)(?:\.(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?))*$/i;

function ipV4(s) {
  const bagian = s.split(".");
  return bagian.length === 4 && bagian.every(x => /^\d{1,3}$/.test(x) && Number(x) <= 255);
}

function ipV6(s) {
  if (!s.includes(":") || !/^[0-9a-f:]+$/i.test(s)) return false;
  try {
    const nama = new URL("http://[" + s + "]/").hostname;
    return nama.toLowerCase() === "[" + s.toLowerCase() + "]";
  } catch {
    return false;
  }
}

export function sahkanAlamat(alamat) {
  return ipV4(alamat) || ipV6(alamat);
}

export function sahkanNamaHost(nama) {
  if (nama === "localhost") return true;
  return polaNama.test(nama) && !nama.startsWith(".") && !nama.endsWith(".");
}

export function bacaPemetaanHost(teks) {
  if (typeof teks !== "string") throw new TypeError("Isi pemetaan harus berupa teks.");
  const hasil = [];
  const kesalahan = [];
  const namaTerpakai = new Map();

  teks.replace(/^\uFEFF/, "").split(/\r?\n/).forEach((baris, indeks) => {
    const bersih = baris.replace(/#.*/, "").trim();
    if (!bersih) return;
    const kolom = bersih.split(/\s+/);
    if (kolom.length < 2) {
      kesalahan.push({baris: indeks + 1, pesan: "Baris harus memuat alamat IP dan nama host."});
      return;
    }
    const [alamat, ...nama] = kolom;
    if (!sahkanAlamat(alamat)) {
      kesalahan.push({baris: indeks + 1, pesan: "Alamat IP tidak sah: " + alamat});
      return;
    }
    const tidakSah = nama.filter(x => !sahkanNamaHost(x));
    if (tidakSah.length) {
      kesalahan.push({baris: indeks + 1, pesan: "Nama host tidak sah: " + tidakSah.join(", ")});
      return;
    }
    for (const host of nama) {
      const kunci = host.toLowerCase();
      if (namaTerpakai.has(kunci)) {
        kesalahan.push({baris: indeks + 1, pesan: "Nama host ganda: " + host + " (baris " + namaTerpakai.get(kunci) + ")."});
        continue;
      }
      namaTerpakai.set(kunci, indeks + 1);
      hasil.push({alamat, host, baris: indeks + 1});
    }
  });

  return {pemetaan: hasil, kesalahan, sah: kesalahan.length === 0};
}

export function tulisPemetaanHost(pemetaan) {
  if (!Array.isArray(pemetaan)) throw new TypeError("Pemetaan harus berupa daftar.");
  const baris = [];
  for (const item of pemetaan) {
    if (!item || !sahkanAlamat(String(item.alamat)) || !sahkanNamaHost(String(item.host))) {
      throw new TypeError("Data pemetaan mengandung alamat atau nama host yang tidak sah.");
    }
    baris.push(String(item.alamat) + " " + String(item.host));
  }
  return baris.join("\n") + (baris.length ? "\n" : "");
}
