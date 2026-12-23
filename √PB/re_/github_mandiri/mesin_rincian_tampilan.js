(()=>{"use strict";
const $=id=>document.getElementById(id);
let data=[],aktif=null,mode="kisi";
const aman=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const menuKelompok={
"Dasbor dan halaman utama":"Beranda",
"Masalah, permintaan penggabungan, dan diskusi":"Masalah",
"Berkas, kode, cabang, dan riwayat":"Kode",
"Dokumentasi dan pengetahuan":"Wiki dan Dokumentasi",
"Keamanan dan perlindungan":"Keamanan",
"Repositori dan pengelolaan":"Repositori",
"Wawasan dan analitik":"Wawasan",
"Pengaturan dan identitas":"Pengaturan"
};
const fungsiArray=x=>Array.isArray(x)?x:[x].filter(Boolean);
const alamatSistem=x=>"../halaman/sistem.html?halaman="+encodeURIComponent(x.berkas)+"&menu="+encodeURIComponent(menuKelompok[x.kelompok]||"Beranda")+"&fitur="+encodeURIComponent(x.judul);
const daftarKelompok=()=>[...new Set(data.map(x=>x.kelompok))];
function ringkas(){const g=daftarKelompok();$("ringkasan").innerHTML='<div class="angka"><b>'+data.length+'</b><span>Halaman sistem terhubung</span></div><div class="angka"><b>'+g.length+'</b><span>Kelompok sistem</span></div><div class="angka"><b>320</b><span>Ruang kerja individual</span></div><div class="angka"><b>√PB</b><span>Repositori pengelola</span></div>'}
function isiKelompok(){const g=daftarKelompok();$("kelompok").innerHTML='<option value="">Semua kelompok tampilan</option>'+g.map(x=>'<option value="'+aman(x)+'">'+aman(x)+'</option>').join("");$("daftar_kelompok").innerHTML=g.map(x=>'<a class="kelompok" href="#" data-kelompok="'+aman(x)+'">'+aman(x)+' <small>'+data.filter(y=>y.kelompok===x).length+'</small></a>').join("")}
function terpilih(){const q=$("cari").value.toLocaleLowerCase("id"),g=$("kelompok").value;return data.filter(x=>(!g||x.kelompok===g)&&(!q||[x.judul,x.kelompok,x.tujuan,x.tata_letak,fungsiArray(x.fungsi).join(" "),x.berkas].join(" ").toLocaleLowerCase("id").includes(q))).sort((a,b)=>$("urut").value==="kelompok"?a.kelompok.localeCompare(b.kelompok,"id")||a.judul.localeCompare(b.judul,"id"):a.judul.localeCompare(b.judul,"id"))}
function gambar(){const hasil=terpilih();$("jumlah_hasil").textContent="Menampilkan "+hasil.length+" dari "+data.length+" ruang kerja.";const node=$("daftar_tampilan");node.className=mode;node.innerHTML=hasil.map(x=>'<article class="item"><div class="item_kepala"><div><h3>'+aman(x.judul)+'</h3><p>'+aman(x.tujuan)+'</p></div><span class="kelompok_tag">'+aman(x.kelompok)+'</span></div><div class="aksi"><button type="button" data-detail="'+data.indexOf(x)+'">Rincian sistem</button><a class="utama" href="'+aman(alamatSistem(x))+'">Buka ruang kerja</a><a href="'+aman(alamatSistem(x))+'" target="_blank" rel="noopener noreferrer">Buka tab baru</a></div></article>').join("")||'<div class="kosong">Tidak ada tampilan yang cocok.</div>'}
function buka(i){aktif=data[i];const fungsi=fungsiArray(aktif.fungsi);$("detail_judul").textContent=aktif.judul;$("detail_isi").innerHTML='<div class="detail"><p>'+aman(aktif.tujuan)+'</p><h3>Tata letak dan posisi</h3><p>'+aman(aktif.tata_letak)+'</p><h3>Komponen antarmuka</h3><ul>'+fungsiArray(aktif.komponen).map(x=>'<li>'+aman(x)+'</li>').join("")+'</ul><h3>Data dan kendali</h3><p>'+aman(aktif.data)+'</p><h3>Fungsi sistem</h3><ul>'+fungsi.map(x=>'<li>'+aman(x)+'</li>').join("")+'</ul><h3>Interaksi pengguna</h3><ul>'+fungsiArray(aktif.interaksi).map(x=>'<li>'+aman(x)+'</li>').join("")+'</ul><h3>Berkas sumber</h3><p>'+aman(aktif.berkas)+'</p><p><span class="kelompok_tag">'+aman(aktif.status||"Terpetakan")+'</span></p></div>';$("buka_halaman").href=alamatSistem(aktif);$("buka_halaman").textContent="Buka ruang kerja";$("rincian").showModal()}
document.addEventListener("click",e=>{const d=e.target.closest("[data-detail]");if(d){buka(Number(d.dataset.detail));return}const g=e.target.closest("[data-kelompok]");if(g){e.preventDefault();$("kelompok").value=g.dataset.kelompok;gambar();document.querySelectorAll(".kelompok").forEach(x=>x.classList.toggle("aktif",x===g))}});
["cari","kelompok","urut"].forEach(id=>$(id).addEventListener("input",gambar));
$("tombol_tampilan").addEventListener("click",()=>{mode=mode==="kisi"?"daftar":"kisi";$("tombol_tampilan").textContent=mode==="kisi"?"Tampilan daftar":"Tampilan kisi";gambar()});
$("tutup").addEventListener("click",()=>$("rincian").close());
$("salin_alamat").addEventListener("click",async()=>{if(!aktif)return;try{await navigator.clipboard.writeText(new URL(alamatSistem(aktif),location.href).href);$("salin_alamat").textContent="Alamat disalin"}catch{$("salin_alamat").textContent="Penyalinan tidak tersedia"}});
fetch("rincian_tampilan_antarmuka.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Data rincian tidak dapat dibaca");return r.json()}).then(d=>{data=d.tampilan||[];ringkas();isiKelompok();gambar()}).catch(e=>{$("jumlah_hasil").textContent=e.message;$("daftar_tampilan").innerHTML='<div class="kosong">Data rincian belum dapat dimuat. Periksa berkas rincian_tampilan_antarmuka.json.</div>'});
})();