const SESSION_MAX_MS=12*60*60*1000; // ganti sesuai kebutuhan, mis. 7*24*60*60*1000
const LOGIN_KEY='wl_login_at';
async function expireIfOld(){
  const at=+localStorage.getItem(LOGIN_KEY)||0;
  if(at&&Date.now()-at<=SESSION_MAX_MS)return false;
  localStorage.removeItem(LOGIN_KEY);
  await db.auth.signOut();
  authMsg('Sesi berakhir, silakan masuk lagi.');
  return true;
}
/* View Masuk/Daftar (#authv), sesi, dan boot aplikasi. */
let signup=false;
const authMsg=(t,ok)=>{const m=$('#auth-msg');m.textContent=t||'';m.className='mt-2 min-h-4 text-caption '+(ok?'text-success':'text-danger')};
function authMode(s){signup=s;$('#auth-title').textContent=s?'Daftar':'Masuk';$('#auth-go').textContent=s?'Daftar':'Masuk';$('#auth-switch').textContent=s?'Sudah punya akun? Masuk':'Belum punya akun? Daftar';$('#auth-pass').autocomplete=s?'new-password':'current-password';authMsg('')}
async function authGo(){
  const email=$('#auth-email').value.trim(),password=$('#auth-pass').value;
  if(!email||password.length<6){authMsg('Isi email dan kata sandi (minimal 6 karakter).');return}
  $('#auth-go').disabled=true;
  const r=signup?await db.auth.signUp({email,password}):await db.auth.signInWithPassword({email,password});
  $('#auth-go').disabled=false;
  if(r.error){authMsg(r.error.message);return}
  if(!r.data.session){authMode(false);authMsg('Pendaftaran berhasil. Cek email untuk konfirmasi, lalu masuk.',true);return}
  localStorage.setItem(LOGIN_KEY,Date.now());
  await start(r.data.session.user);
}
async function start(user){
  try{
    UID=user.id;const nm=(user.email||'Pengguna').split('@')[0];$('#uname').textContent=nm;$('#uemail').textContent=user.email||'';
    await ensureSeed();await loadAll();document.body.classList.remove('authing');renderAll();
  }catch(e){console.error(e);document.body.classList.add('authing');authMsg('Gagal memuat data: '+(e.message||e)+'. Pastikan schema.sql sudah dijalankan di Supabase.')}
}
async function boot(){
  const r=await db.auth.getSession();b.classList.remove('booting');
  if(r.data.session){
  if(await expireIfOld())return;
  await start(r.data.session.user);
  }
}
$('#auth-go').addEventListener('click',authGo);
$('#auth-switch').addEventListener('click',()=>authMode(!signup));
$('#auth-pass').addEventListener('keydown',e=>{if(e.key=='Enter')authGo()});
$('#logout').addEventListener('click',()=>db.auth.signOut());
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&UID)expireIfOld()});
