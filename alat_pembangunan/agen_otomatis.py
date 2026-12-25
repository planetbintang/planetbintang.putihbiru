#!/usr/bin/env python3
"""Agen pembangunan bertahap PlanetBintang PutihBiru."""

import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

AKAR = Path.cwd()
DAFTAR = AKAR / "alat_pembangunan" / "daftar_100_pembangunan.md"
STATUS = AKAR / "alat_pembangunan" / "status_pembangunan.json"
MODEL = os.environ.get("OPENAI_MODEL", "").strip()
KUNCI = os.environ.get("OPENAI_API_KEY", "").strip()
BATAS_BERKAS = 4
BATAS_KONTEKS = 48000
BATAS_UKURAN = 160000
LARANGAN = (".git/", ".github/", "alat_pembangunan/", "tests/",
            "node_modules/", "vendor/", "dist/", "build/")
EKSTENSI = {".html", ".css", ".js", ".mjs", ".cjs", ".py", ".md", ".json", ".yml", ".yaml", ".toml"}

def jalankan(perintah):
    hasil = subprocess.run(perintah, cwd=AKAR, check=True, text=True, capture_output=True)
    return hasil.stdout

def muat_status():
    if STATUS.exists():
        try:
            data = json.loads(STATUS.read_text(encoding="utf-8"))
            if isinstance(data, dict) and isinstance(data.get("nomor_aktif"), int):
                return data
        except (OSError, json.JSONDecodeError):
            pass
    return {"nomor_aktif": 1, "selesai": [], "riwayat": []}

def daftar_tugas():
    folder = AKAR / "alat_pembangunan"
    teks = [
        (folder / "daftar_100_pembangunan.md").read_text(encoding="utf-8"),
        (folder / "daftar_100_pembangunan_lanjutan.md").read_text(encoding="utf-8"),
        (folder / "daftar_100_pembangunan_tahap_ketiga.md").read_text(encoding="utf-8"),
        (folder / "daftar_100_pembangunan_tahap_keempat.md").read_text(encoding="utf-8"),
        (folder / "daftar_100_pembangunan_tahap_kelima.md").read_text(encoding="utf-8"),
        (folder / "daftar_100_pembangunan_tahap_keenam.md").read_text(encoding="utf-8"),
    ]
    kelompok = [re.findall(r"^(\d+)\. (.+)$", bagian, flags=re.MULTILINE) for bagian in teks]
    rentang = [range(1, 101), range(101, 201), range(201, 301), range(301, 401), range(401, 501), range(501, 601)]
    for indeks, hasil in enumerate(kelompok):
        nomor = [int(nilai) for nilai, _ in hasil]
        if nomor != list(rentang[indeks]):
            awal = rentang[indeks].start
            akhir = rentang[indeks].stop - 1
            raise RuntimeError("Daftar pembangunan harus berurutan dari " + str(awal) + " sampai " + str(akhir) + ".")
    return [judul for hasil in kelompok for _, judul in hasil]

def ambil_konteks():
    terpilih = []
    ukuran = 0
    for nama in jalankan(["git", "ls-files"]).splitlines():
        p = Path(nama)
        if any(nama.startswith(x) for x in LARANGAN):
            continue
        if p.suffix.lower() not in EKSTENSI or not p.is_file():
            continue
        try:
            if p.stat().st_size > 20000:
                continue
            isi = p.read_text(encoding="utf-8")
        except (OSError, UnicodeDecodeError):
            continue
        bagian = "\n===== BERKAS: " + nama + " =====\n" + isi + "\n"
        if ukuran + len(bagian) > BATAS_KONTEKS:
            break
        terpilih.append(bagian)
        ukuran += len(bagian)
    return "".join(terpilih)

def panggil_model(prompt):
    isi = {
        "model": MODEL,
        "input": [
            {"role": "system", "content": [
                {"type": "input_text", "text":
                 "Anda agen pemeliharaan perangkat lunak senior PlanetBintang PutihBiru. "
                 "Kerjakan tepat satu sasaran. Jangan mengarang hasil uji, layanan, kredensial, "
                 "atau kemampuan backend. Pertahankan kode lama dan buat perubahan terkecil yang "
                 "fungsional. Jangan mengubah pengujian, workflow, skrip agen, dependensi, atau "
                 "konfigurasi rahasia. Jangan membuat berkas baru kecuali mutlak diperlukan. "
                 "Teks antarmuka dan komentar baru menggunakan bahasa Indonesia. Kembalikan JSON murni."}
            ]},
            {"role": "user", "content": [{"type": "input_text", "text": prompt}]}
        ],
        "text": {"format": {"type": "json_object"}}
    }
    req = urllib.request.Request(
        "https://api.openai.com/v1/responses",
        data=json.dumps(isi).encode("utf-8"),
        headers={"Authorization": "Bearer " + KUNCI, "Content-Type": "application/json"},
        method="POST")
    try:
        with urllib.request.urlopen(req, timeout=180) as jawaban:
            data = json.loads(jawaban.read().decode("utf-8"))
    except urllib.error.HTTPError as galat:
        rincian = galat.read().decode("utf-8", errors="replace")[:1200]
        raise RuntimeError("Permintaan model gagal (" + str(galat.code) + "): " + rincian)
    teks = data.get("output_text")
    if not teks:
        potongan = []
        for item in data.get("output", []):
            for konten in item.get("content", []):
                if konten.get("type") == "output_text":
                    potongan.append(konten.get("text", ""))
        teks = "\n".join(potongan)
    if not teks:
        raise RuntimeError("Model tidak mengembalikan isi keluaran.")
    hasil = json.loads(teks)
    if not isinstance(hasil, dict) or not isinstance(hasil.get("files"), list):
        raise RuntimeError("Format jawaban agen tidak sesuai.")
    return hasil

