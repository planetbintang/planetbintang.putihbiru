/* Mesin uraian khusus untuk seluruh dokumentasi PlanetBintang. */
(function () {
  "use strict";

  const rapikan = (nilai) => String(nilai || "").replace(/\s+/g, " ").trim();
  const buat = (nama, isi, kelas) => {
    const elemen = document.createElement(nama);
    if (kelas) elemen.className = kelas;
    elemen.textContent = isi;
    return elemen;
  };

  const profil = [
    {
      nama: "jaringan_domain",
      kata: /domain|dns|ip\b|alamat jaringan|registri|registrar|apnic|iana|pandi|icann|ietf/i,
      bidang: ["nama_domain", "zona_dns", "alamat_ip", "catatan_registrasi", "status_resolusi"],
      proses: ["periksa_format_domain", "petakan_server_nama", "periksa_delegasi", "uji_resolusi", "catat_perubahan"],
      hasil: ["hasil_pemeriksaan_domain", "jawaban_resolusi", "riwayat_delegasi"],
      rincian: [
        ["Identitas nama dan ruang alamat", "Uraikan nama domain atau alamat yang menjadi objek pembahasan, aturan penulisan, batas kewenangan, dan pihak yang mengelolanya. Objek ini harus dibedakan dari alamat IP, nama host, dan alamat layanan."],
        ["Zona dan catatan DNS", "Jelaskan fungsi zona serta catatan A, AAAA, CNAME, MX, NS, TXT, dan SOA sesuai kebutuhan. Setiap catatan harus memiliki nilai, tujuan, masa berlaku, dan penanggung jawab perubahan."],
        ["Delegasi dan jalur resolusi", "Terangkan hubungan induk dan anak zona, peladen nama otoritatif, peladen rekursif, cache, serta urutan pencarian sampai nama dapat diterjemahkan menjadi alamat tujuan."],
        ["Pemeriksaan dan pemulihan jaringan", "Rinci pemeriksaan sintaks, delegasi, propagasi, jawaban DNS, konektivitas, dan masa berlaku. Sertakan langkah pemulihan apabila catatan salah atau layanan nama tidak menjawab."],
        ["Batas kewenangan dan bukti", "Bedakan fungsi pengelola kebijakan, registri, registrar, penyedia jaringan, dan pemilik domain. Simpan hasil pemeriksaan, waktu pengujian, sumber data, serta bukti perubahan."]
      ]
    },
    {
      nama: "keamanan",
      kata: /keamanan|integritas|sertifikat|tls|https|enkripsi|akses|izin|autentikasi|otorisasi|audit|ancaman|hash|sha/i,
      bidang: ["identitas_peminta", "hak_akses", "objek_dilindungi", "bukti_integritas", "catatan_audit"],
      proses: ["verifikasi_identitas", "periksa_hak_akses", "validasi_integritas", "catat_peristiwa", "tangani_insiden"],
      hasil: ["keputusan_akses", "hasil_verifikasi", "jejak_audit"],
      rincian: [
        ["Aset dan batas perlindungan", "Identifikasi data, berkas, akun, layanan, dan antarmuka yang dilindungi. Tetapkan ancaman yang relevan, dampak jika terjadi penyalahgunaan, serta batas sistem yang wajib dijaga."],
        ["Identitas dan kewenangan", "Jelaskan cara identitas pengguna atau layanan dibuktikan, bagaimana hak minimum diberikan, dan kapan izin ditolak. Pisahkan autentikasi dari otorisasi agar keputusan akses dapat diaudit."],
        ["Pemeriksaan integritas", "Uraikan pembentukan nilai hash, pembandingan sidik berkas, validasi sertifikat, dan pemeriksaan perubahan. Nilai hash menjadi bukti kesamaan data, bukan bukti bahwa sumbernya otomatis tepercaya."],
        ["Penanganan kejadian", "Susun alur deteksi, pembatasan dampak, pencatatan waktu, pengamanan bukti, pemulihan, dan peninjauan setelah insiden. Hindari menghapus jejak yang diperlukan untuk audit."],
        ["Uji kendali dan status", "Rinci pengujian akses sah, akses terlarang, perubahan tidak sah, kedaluwarsa sertifikat, serta pemulihan. Nyatakan kendali aktif hanya jika telah diuji pada lingkungan sasaran."]
      ]
    },
    {
      nama: "transaksi_keuangan",
      kata: /transaksi|pembayaran|tagihan|pengembalian|saldo|biaya|rekening|penagihan|pesanan|pembelian/i,
      bidang: ["identitas_transaksi", "akun_pembayar", "nilai_tagihan", "status_pembayaran", "bukti_transaksi"],
      proses: ["buat_tagihan", "hitung_total", "periksa_pembayaran", "tetapkan_status", "rekonsiliasi"],
      hasil: ["rincian_tagihan", "status_transaksi", "bukti_pembayaran"],
      rincian: [
        ["Pihak dan identitas transaksi", "Tetapkan pihak pembeli, penerima pembayaran, nomor transaksi, waktu pembuatan, serta hubungan transaksi dengan akun dan pesanan. Identitas harus unik agar pencatatan tidak tertukar."],
        ["Perhitungan nilai dan kewajiban", "Jelaskan dasar harga, jumlah barang atau layanan, potongan, pajak, biaya tambahan, dan total akhir. Setiap komponen harus dapat dihitung ulang dari data sumber."],
        ["Konfirmasi dan perubahan status", "Terangkan status menunggu, berhasil, gagal, dibatalkan, dan dikembalikan. Perubahan status harus mengikuti bukti dari penyedia pembayaran, bukan hanya perubahan tampilan."],
        ["Pengembalian dan rekonsiliasi", "Rinci syarat pengembalian, nilai yang dikembalikan, referensi transaksi asal, pencocokan catatan, serta penanganan selisih antara sistem internal dan penyedia pembayaran."],
        ["Perlindungan dan audit transaksi", "Jelaskan pembatasan akses data keuangan, penyamaran informasi sensitif, pencegahan pengiriman ganda, serta penyimpanan bukti yang dapat ditelusuri."]
      ]
    },
    {
      nama: "data_penyimpanan",
      kata: /data|penyimpanan|basis data|database|berkas|filemanager|cadangan|pemulihan|arsip|direktori|repositori/i,
      bidang: ["sumber_data", "skema_data", "hak_baca_tulis", "lokasi_penyimpanan", "versi_data"],
      proses: ["terima_data", "validasi_skema", "simpan_perubahan", "buat_indeks", "uji_pemulihan"],
      hasil: ["rekaman_tersimpan", "status_penyimpanan", "riwayat_perubahan"],
      rincian: [
        ["Klasifikasi dan asal data", "Kelompokkan data menurut pemilik, tujuan, tingkat kerahasiaan, format, dan sumber perolehannya. Catat asal data agar setiap rekaman dapat ditelusuri."],
        ["Struktur dan aturan penyimpanan", "Definisikan nama bidang, tipe nilai, kunci utama, relasi, batas ukuran, serta aturan data wajib. Perubahan struktur harus memiliki versi dan alasan."],
        ["Operasi baca dan tulis", "Jelaskan proses membuat, membaca, memperbarui, memindahkan, dan menghapus data. Setiap operasi perlu memeriksa izin, konsistensi, serta kemungkinan konflik perubahan."],
        ["Cadangan dan pemulihan", "Tetapkan jadwal pencadangan, lokasi salinan, retensi, pemeriksaan hasil, dan uji pemulihan. Cadangan dinyatakan berguna setelah proses pemulihan berhasil diperiksa."],
        ["Kualitas dan jejak data", "Uraikan pemeriksaan duplikasi, nilai kosong, format keliru, perubahan tidak wajar, dan keterkaitan antarrekanan. Simpan riwayat yang diperlukan untuk audit."]
      ]
    },
    {
      nama: "kecerdasan_otomatis",
      kata: /ai\b|kecerdasan buatan|mesin ai|otomatis|agen|model|inferensi|pelatihan|pengendalian otomatis/i,
      bidang: ["permintaan_pengguna", "konteks_kerja", "aturan_kebijakan", "hasil_model", "persetujuan_tindakan"],
      proses: ["terima_perintah", "periksa_kebijakan", "olah_konteks", "hasilkan_rekomendasi", "minta_persetujuan"],
      hasil: ["jawaban_mesin", "rencana_tindakan", "catatan_keputusan"],
      rincian: [
        ["Tujuan kecerdasan dan batas tugas", "Jelaskan pekerjaan yang boleh dibantu mesin, jenis keputusan yang tetap memerlukan manusia, serta keluaran yang diharapkan. Hindari menyamakan saran model dengan keputusan yang telah disahkan."],
        ["Konteks, masukan, dan sumber", "Uraikan data yang diterima, cara konteks dipilih, batas ukuran, perlindungan informasi, dan pemeriksaan relevansi. Sumber yang tidak tersedia atau tidak tepercaya harus ditandai."],
        ["Penalaran operasional dan kendali", "Jelaskan tahapan pemrosesan, pemilihan alat, pemeriksaan aturan, serta pembatasan tindakan. Perintah yang mengubah data atau layanan harus melewati izin yang sesuai."],
        ["Evaluasi mutu keluaran", "Tetapkan ukuran ketepatan, kelengkapan, konsistensi, keterlacakan, dan tingkat kesalahan. Bandingkan hasil terhadap kasus uji yang mewakili penggunaan sebenarnya."],
        ["Persetujuan dan pengawasan", "Tentukan tindakan yang membutuhkan persetujuan operator, cara membatalkan perubahan, pencatatan keputusan, serta prosedur ketika mesin menghasilkan keluaran yang tidak aman."]
      ]
    },
    {
      nama: "antarmuka",
      kata: /antarmuka|tampilan|navigasi|dasbor|menu|jendela|keyboard|pencerminan|browser|peramban|webview/i,
      bidang: ["peran_pengguna", "aksi_antarmuka", "keadaan_tampilan", "tujuan_navigasi", "hasil_interaksi"],
      proses: ["muat_tampilan", "baca_interaksi", "validasi_aksi", "perbarui_keadaan", "beri_respons"],
      hasil: ["tampilan_terbarui", "tujuan_terpilih", "pesan_status"],
      rincian: [
        ["Susunan dan hierarki visual", "Jabarkan posisi identitas, navigasi, area kerja, informasi status, dan tindakan utama. Urutan visual harus membantu pengguna mengenali fungsi tanpa menebak."],
        ["Perilaku kendali antarmuka", "Terangkan respons tombol, menu, bidang masukan, dialog, jendela, dan pintasan. Setiap kendali harus memiliki tindakan yang jelas serta umpan balik setelah digunakan."],
        ["Perpindahan dan konteks halaman", "Rinci asal dan tujuan navigasi, parameter yang dibawa, perilaku kembali, serta penanganan tautan yang tidak dikenal. Konteks pengguna tidak boleh hilang tanpa pemberitahuan."],
        ["Aksesibilitas dan adaptasi layar", "Uji keterbacaan, fokus papan ketik, label kendali, kontras, ukuran layar, dan perilaku ketika jaringan lambat. Antarmuka harus tetap dapat dipahami dalam kondisi terbatas."],
        ["Uji interaksi dan kegagalan", "Periksa aksi berulang, masukan kosong, respons terlambat, dialog tertutup, dan kegagalan pemuatan. Catat hasil agar masalah antarmuka dapat direproduksi."]
      ]
    },
    {
      nama: "protokol_routing",
      kata: /protokol|pb:\/\/|uri|url|routing|rute|ekstensi|format|skema alamat/i,
      bidang: ["skema_protokol", "alamat_sumber", "parameter_rute", "tujuan_layanan", "hasil_resolusi"],
      proses: ["urai_skema", "validasi_alamat", "petakan_rute", "periksa_tujuan", "kirim_permintaan"],
      hasil: ["rute_terpilih", "tujuan_resolusi", "status_permintaan"],
      rincian: [
        ["Identitas skema dan tata alamat", "Definisikan nama skema, bentuk alamat, aturan huruf, pemisah, dan bagian wajib. Jelaskan perbedaan alamat protokol internal dengan alamat web umum."],
        ["Penguraian dan validasi alamat", "Rinci cara membaca skema, otoritas, jalur, parameter, dan fragmen. Tolak karakter atau susunan yang tidak sesuai aturan sebelum alamat diteruskan."],
        ["Pemetaan rute dan tujuan", "Jelaskan tabel rute, prioritas kecocokan, tujuan layanan, serta aturan ketika rute tidak ditemukan. Hindari pengalihan diam-diam ke tujuan yang tidak berkaitan."],
        ["Pertukaran pesan dan respons", "Tetapkan bentuk permintaan, metode, muatan, kode hasil, batas waktu, dan penanganan kesalahan. Setiap respons perlu dikaitkan dengan permintaan asal."],
        ["Kompatibilitas dan pengujian", "Uji alamat sah, alamat rusak, tujuan tidak tersedia, pengalihan, dan versi protokol. Catat hasil agar kompatibilitas antarbagian dapat dinilai."]
      ]
    },
    {
      nama: "bahasa_aksara",
      kata: /bahasa|aksara|huruf|grafem|ejaan|kata|kalimat|transliterasi|tanda baca|simbol linguistik/i,
      bidang: ["teks_asal", "kaidah_ejaan", "peta_karakter", "aturan_transformasi", "teks_hasil"],
      proses: ["baca_karakter", "kenali_satuan", "terapkan_kaidah", "periksa_konsistensi", "hasilkan_teks"],
      hasil: ["teks_terbaca", "pemetaan_aksara", "laporan_validasi"],
      rincian: [
        ["Satuan bahasa dan ruang lingkup", "Tentukan apakah pembahasan berfokus pada huruf, grafem, suku kata, kata, frasa, atau kalimat. Berikan definisi yang membedakan satuan tersebut."],
        ["Pemetaan karakter dan bunyi", "Jelaskan hubungan lambang tulis, nama karakter, bunyi, dan variasinya. Pemetaan harus menyebutkan kondisi khusus agar tidak menghasilkan tafsir ganda."],
        ["Aturan pembentukan dan penulisan", "Rinci aturan penggabungan, pemisahan, kapitalisasi, tanda baca, dan penyesuaian bentuk. Sertakan pasangan bentuk benar dan salah beserta alasan kaidahnya."],
        ["Transformasi dan pelestarian makna", "Terangkan cara mengubah bentuk tulisan atau transliterasi tanpa menghilangkan urutan, identitas karakter, dan makna yang menjadi tujuan pemetaan."],
        ["Uji keterbacaan dan konsistensi", "Uji teks pendek dan panjang, karakter khusus, variasi ejaan, serta pembacaan ulang hasil transformasi. Catat pengecualian yang belum memiliki aturan."]
      ]
    },
    {
      nama: "matematika",
      kata: /angka|bilangan|hitung|penjumlahan|pengurangan|perkalian|pembagian|kuadrat|geometri|rumus|algoritma|relasi sama dengan|biner/i,
      bidang: ["nilai_masukan", "operator_matematika", "aturan_perhitungan", "hasil_hitung", "bukti_pemeriksaan"],
      proses: ["baca_nilai", "periksa_tipe", "terapkan_operator", "hitung_hasil", "uji_kebenaran"],
      hasil: ["nilai_hasil", "langkah_perhitungan", "status_pemeriksaan"],
      rincian: [
        ["Definisi besaran dan notasi", "Terangkan arti setiap simbol, satuan, variabel, konstanta, dan domain bilangan. Notasi yang sama tidak boleh dipakai untuk besaran berbeda tanpa penjelasan."],
        ["Masukan dan syarat operasi", "Tentukan nilai yang boleh diproses, rentang, presisi, dan kondisi khusus. Untuk pembagian, misalnya, penyebut nol harus ditangani sebagai kondisi tidak sah."],
        ["Rumus dan urutan algoritma", "Tuliskan rumus, urutan operasi, langkah substitusi, dan alasan pemilihan metode. Setiap perubahan nilai harus dapat ditelusuri dari masukan."],
        ["Hasil dan representasi", "Tampilkan hasil dalam bentuk yang sesuai, termasuk satuan, pembulatan, notasi desimal, atau representasi biner bila diperlukan. Jelaskan kehilangan presisi jika terjadi."],
        ["Pembuktian dan kasus uji", "Gunakan contoh hitung, pemeriksaan balik, kasus batas, dan masukan tidak sah. Hasil dinyatakan benar setelah cocok dengan perhitungan pembanding."]
      ]
    },
    {
      nama: "kalender_waktu",
      kata: /kalender|tanggal|bulan|tahun|hari|pekan|waktu|siklus|penanda hari/i,
      bidang: ["tanggal_acuan", "aturan_kalender", "zona_waktu", "perhitungan_siklus", "tanggal_hasil"],
      proses: ["baca_tanggal", "validasi_kalender", "hitung_siklus", "sesuaikan_zona", "format_hasil"],
      hasil: ["tanggal_terhitung", "nama_hari", "rentang_waktu"],
      rincian: [
        ["Satuan waktu dan kalender acuan", "Nyatakan sistem kalender, awal hari, aturan tahun, dan satuan waktu yang dipakai. Jangan mencampur kalender berbeda tanpa aturan konversi yang dinyatakan."],
        ["Validasi tanggal dan bulan", "Jelaskan batas jumlah hari setiap bulan, tahun kabisat, tanggal awal, serta tanggal yang tidak mungkin. Masukan tanggal perlu diperiksa sebelum perhitungan."],
        ["Perhitungan siklus dan hari", "Rinci rumus untuk menentukan nama hari, urutan pekan, jarak tanggal, atau siklus berulang. Sertakan titik acuan agar hasil dapat dihitung ulang."],
        ["Zona waktu dan perubahan waktu", "Terangkan zona waktu, perbedaan waktu lokal dan UTC, serta dampak perubahan zona pada tanggal. Waktu tanpa zona harus diberi penanda ketidakpastian."],
        ["Verifikasi dan penyajian hasil", "Bandingkan hasil terhadap kalender acuan dan uji pergantian bulan, tahun, serta tahun kabisat. Tampilkan tanggal dengan format konsisten."]
      ]
    },
    {
      nama: "tata_kelola",
      kata: /panduan|aturan|kebijakan|persetujuan|pengembang|pengelola|identitas|kepemilikan|perusahaan|bidang usaha|standar|sertifikasi/i,
      bidang: ["pemilik_kebijakan", "ruang_lingkup_aturan", "permintaan_perubahan", "persetujuan", "bukti_pelaksanaan"],
      proses: ["catat_kebutuhan", "tinjau_dampak", "minta_persetujuan", "terapkan_perubahan", "evaluasi_hasil"],
      hasil: ["keputusan_tata_kelola", "riwayat_persetujuan", "laporan_kepatuhan"],
      rincian: [
        ["Tujuan dan pemangku kepentingan", "Sebutkan alasan aturan dibuat, pihak yang terkena dampak, penanggung jawab, dan batas penerapannya. Bedakan pemilik kebijakan dari pelaksana teknis."],
        ["Persyaratan dan dasar keputusan", "Jabarkan syarat yang harus dipenuhi, dokumen acuan, bukti pendukung, dan kondisi pengecualian. Setiap ketentuan harus memiliki dasar yang dapat diperiksa."],
        ["Alur permintaan dan persetujuan", "Terangkan pihak pengusul, pemeriksa, pemberi persetujuan, urutan keputusan, dan cara mencatat penolakan. Perubahan penting tidak boleh diterapkan tanpa otorisasi."],
        ["Penerapan dan tanggung jawab", "Uraikan pembagian tugas, jadwal, sumber daya, pemberitahuan, dan mekanisme pengawasan. Pastikan tanggung jawab setiap pihak tidak saling tumpang tindih."],
        ["Evaluasi kepatuhan dan revisi", "Tetapkan ukuran kepatuhan, jadwal peninjauan, bukti pelaksanaan, dan proses revisi. Riwayat aturan lama harus tetap dapat ditelusuri."]
      ]
    }
  ];

  const umum = {
    nama: "arsitektur_sistem",
    bidang: ["komponen_utama", "konfigurasi", "ketergantungan", "hasil_operasional", "bukti_pengujian"],
    proses: ["identifikasi_komponen", "periksa_konfigurasi", "petakan_ketergantungan", "jalankan_proses", "verifikasi_hasil"],
    hasil: ["peta_komponen", "status_operasi", "laporan_pengujian"],
    rincian: [
      ["Peran komponen dalam arsitektur", "Jelaskan fungsi khusus bagian ini, batas tanggung jawabnya, serta alasan komponen tersebut diperlukan dalam susunan PlanetBintang."],
      ["Konfigurasi dan ketergantungan", "Sebutkan pengaturan, berkas, layanan, dan komponen lain yang dibutuhkan. Uraikan urutan pemuatan serta akibat jika salah satu ketergantungan tidak tersedia."],
      ["Aliran kerja dan pertukaran data", "Paparkan data yang masuk, langkah pemrosesan, keputusan yang dibuat, dan data yang diteruskan. Jelaskan titik pemeriksaan agar alur dapat ditelusuri."],
      ["Keluaran dan hubungan antarmuka", "Tetapkan hasil yang dihasilkan, format komunikasi, penerima keluaran, dan respons ketika proses berhasil atau gagal."],
      ["Verifikasi penerapan", "Susun pemeriksaan konfigurasi, uji fungsi, uji kegagalan, dan pencatatan hasil. Bedakan dokumentasi rancangan dari komponen yang telah terbukti berjalan."]
    ]
  };

  const pilihProfil = (judul, konteks) => {
    const gabungan = judul + " " + konteks;
    return profil.find((calon) => calon.kata.test(gabungan)) || umum;
  };

  const ambilKonteks = (wadah) => {
    const salinan = wadah.cloneNode(true);
    salinan.querySelectorAll("[data-rincian-pb], script, style, pre").forEach((bagian) => bagian.remove());
    return rapikan(salinan.textContent).slice(0, 900);
  };

  const buatKode = (judul, nomor, jenis) => {
    const aman = (nilai) => nilai.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
    const data = {
      identitas: judul.slice(0, 150),
      kode: "PB-DOK-" + String(nomor).padStart(3, "0"),
      bidang: jenis.bidang,
      alur: jenis.proses,
      keluaran: jenis.hasil,
      status: "PERLU_VERIFIKASI",
      status_biner: "0"
    };
    return [
      "/* KONTRAK KHUSUS: " + jenis.nama.toUpperCase() + " */",
      "const kontrak_sistem = {",
      '  identitas: "' + aman(data.identitas) + '",',
      '  kode: "' + data.kode + '",',
      "  bidang: " + JSON.stringify(data.bidang) + ",",
      "  alur: " + JSON.stringify(data.alur) + ",",
      "  keluaran: " + JSON.stringify(data.keluaran) + ",",
      '  status: "' + data.status + '",',
      '  status_biner: "' + data.status_biner + '"',
      "};",
      "",
      "function periksa_kontrak(data) {",
      "  const lengkap = Boolean(data.identitas && data.kode && data.bidang.length && data.alur.length && data.keluaran.length);",
      '  return { sah: lengkap, status: lengkap ? "TERDEFINISI" : "TIDAK_LENGKAP" };',
      "}",
      "",
      "/* status_biner 0 = belum diverifikasi; 1 = telah diuji pada lingkungan sasaran. */",
      "/* Kode dokumentasi tidak mengaktifkan layanan eksternal dengan sendirinya. */"
    ].join("\n");
  };

  const tambahRincian = (wadah, judul, nomor, konteks) => {
    if (wadah.querySelector(":scope > [data-rincian-pb]")) return;
    const jenis = pilihProfil(judul, konteks);
    const bagian = document.createElement("section");
    bagian.dataset.rincianPb = "aktif";
    bagian.className = "rincian_teknis_pb";
    bagian.append(buat("h4", "Rincian khusus: " + jenis.nama.replace(/_/g, " ")));

    const daftar = document.createElement("ol");
    daftar.className = "subpoin_teknis_pb";
    jenis.rincian.forEach((butir, indeks) => {
      const item = document.createElement("li");
      const tebal = buat("strong", butir[0] + ". ");
      const sumberKhusus = rapikan(konteks).slice(0, 190);\n      const uraian = butir[1] + " Penerapan khusus untuk \"" + judul + "\". Konteks sumber poin: " + (sumberKhusus || "lihat uraian pokok pada dokumen") + ". Verifikasi rincian ini terhadap isi dan bukti yang tersedia.";
      item.append(tebal, document.createTextNode(uraian));
      daftar.append(item);
    });
    bagian.append(daftar);
    bagian.append(buat("h4", "Kode sistem khusus untuk pokok bahasan"));
    bagian.append(buat("pre", buatKode(judul, nomor, jenis), "kode_sistem_pb"));
    wadah.append(bagian);
  };

  const jalankan = () => {
    const utama = document.querySelector("main");
    if (!utama || utama.dataset.mesinRincianPb === "aktif") return;
    utama.dataset.mesinRincianPb = "aktif";

    const gaya = document.createElement("style");
    gaya.textContent = ".rincian_teknis_pb{margin:18px 0;padding:16px;border:1px solid #c9dced;background:#f5faff;color:#173b61}.rincian_teknis_pb h4{margin:8px 0;color:#1459a6;text-transform:capitalize}.subpoin_teknis_pb{padding-left:24px}.subpoin_teknis_pb li{padding:7px 0;line-height:1.65}.kode_sistem_pb{white-space:pre-wrap;overflow-wrap:anywhere;padding:14px;background:#10243d;color:#e8f2ff;border-radius:8px;font:12px/1.6 ui-monospace,monospace}";
    document.head.append(gaya);

    let nomor = 1;
    const konteksHalaman = rapikan(document.title + " " + (utama.querySelector("h1") || {}).textContent);
    utama.querySelectorAll("article.sistem").forEach((artikel) => {
      const kepala = artikel.querySelector("h3, h2");
      const judul = rapikan(kepala && kepala.textContent) || "Poin sistem PlanetBintang";
      tambahRincian(artikel, judul, nomor++, konteksHalaman + " " + ambilKonteks(artikel));
    });

    utama.querySelectorAll(".isi_dokumen > ol > li, main > ol > li").forEach((poin) => {
      const label = poin.querySelector(":scope > strong, :scope > b, :scope > h2, :scope > h3");\n      const isiPoin = rapikan(poin.textContent);\n      const judul = (label ? rapikan(isiPoin.slice(label.textContent.length)).replace(/^[:.\\s]+/, "") : isiPoin).slice(0, 150) || "Poin dokumentasi";
      tambahRincian(poin, judul, nomor++, konteksHalaman + " " + ambilKonteks(poin));
    });

    utama.querySelectorAll(":scope > section, :scope > .panel").forEach((bagian) => {
      if (bagian.closest("article.sistem") || bagian.classList.contains("alat") || bagian.classList.contains("hero")) return;
      const kepala = bagian.querySelector(":scope > h2, :scope > h3");
      if (kepala) tambahRincian(bagian, rapikan(kepala.textContent), nomor++, konteksHalaman + " " + ambilKonteks(bagian));
    });

    const penanda = buat("p", "Mesin uraian khusus aktif. Setiap kelompok menggunakan rincian dan kontrak kode sesuai bidangnya; status operasional tetap harus dibuktikan melalui pengujian pada lingkungan sasaran.", "catatan");
    penanda.dataset.statusMesinPb = "aktif";
    utama.append(penanda);
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", jalankan, { once: true });
  else jalankan();
})();