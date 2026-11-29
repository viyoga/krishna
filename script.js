const DEFAULT_BG="bg.jpg";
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

let st={bg:"default",links:clone(DEF_LINKS),img:null};
try{const r=localStorage.getItem("sp_state");if(r)Object.assign(st,JSON.parse(r));
 const im=localStorage.getItem("sp_img");if(im)st.img=im}catch(e){}
if(st.bg==="custom"&&!st.img)st.bg="default";
st.links=(st.links||[]).map(l=>{
 const d=DEF_LINKS.find(x=>x.n===l.n)||DEF_LINKS.find(x=>x.u===l.u);
 return d?{...l,i:l.i||d.i,img:l.img||d.img}:l;
});

function save(){
 try{localStorage.setItem("sp_state",JSON.stringify({bg:st.bg,links:st.links}))}catch(e){}
 try{st.img?localStorage.setItem("sp_img",st.img):localStorage.removeItem("sp_img")}
 catch(e){note("This image is too big to keep after you close the tab. Try a smaller one.")}
}
function note(t){$("#bgnote").textContent=t}

function iconHTML(l){
 const ch=esc((l.n||"?").charAt(0).toUpperCase());
 const src=l.img||favicon(l.u);
 if(!src)return '<span class="ltr on">'+ch+'</span>';
 return '<img src="'+esc(src)+'" alt="" loading="lazy" onerror="this.style.display=\'none\';this.nextElementSibling.classList.add(\'on\')"><span class="ltr">'+ch+'</span>';
}

function render(){
 const img=st.bg==="custom"?st.img:st.bg==="default"?DEFAULT_BG:null;
 $("#bg").style.backgroundImage=img?'url("'+img+'")':"none";
 $("#t-def").style.backgroundImage='url("'+DEFAULT_BG+'")';
 const t=$("#t-img");
 if(st.img){t.style.backgroundImage='url("'+st.img+'")';t.innerHTML=""}
 else{t.style.backgroundImage="none"}
 [["#o-def","default"],["#o-img","custom"],["#o-blk","black"]].forEach(([s,m])=>$(s).setAttribute("aria-checked",st.bg===m));
 $("#tiles").innerHTML=st.links.map(l=>'<a href="'+esc(l.u)+'" style="--c:'+l.c+'" aria-label="'+esc(l.n)+'">'+iconHTML(l)+'</a>').join("");
 $("#list").innerHTML=st.links.length?st.links.map((l,k)=>
  '<div class="item" style="--c:'+l.c+'"><span class="mini">'+iconHTML(l)+'</span><span class="txt"><b>'+esc(l.n)+'</b><small>'+esc(host(l.u))+'</small></span><button class="icon" data-k="'+k+'" aria-label="Remove '+esc(l.n)+'">'+TRASH+'</button></div>').join("")
  :'<p class="empty">No shortcuts yet. Add one below.</p>';
}

/* search */
$("#sf").addEventListener("submit",e=>{
 e.preventDefault();const v=$("#q").value.trim();if(!v)return;
 if(v==="/"||v.toLowerCase()==="/edit"){$("#q").value="";$("#q").blur();setOpen(true);return}
 location.href=(!/\s/.test(v)&&/\.[a-z]{2,}/i.test(v))?url(v):"https://www.google.com/search?q="+encodeURIComponent(v);
});

/* sheet open/close */
const sheet=$("#sheet");
function setOpen(o){
 document.body.classList.toggle("open",o);
 if(o)setTimeout(()=>$("#close").focus(),50);else hideToast();
}
$("#scrim").onclick=$("#close").onclick=$("#done").onclick=()=>setOpen(false);
addEventListener("keydown",e=>{if(e.key==="Escape"&&document.body.classList.contains("open"))setOpen(false)});

/* double-press the top-right corner */
let cornerTap=0;
addEventListener("pointerdown",e=>{
 if(document.body.classList.contains("open"))return;
 if(e.clientX<innerWidth-84||e.clientY>84)return;
 const now=Date.now();
 if(now-cornerTap<400){cornerTap=0;setOpen(true)}
 else cornerTap=now;
},{passive:true});

/* swipe down on the header to dismiss */
let y0=null,dy=0;
const hd=$("#hd");
hd.addEventListener("touchstart",e=>{y0=e.touches[0].clientY;dy=0;sheet.style.transition="none"},{passive:true});
hd.addEventListener("touchmove",e=>{if(y0===null)return;dy=Math.max(0,e.touches[0].clientY-y0);sheet.style.transform="translateY("+dy+"px)"},{passive:true});
hd.addEventListener("touchend",()=>{if(y0===null)return;y0=null;sheet.style.transition="";sheet.style.transform="";if(dy>90)setOpen(false)});

/* background */
$("#o-def").onclick=()=>{st.bg="default";note("");save();render()};
$("#o-blk").onclick=()=>{st.bg="black";note("");save();render()};
$("#o-img").onclick=()=>{
 if(st.img&&st.bg!=="custom"){st.bg="custom";save();render();note("Tap Your image again to change it.")}
 else $("#file").click();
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
   st.img=c.toDataURL("image/jpeg",.82);st.bg="custom";note("Tap Your image again to change it.");save();render();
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

/* reset: two taps */
let rt=null;
$("#reset").onclick=e=>{
 const b=e.currentTarget;
 if(!b.classList.contains("warn")){b.classList.add("warn");b.textContent="Tap again";rt=setTimeout(()=>{b.classList.remove("warn");b.textContent="Reset"},3000);return}
 clearTimeout(rt);b.classList.remove("warn");b.textContent="Reset";
 st={bg:"default",links:clone(DEF_LINKS),img:null};note("");save();render();
};
render();
