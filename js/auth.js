/* View Masuk/Daftar (#authv), sesi, dan boot aplikasi. */
let signup=false;
const SESSION_MAX_MS=12*60*60*1000; // ganti sesuai kebutuhan, mis. 7*24*60*60*1000
const LOGIN_KEY='wl_login_at';
let wlNotice='';
const authMsg=(t,ok)=>{const m=$('#auth-msg');m.textContent=t||'';m.className='mt-2 min-h-4 text-caption '+(ok?'text-success':'text-danger')};
function authMode(s){signup=s;$('#auth-title').textContent=s?'Daftar':'Masuk';$('#auth-go').textContent=s?'Daftar':'Masuk';$('#auth-switch').textContent=s?'Sudah punya akun? Masuk':'Belum punya akun? Daftar';$('#auth-pass').autocomplete=s?'new-password':'current-password';authMsg(wlNotice);wlNotice=''}
async function expireIfOld(){
  let at=0;try{at=+localStorage.getItem(LOGIN_KEY)||0}catch(e){}
  if(at&&Date.now()-at<=SESSION_MAX_MS)return false;
  try{localStorage.removeItem(LOGIN_KEY)}catch(e){}
  wlNotice='Sesi berakhir, silakan masuk lagi.';
  await db.auth.signOut();
  return true;
}
async function authGo(){
  const email=$('#auth-email').value.trim(),password=$('#auth-pass').value;
  if(!email||password.length<6){authMsg('Isi email dan kata sandi (minimal 6 karakter).');return}
  $('#auth-go').disabled=true;
  const r=signup?await db.auth.signUp({email,password}):await db.auth.signInWithPassword({email,password});
  $('#auth-go').disabled=false;
  if(r.error){authMsg(r.error.message);return}
  if(!r.data.session){authMode(false);authMsg('Pendaftaran berhasil. Cek email untuk konfirmasi, lalu masuk.',true);return}
  try{localStorage.setItem(LOGIN_KEY,String(Date.now()))}catch(e){}
  await start(r.data.session.user);
}
async function start(user){
  try{
    UID=user.id;const nm=(user.email||'Pengguna').split('@')[0];$('#uname').textContent=nm;$('#uemail').textContent=user.email||'';
    await ensureSeed();await loadAll();document.body.classList.remove('authing');renderAll();
  }catch(e){console.error(e);document.body.classList.add('authing');authMsg('Gagal memuat data: '+(e.message||e)+'. Pastikan schema.sql sudah dijalankan di Supabase.')}
}
async function boot(){
  const b=document.body;
  if(!db){b.classList.remove('booting');authMsg('Isi SUPABASE_URL dan SUPABASE_ANON_KEY di config.js terlebih dahulu.');$('#auth-go').disabled=true;return}
  db.auth.onAuthStateChange(ev=>{if(ev=='SIGNED_OUT'){UID=null;S.wallets=[];S.tx=[];GL.length=0;location.hash='';b.classList.add('authing');authMode(false)}});
  try{
    const r=await db.auth.getSession();
    if(r.data.session){
      if(await expireIfOld())return;
      await start(r.data.session.user);
    }
  }catch(e){
    console.error(e);authMsg('Gagal memeriksa sesi: '+(e.message||e));
  }finally{
    b.classList.remove('booting');
  }
}
$('#auth-go').addEventListener('click',authGo);
$('#auth-switch').addEventListener('click',()=>authMode(!signup));
$('#auth-pass').addEventListener('keydown',e=>{if(e.key=='Enter')authGo()});
$('#logout').addEventListener('click',()=>{try{localStorage.removeItem(LOGIN_KEY)}catch(e){}db.auth.signOut()});
let hiddenAt=0;
document.addEventListener('visibilitychange',async()=>{
  if(document.hidden){hiddenAt=Date.now();return}
  if(!UID)return;
  if(await expireIfOld())return;
  if(Date.now()-hiddenAt>30000){try{await Q;await loadAll();renderAll()}catch(e){console.error(e)}}
});
