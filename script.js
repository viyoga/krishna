const WALLS=window.__WALLS||["walls/1.jpg","walls/2.jpg","walls/3.jpg","walls/4.jpg","walls/5.jpg"];
const THUMBS=["walls/t1.jpg","walls/t2.jpg","walls/t3.jpg","walls/t4.jpg","walls/t5.jpg"];
const COLORS=["#2f6fd6","#e0483e","#2fae4e","#f0832a","#b04adf","#d6b02f"];
const DEF_LINKS=[
 {n:"viyoga",u:"https://viyoga.pages.dev",c:COLORS[0],i:"v",img:"icons/viyoga.svg"},
 {n:"FMHY",u:"https://fmhy.net",c:COLORS[1],i:"fm",img:"icons/fmhy.svg"},
 {n:"Twitter",u:"https://twitter.com",c:COLORS[2],i:"x",img:"icons/x.svg"},
 {n:"GitHub",u:"https://github.com",c:COLORS[3],i:"gh",img:"icons/github.svg"}
];
const TRASH='<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3"/></svg>';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const clone=a=>a.map(l=>({...l}));
const url=v=>{v=v.trim();return /^https?:\/\//i.test(v)?v:"https://"+v};
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,"")}catch(e){return u}};
const favicon=u=>{try{const h=new URL(u).hostname;return h?"https://icons.duckduckgo.com/ip3/"+h+".ico":""}catch(e){return ""}};

let st={links:clone(DEF_LINKS),custom:[]};
let cur=null,legacy=null;
try{const r=localStorage.getItem("sp_state");if(r){const o=JSON.parse(r);if(Array.isArray(o.links))st.links=o.links}}catch(e){}
try{legacy=localStorage.getItem("sp_img")}catch(e){}
try{const r=localStorage.getItem("sp_imgs");if(r){const a=JSON.parse(r);if(Array.isArray(a))st.custom=a.filter(x=>typeof x==="string"&&x)}}catch(e){}
if(legacy&&!st.custom.includes(legacy)){st.custom.push(legacy);saveImgs()}
try{localStorage.removeItem("sp_img")}catch(e){}
st.links=(st.links||[]).map(l=>{
 const d=DEF_LINKS.find(x=>x.n===l.n)||DEF_LINKS.find(x=>x.u===l.u);
 return d?{...l,i:l.i||d.i,img:l.img||d.img}:l;
});

function save(){
 try{localStorage.setItem("sp_state",JSON.stringify({links:st.links}))}catch(e){}
}
function saveImgs(){
 try{localStorage.setItem("sp_imgs",JSON.stringify(st.custom));return true}
 catch(e){return false}
}
function note(t){$("#bgnote").textContent=t}
function pickWall(){
 if(window.__wallSrc){const s=window.__wallSrc;window.__wallSrc=null;return s}
 const p=WALLS.concat(st.custom);
 return p[Math.floor(Math.random()*p.length)]||WALLS[0];
}
const bgLayers=[...document.querySelectorAll("#bg .bg-layer")];
const FX=["fade","fx-zoom","fx-zoomout","fx-left","fx-right","fx-up","fx-down"];
let bgTop=-1,shown="",bgInit=false,bgSeq=0,lastFx=-1;

function pickFx(){
 let i;
 do{i=Math.floor(Math.random()*FX.length)}while(FX.length>1&&i===lastFx);
 lastFx=i;return FX[i];
}
function startBg(el,src,fx,first){
 el.className="bg-layer "+(first?"fade":fx);
 el.style.transition="none";
 el.style.opacity="0";
 el.style.zIndex="1";
 el.style.backgroundImage='url("'+src+'")';
 void el.offsetWidth;
 if(bgTop>=0)bgLayers[bgTop].style.zIndex="1";
 el.style.zIndex="2";
 el.classList.add("show");
 if(first){
  el.style.opacity="1";
  bgTop=bgLayers.indexOf(el);
  return;
 }
 el.style.transition="";
 el.style.opacity="1";
 bgTop=bgLayers.indexOf(el);
}
function setBg(src){
 if(!src)src=cur;
 if(bgInit&&src===shown)return;
 const first=!bgInit;
 cur=src;shown=src;bgInit=true;
 const idx=bgTop<0?0:1-bgTop;
 const el=bgLayers[idx],fx=pickFx(),seq=++bgSeq;
 let done=false;
 const go=()=>{if(done||seq!==bgSeq)return;done=true;startBg(el,src,fx,first)};
 const img=new Image();
 const ready=()=>{if(typeof img.decode==="function")img.decode().then(go,go);else go()};
 img.onload=ready;img.onerror=ready;
 img.src=src;
 if(img.complete)ready();
}
function markWalls(){$("#walls").querySelectorAll(".wall").forEach(b=>b.classList.toggle("on",b.dataset.src===cur))}
function wallHTML(src,thumb,on,idx){
 const img='<img src="'+esc(thumb)+'" alt="" loading="lazy">';
 const b='<button type="button" class="wall'+(on?' on':'')+'" data-src="'+esc(src)+'" aria-label="Use this wallpaper">'+img+'</button>';
 return idx==null?b:'<div class="wallwrap">'+b+'<button type="button" class="wallx" data-i="'+idx+'" aria-label="Remove image">×</button></div>';
}
function renderWalls(){
 $("#walls").innerHTML=WALLS.map((w,k)=>wallHTML(w,THUMBS[k],cur===w)).join("")
  +st.custom.map((src,k)=>wallHTML(src,src,cur===src,k)).join("");
}

