import http from 'node:http';
import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);
const dasar = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const akarSitus = path.join(dasar, 'halaman', '.halaman');
const akarSimpan = path.join(dasar, 'penyimpanan');
const berkasAkun = path.join(akarSimpan, 'akun.json');
const berkasData = path.join(akarSimpan, 'data.json');
const port = Number(process.env.PORT || 8787);
const host = process.env.HOST || '127.0.0.1';
const asalDiizinkan = new Set((process.env.ASAL_DIIZINKAN || '').split(',').map(x => x.trim()).filter(Boolean));
const batasTubuh = 1024 * 1024;
const sesi = new Map();
const jendelaLaju = new Map();
const satuMenit = 60_000;

function batasiLaju(req, res) {
  const sekarang = Date.now();
  const kategori = req.url.startsWith('/api/akun/') ? 'akun' : 'umum';
  const kunci = (req.socket.remoteAddress || 'tidak-diketahui') + ':' + kategori;
  const lama = jendelaLaju.get(kunci);
  const batas = kategori === 'akun' ? 10 : 180;
  const catatan = !lama || sekarang - lama.mulai >= satuMenit
    ? { mulai:sekarang, jumlah:1 }
    : { mulai:lama.mulai, jumlah:lama.jumlah + 1 };
  jendelaLaju.set(kunci, catatan);
  if (jendelaLaju.size > 10_000) {
    for (const [key, value] of jendelaLaju) {
      if (sekarang - value.mulai >= satuMenit) jendelaLaju.delete(key);
    }
  }
  if (catatan.jumlah <= batas) return true;
  res.setHeader('retry-after', String(Math.max(1, Math.ceil((satuMenit - (sekarang - catatan.mulai)) / 1000))));
  kirim(res, 429, { galat:'Terlalu banyak permintaan. Coba kembali sebentar lagi.' });
  return false;
}

