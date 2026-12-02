/* Riwayat browser untuk overlay (tombol Back menutup sheet/dialog). */
{const OV=['#sheet','#wsheet','#gsheet','#confirm','#osheet','#psheet'].map(q=>$(q)),CL=[closeSheet,closeWS,closeG,()=>cfShow(false),closeO,closeP],isO=e=>!e.classList.contains('hidden');let depth=0,ign=false;
const sync=()=>{requestAnimationFrame(slideAll);const n=OV.filter(isO).length;
  if(n>depth){for(;depth<n;depth++){try{history.pushState({ov:1},'')}catch(_){}}}
  else if(n<depth){const k=depth-n;depth=n;if(history.state&&history.state.ov){ign=true;history.go(-k)}}};
const mo=new MutationObserver(sync);OV.forEach(e=>mo.observe(e,{attributes:true,attributeFilter:['class']}));
window.addEventListener('popstate',()=>{if(ign){ign=false;return}
  for(let i=OV.length-1;i>=0;i--){if(isO(OV[i])){depth=Math.max(0,depth-1);CL[i]();return}}
  if(history.state&&history.state.ov)history.back()})}
