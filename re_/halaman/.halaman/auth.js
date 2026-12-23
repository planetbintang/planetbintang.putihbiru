const AUTH_SESSION='pb_re_session';
const panel=document.getElementById('accountPanel'),form=document.getElementById('accountForm'),title=document.getElementById('accountTitle'),submit=document.getElementById('accountSubmit'),switcher=document.getElementById('switchAuth'),status=document.getElementById('accountStatus'),email=document.getElementById('accountEmail'),password=document.getElementById('accountPassword');
let mode='login';
function session(){try{return JSON.parse(sessionStorage.getItem(AUTH_SESSION)||'null')}catch{return null}}
function openAccount(){if(!panel)return;panel.hidden=false;const current=session();if(current){title.textContent='Akun '+current.pengguna.email;submit.textContent='Keluar';switcher.hidden=true;email.hidden=true;password.hidden=true}else{title.textContent=mode==='login'?'Masuk ke sistem':'Daftar akun';submit.textContent=mode==='login'?'Masuk':'Buat akun';switcher.hidden=false;email.hidden=false;password.hidden=false}}
function closeAccount(){if(panel){panel.hidden=true;status.textContent=''}}
document.getElementById('accountButton')?.addEventListener('click',openAccount);
document.getElementById('accountClose')?.addEventListener('click',closeAccount);
switcher?.addEventListener('click',()=>{mode=mode==='login'?'register':'login';title.textContent=mode==='login'?'Masuk ke sistem':'Daftar akun';submit.textContent=mode==='login'?'Masuk':'Buat akun';switcher.textContent=mode==='login'?'Belum punya akun? Daftar':'Sudah punya akun? Masuk';status.textContent='Kata sandi minimal sepuluh karakter.'});
form?.addEventListener('submit',async e=>{
 e.preventDefault();
 try {
  if(session()){await PBAPI.keluar();sessionStorage.removeItem(AUTH_SESSION);sessionStorage.removeItem('pb_re_token');status.textContent='Sesi peladen ditutup.';openAccount();return}
  const alamat=email.value.trim().toLowerCase(),rahasia=password.value;
  const hasil=mode==='register'?await PBAPI.daftar(alamat,rahasia):await PBAPI.masuk(alamat,rahasia);
  sessionStorage.setItem('pb_re_token',hasil.token);sessionStorage.setItem(AUTH_SESSION,JSON.stringify({pengguna:hasil.pengguna,kedaluwarsa:hasil.kedaluwarsa}));
  status.textContent=mode==='register'?'Akun berhasil dibuat pada peladen.':'Berhasil masuk ke peladen.';
  form.reset();openAccount();
 } catch(err){status.textContent=err.message}
});
document.addEventListener('click',e=>{if(e.target.closest('.read')){}});
window.addEventListener('pb:layanan',e=>{const note=document.querySelector('.account-note');if(note)note.textContent=e.detail.aktif?'Akun tersambung ke layanan peladen.':'Layanan akun memerlukan peladen Node.js aktif; mode GitHub Pages hanya baca.'});