async function bacaJson(lokasi, awal) {
  try { return JSON.parse(await readFile(lokasi, 'utf8')); }
  catch (e) { if (e.code === 'ENOENT') return awal; throw e; }
}
async function tulisAman(lokasi, isi) {
  await mkdir(path.dirname(lokasi), { recursive: true });
  const sementara = lokasi + '.sementara';
  await writeFile(sementara, JSON.stringify(isi, null, 2) + '\n', { mode: 0o600 });
  await rename(sementara, lokasi);
}
function kirim(res, kode, isi) {
  const teks = JSON.stringify(isi);
  res.writeHead(kode, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(teks), 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  res.end(teks);
}
function asalAman(req, res) {
  const asal = req.headers.origin;
  if (!asal) return true;
  const protokol = String(req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim();
  const asalLokal = asal === protokol + '://' + req.headers.host;
  if (!asalLokal && !asalDiizinkan.has(asal)) { kirim(res, 403, { galat: 'Asal permintaan tidak diizinkan.' }); return false; }
  res.setHeader('access-control-allow-origin', asal);
  res.setHeader('vary', 'Origin');
  res.setHeader('access-control-allow-headers', 'content-type, authorization');
  res.setHeader('access-control-allow-methods', 'GET, POST, PUT, DELETE, OPTIONS');
  return true;
}
async function tubuh(req) {
  let teks = '';
  for await (const bagian of req) {
    teks += bagian;
    if (Buffer.byteLength(teks) > batasTubuh) throw Object.assign(new Error('Ukuran permintaan melebihi satu megabita.'), { status: 413 });
  }
  if (!teks) return {};
  try { return JSON.parse(teks); } catch { throw Object.assign(new Error('Format JSON tidak sah.'), { status: 400 }); }
}
function pathAman(nilai) {
  const hasil = String(nilai || '').replaceAll('\\', '/');
  if (!hasil || hasil.startsWith('/') || hasil.split('/').some(x => !x || x === '.' || x === '..') || hasil.includes(':')) throw Object.assign(new Error('Jalur berkas tidak sah.'), { status: 400 });
  return hasil;
}
function sesiPengguna(req) {
  const token = (req.headers.authorization || '').match(/^Bearer (.+)$/i)?.[1];
  if (!token) return null;
  const data = sesi.get(token);
  if (!data || data.kedaluwarsa < Date.now()) { sesi.delete(token); return null; }
  return data;
}
async function berkasPublik(req, res, url) {
  const relatif = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
  const aman = pathAman(relatif);
  const lokasi = path.resolve(akarSitus, aman);
  if (!lokasi.startsWith(akarSitus + path.sep) && lokasi !== akarSitus) throw Object.assign(new Error('Jalur di luar direktori situs.'), { status: 403 });
  const data = await readFile(lokasi);
  const jenis = ({ '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.nz':'text/plain; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg' })[path.extname(lokasi).toLowerCase()] || 'application/octet-stream';
  res.writeHead(200, {
    'content-type': jenis,
    'content-length': data.length,
    'x-content-type-options':'nosniff',
    'x-frame-options':'SAMEORIGIN',
    'referrer-policy':'strict-origin-when-cross-origin',
    'permissions-policy':'camera=(), microphone=(), geolocation=()',
    'cache-control': jenis.includes('javascript') || jenis.includes('css') || jenis.includes('html') ? 'no-cache' : 'public, max-age=60'
  });
  res.end(req.method === 'HEAD' ? undefined : data);
}
async function tanganiApi(req, res, url) {
  const rute = url.pathname;
  if (req.method === 'GET' && rute === '/api/status') return kirim(res, 200, { nama:'PLANETBINTANG re_', status:'aktif', layanan:'API lokal', versi:'1.0.0', penyimpanan:'berkas JSON lokal', waktu:new Date().toISOString() });
  if (req.method === 'GET' && rute === '/api/berkas') {
    const cari = (url.searchParams.get('cari') || '').toLocaleLowerCase('id-ID');
    const katalog = (await readFile(path.join(akarSitus, 'datanz', 'nz-catalog.txt'), 'utf8')).split(/\r?\n/).filter(Boolean);
    const hasil = katalog.filter(p => p.toLocaleLowerCase('id-ID').includes(cari)).slice(0, 500);
    return kirim(res, 200, { jumlah:katalog.length, hasil, dibatasi:hasil.length < katalog.length && !!cari });
  }
  if (req.method === 'GET' && rute.startsWith('/api/berkas/')) {
    const relatif = pathAman(decodeURIComponent(rute.slice('/api/berkas/'.length)));
    if (!relatif.endsWith('.nz')) throw Object.assign(new Error('Hanya berkas .nz yang dapat dibaca.'), { status:400 });
    const lokasi = path.resolve(akarSitus, relatif);
    if (!lokasi.startsWith(akarSitus + path.sep)) throw Object.assign(new Error('Jalur tidak sah.'), { status:403 });
    const isi = await readFile(lokasi, 'utf8');
    return kirim(res, 200, { jalur:relatif, isi });
  }
  if (req.method === 'POST' && ['/api/akun/daftar','/api/akun/masuk'].includes(rute)) {
    const isi = await tubuh(req);
    const email = String(isi.email || '').trim().toLowerCase();
    const kataSandi = String(isi.kataSandi || '');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || kataSandi.length < 10) throw Object.assign(new Error('Email tidak sah atau kata sandi kurang dari sepuluh karakter.'), { status:400 });
    const akun = await bacaJson(berkasAkun, []);
    let pengguna = akun.find(x => x.email === email);
    if (rute.endsWith('/daftar')) {
      if (pengguna) throw Object.assign(new Error('Akun sudah terdaftar.'), { status:409 });
      const garam = randomBytes(16).toString('hex');
      const hash = (await scrypt(kataSandi, garam, 64)).toString('hex');
      pengguna = { id:randomUUID(), email, garam, hash, dibuat:new Date().toISOString() };
      akun.push(pengguna);
      await tulisAman(berkasAkun, akun);
    } else {
      if (!pengguna) throw Object.assign(new Error('Email atau kata sandi salah.'), { status:401 });
      const hash = (await scrypt(kataSandi, pengguna.garam, 64)).toString('hex');
      const a = Buffer.from(hash, 'hex'), b = Buffer.from(pengguna.hash, 'hex');
      if (a.length !== b.length || !timingSafeEqual(a,b)) throw Object.assign(new Error('Email atau kata sandi salah.'), { status:401 });
    }
    const token = randomBytes(32).toString('base64url');
    sesi.set(token, { id:pengguna.id, email:pengguna.email, kedaluwarsa:Date.now() + 8*60*60*1000 });
    return kirim(res, 200, { token, pengguna:{ id:pengguna.id, email:pengguna.email }, kedaluwarsa:new Date(Date.now()+8*60*60*1000).toISOString() });
  }
  if (req.method === 'POST' && rute === '/api/akun/keluar') {
    const token = (req.headers.authorization || '').match(/^Bearer (.+)$/i)?.[1];
    if (token) sesi.delete(token);
    return kirim(res, 200, { berhasil:true });
  }
  if (rute.startsWith('/api/data')) {
    const pengguna = sesiPengguna(req);
    if (!pengguna) throw Object.assign(new Error('Sesi tidak sah atau kedaluwarsa. Silakan masuk kembali.'), { status:401 });
    const segmen = rute.split('/').filter(Boolean);
    const koleksi = segmen[2] || '';
    if (!/^[a-zA-Z][a-zA-Z0-9_]{1,47}$/.test(koleksi)) throw Object.assign(new Error('Nama kelompok data tidak sah.'), { status:400 });
    const data = await bacaJson(berkasData, {});
    data[koleksi] ||= [];
    if (req.method === 'GET' && segmen.length === 3) return kirim(res, 200, { data:data[koleksi].filter(x => x.pemilik === pengguna.id) });
    if (req.method === 'POST' && segmen.length === 3) {
      const isi = await tubuh(req);
      const daftar = Array.isArray(isi.data) ? isi.data : [isi.data || isi];
      if (daftar.length > 100) throw Object.assign(new Error('Maksimal seratus rekaman per permintaan.'), { status:400 });
      const baru = daftar.map(x => ({ id:randomUUID(), pemilik:pengguna.id, nilai:x, dibuat:new Date().toISOString(), diubah:new Date().toISOString() }));
      data[koleksi].push(...baru); await tulisAman(berkasData,data);
      return kirim(res, 201, { data:baru });
    }
    if (req.method === 'PUT' && segmen.length === 4) {
      const id = segmen[3], isi = await tubuh(req);
      const indeks = data[koleksi].findIndex(x => x.id === id && x.pemilik === pengguna.id);
      if (indeks < 0) throw Object.assign(new Error('Rekaman tidak ditemukan.'), { status:404 });
      data[koleksi][indeks] = { ...data[koleksi][indeks], nilai:isi.data ?? isi, diubah:new Date().toISOString() };
      await tulisAman(berkasData,data); return kirim(res,200,{data:data[koleksi][indeks]});
    }
    if (req.method === 'DELETE' && segmen.length === 4) {
      const id = segmen[3], lama = data[koleksi].length;
      data[koleksi] = data[koleksi].filter(x => !(x.id === id && x.pemilik === pengguna.id));
      if (data[koleksi].length === lama) throw Object.assign(new Error('Rekaman tidak ditemukan.'), { status:404 });
      await tulisAman(berkasData,data); return kirim(res,200,{berhasil:true});
    }
    throw Object.assign(new Error('Metode atau jalur data tidak didukung.'), { status:405 });
  }
  throw Object.assign(new Error('Rute API tidak ditemukan.'), { status:404 });
}
const server = http.createServer(async (req,res) => {
  try {
    const url = new URL(req.url, 'http://' + (req.headers.host || 'localhost'));
    if (!asalAman(req,res)) return;
    if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
    if (!batasiLaju(req,res)) return;
    if (url.pathname.startsWith('/api/')) return await tanganiApi(req,res,url);
    if (!['GET','HEAD'].includes(req.method)) return kirim(res,405,{galat:'Metode tidak didukung.'});
    return await berkasPublik(req,res,url);
  } catch (e) {
    if (res.headersSent) { res.destroy(); return; }
    kirim(res,e.status || (e.code === 'ENOENT' ? 404 : 500),{galat:e.message || 'Kesalahan layanan.'});
  }
});
await mkdir(akarSimpan,{recursive:true});
if (!existsSync(berkasAkun)) await tulisAman(berkasAkun,[]);
if (!existsSync(berkasData)) await tulisAman(berkasData,{});
server.headersTimeout = 15_000;
server.requestTimeout = 30_000;
server.keepAliveTimeout = 5_000;
server.maxRequestsPerSocket = 1_000;
server.listen(port,host,()=>console.log(`PLANETBINTANG re_ berjalan pada http://${host}:${port}`));