function iconHTML(l){
 const ch=esc((l.n||"?").charAt(0).toUpperCase());
 const src=l.img||favicon(l.u);
 if(!src)return '<span class="ltr on">'+ch+'</span>';
 return '<img src="'+esc(src)+'" alt="" loading="lazy" onerror="this.style.display=\'none\';this.nextElementSibling.classList.add(\'on\')"><span class="ltr">'+ch+'</span>';
}

function render(){
 if(!cur)cur=pickWall();
 setBg();
 $("#pick").textContent="Add image";
 $("#tiles").innerHTML=st.links.map((l,k)=>'<a href="'+esc(l.u)+'" style="--c:'+COLORS[k%COLORS.length]+'" aria-label="'+esc(l.n)+'">'+iconHTML(l)+'</a>').join("");
 $("#list").innerHTML=st.links.length?st.links.map((l,k)=>
  '<div class="item" style="--c:'+COLORS[k%COLORS.length]+'"><span class="mini">'+iconHTML(l)+'</span><span class="txt"><b>'+esc(l.n)+'</b><small>'+esc(host(l.u))+'</small></span><button class="icon" data-k="'+k+'" aria-label="Remove '+esc(l.n)+'">'+TRASH+'</button></div>').join("")
  :'<p class="empty">No shortcuts yet. Add one below.</p>';
}

/* search */
$("#sf").addEventListener("submit",e=>{
 e.preventDefault();const v=$("#q").value.trim();if(!v)return;
 if(v==="/"||v.toLowerCase()==="/edit"){$("#q").value="";$("#q").blur();setOpen(true);return}
 location.href=(!/\s/.test(v)&&/\.[a-z]{2,}/i.test(v))?url(v):"https://www.google.com/search?q="+encodeURIComponent(v);
});

/* keep the sheet above overlay browser toolbars */
function syncVV(){
 const vv=window.visualViewport;if(!vv)return;
 const b=Math.min(180,Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop)));
 document.documentElement.style.setProperty("--vvb",b+"px");
}
if(window.visualViewport){visualViewport.addEventListener("resize",syncVV);visualViewport.addEventListener("scroll",syncVV)}
syncVV();

/* sheet open/close */
const sheet=$("#sheet");
let openedAt=0;
function setOpen(o){
 if(o)renderWalls();
 document.body.classList.toggle("open",o);
 if(o)openedAt=Date.now();else hideToast();
}
$("#scrim").onclick=()=>{if(Date.now()-openedAt<500)return;setOpen(false)};
addEventListener("keydown",e=>{if(e.key==="Escape"&&document.body.classList.contains("open"))setOpen(false)});