def validasi_jalur(nama):
    if not isinstance(nama, str) or not nama or nama.startswith("/") or "\\" in nama:
        raise RuntimeError("Jalur berkas tidak sah.")
    if ".." in nama or ":" in nama or any(nama.startswith(x) for x in LARANGAN):
        raise RuntimeError("Agen tidak diizinkan mengubah jalur: " + nama)
    p = (AKAR / nama).resolve()
    if AKAR.resolve() not in p.parents:
        raise RuntimeError("Jalur keluar dari repositori.")
    if p.suffix.lower() not in EKSTENSI:
        raise RuntimeError("Jenis berkas tidak diizinkan: " + nama)
    return p

def utama():
    if not KUNCI or not MODEL:
        print("MODE LOKAL: tidak ada kunci API atau variabel model. Agen menjalankan pemeriksaan repositori melalui langkah workflow, tetapi tidak menghasilkan kode dengan AI dan tidak memajukan nomor pembangunan.")
        print("Nomor pembangunan yang menunggu:", muat_status()["nomor_aktif"])
        return 0
    tugas = daftar_tugas()
    status = muat_status()
    nomor = status["nomor_aktif"]
    if nomor > len(tugas):
        print("Seluruh " + str(len(tugas)) + " sasaran pembangunan telah ditandai selesai.")
        return 0

    konteks = ambil_konteks()
    berkas = jalankan(["git", "ls-files"]).splitlines()
    prompt = (
        "Repositori: planetbintang/planetbintang.putihbiru\nCabang: io\n"
        "Nomor sasaran: " + str(nomor) + " dari " + str(len(tugas)) + "\nSasaran: " + tugas[nomor - 1] + "\n\n"
        "Status terdahulu:\n" + json.dumps(status, ensure_ascii=False) + "\n\n"
        "Daftar berkas:\n" + "\n".join(berkas[:700]) + "\n\n"
        "Isi kode:\n" + konteks + "\n\n"
        "Periksa kode yang tersedia. Implementasikan bagian aman dan nyata. Jika layanan eksternal, "
        "kredensial, atau backend tidak tersedia, jangan berpura-pura mengaktifkannya. Jika tidak ada "
        "perubahan aman yang bisa diuji, kembalikan files kosong.\n"
        "Kembalikan JSON dengan bentuk {\"ringkasan\":\"...\",\"files\":["
        "{\"path\":\"jalur/relatif\",\"content\":\"isi lengkap berkas\",\"reason\":\"alasan\"}]}. "
        "Maksimal " + str(BATAS_BERKAS) + " berkas dan " + str(BATAS_UKURAN) +
        " karakter per berkas. Utamakan berkas sumber yang sudah ada. Jangan sertakan markdown."
    )
    hasil = panggil_model(prompt)
    perubahan = hasil["files"]
    if not perubahan:
        print("Tidak ada perubahan aman; nomor aktif tidak dimajukan.")
        print(hasil.get("ringkasan", ""))
        return 0
    if len(perubahan) > BATAS_BERKAS:
        raise RuntimeError("Agen melebihi batas jumlah berkas.")

    tertulis = []
    for item in perubahan:
        if not isinstance(item, dict) or not isinstance(item.get("content"), str):
            raise RuntimeError("Struktur perubahan berkas tidak sah.")
        p = validasi_jalur(item.get("path"))
        isi = item["content"]
        if len(isi) > BATAS_UKURAN or not isi.strip():
            raise RuntimeError("Isi berkas kosong atau terlalu besar.")
        if p.exists() and not p.is_file():
            raise RuntimeError("Jalur tujuan bukan berkas.")
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(isi, encoding="utf-8")
        tertulis.append({"path": item["path"], "reason": item.get("reason", "")})

    status.setdefault("selesai", []).append(nomor)
    status.setdefault("riwayat", []).append({
        "nomor": nomor, "sasaran": tugas[nomor - 1],
        "ringkasan": hasil.get("ringkasan", ""), "berkas": tertulis})
    status["nomor_aktif"] = nomor + 1
    STATUS.write_text(json.dumps(status, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"nomor": nomor, "ringkasan": hasil.get("ringkasan"),
                      "berkas": tertulis}, ensure_ascii=False))
    return 0

if __name__ == "__main__":
    try:
        sys.exit(utama())
    except Exception as galat:
        print("PEMBANGUNAN DIHENTIKAN: " + str(galat), file=sys.stderr)
        sys.exit(1)