/* triple-tap anywhere */
let taps=[],swipeStart=null,suppressClick=false;
addEventListener("pointerdown",e=>{
 if(document.body.classList.contains("open"))return;
 /* viyoga tile: tap opens it natively; swipe right across it opens
    viyogam (handled below). Never counts toward the editor gesture. */
 const fa=e.target.closest&&e.target.closest("a");
 if(fa&&/viyoga(m)?\.pages\.dev/.test(fa.href||"")){swipeStart={x:e.clientX,y:e.clientY};return}
 const now=Date.now();
 taps=taps.filter(t=>now-t<600);
 taps.push(now);
 if(taps.length>=3){taps=[];setOpen(true)}
},{passive:true});
addEventListener("pointermove",e=>{
 if(!swipeStart)return;
 if(Math.abs(e.clientX-swipeStart.x)>10)e.preventDefault();
},{passive:false});
addEventListener("pointerup",e=>{
 if(!swipeStart)return;
 const dx=e.clientX-swipeStart.x,dy=e.clientY-swipeStart.y;swipeStart=null;
 if(dx>=48&&Math.abs(dy)<=40){suppressClick=true;location.href="https://viyogam.pages.dev/"}
},{passive:true});
addEventListener("click",e=>{
 if(!suppressClick)return;suppressClick=false;
 const fa=e.target.closest&&e.target.closest("a");
 if(fa&&/viyoga(m)?\.pages\.dev/.test(fa.href||"")){e.preventDefault();e.stopPropagation()}
},true);

/* swipe down on the header to dismiss */
let y0=null,dy=0;
const hd=$("#hd");
hd.addEventListener("touchstart",e=>{y0=e.touches[0].clientY;dy=0;sheet.style.transition="none"},{passive:true});
hd.addEventListener("touchmove",e=>{if(y0===null)return;dy=Math.max(0,e.touches[0].clientY-y0);sheet.style.transform="translateY("+dy+"px)"},{passive:true});
hd.addEventListener("touchend",()=>{if(y0===null)return;y0=null;sheet.style.transition="";sheet.style.transform="";if(dy>90)setOpen(false)});

/* background */
$("#pick").onclick=()=>$("#file").click();
$("#walls").onclick=e=>{
 const x=e.target.closest(".wallx");
 if(x){
  const i=+x.dataset.i,gone=st.custom[i];if(!gone)return;
  st.custom.splice(i,1);
  if(!saveImgs()){st.custom.splice(i,0,gone);note("Couldn’t update images.");return}
  if(cur===gone)cur=pickWall();
  renderWalls();setBg();return;
 }
 const b=e.target.closest(".wall");if(!b)return;
 cur=b.dataset.src;setBg();markWalls();
};
$("#file").onchange=e=>{
 const f=e.target.files[0];e.target.value="";if(!f)return;
 const rd=new FileReader();
 rd.onerror=()=>note("Couldn’t read that file.");
 rd.onload=()=>{const im=new Image();
  im.onerror=()=>note("That file isn’t a supported image.");
  im.onload=()=>{
   const s=Math.min(1,1400/Math.max(im.width,im.height));
   const c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);
   c.getContext("2d").drawImage(im,0,0,c.width,c.height);
   const data=c.toDataURL("image/jpeg",.82);
   st.custom.push(data);
   if(!saveImgs()){st.custom.pop();note("Not enough space to save that image.");return}
   cur=data;renderWalls();render();note("Saved.");
  };im.src=rd.result};
 rd.readAsDataURL(f);
};

/* shortcuts: remove with undo */
let removed=null,tt=null;
function hideToast(){$("#toast").hidden=true;clearTimeout(tt)}
$("#list").onclick=e=>{
 const b=e.target.closest("[data-k]");if(!b)return;
 const k=+b.dataset.k;removed={l:st.links[k],k};st.links.splice(k,1);save();render();
 $("#tmsg").textContent="Removed "+removed.l.n;$("#toast").hidden=false;
 clearTimeout(tt);tt=setTimeout(hideToast,5000);
};
$("#undo").onclick=()=>{if(!removed)return;st.links.splice(removed.k,0,removed.l);removed=null;save();render();hideToast()};

/* shortcuts: add */
const err=t=>$("#err").textContent=t;
$("#af").addEventListener("input",()=>err(""));
$("#af").onsubmit=e=>{
 e.preventDefault();
 const n=$("#an").value.trim(),v=$("#au").value.trim();
 if(!n){err("Give it a name.");$("#an").focus();return}
 let u;try{u=new URL(url(v));if(!u.hostname.includes("."))throw 0}catch(x){err("Enter a valid address, like reddit.com.");$("#au").focus();return}
 st.links.push({n,u:u.href,c:COLORS[st.links.length%COLORS.length]});
 e.target.reset();err("");save();render();
 $("#list").lastElementChild?.scrollIntoView({block:"nearest",behavior:"smooth"});
};
document.querySelectorAll("#an,#au").forEach(i=>i.addEventListener("focus",()=>setTimeout(()=>i.scrollIntoView({block:"center",behavior:"smooth"}),300)));

cur=pickWall();
render();
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
