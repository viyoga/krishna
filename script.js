const DEFAULT_BG="bg.jpg";
const COLORS=["#2f6fd6","#e0483e","#2fae4e","#f0832a","#b04adf","#d6b02f"];
const DEF_LINKS=[
 {n:"viyoga",u:"https://viyoga.pages.dev",c:COLORS[0],i:"v",img:"icons/viyoga.svg"},
 {n:"FMHY",u:"https://fmhy.net",c:COLORS[1],i:"fm",img:"icons/fmhy.svg"},
 {n:"Twitter",u:"https://twitter.com",c:COLORS[2],i:"x",img:"icons/x.svg"},
 {n:"GitHub",u:"https://github.com",c:COLORS[3],i:"gh",img:"icons/github.svg"}
];
const ICONS={
 x:'<svg viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
 gh:'<svg viewBox="0 0 24 24"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>'
};
const $=s=>document.querySelector(s);
let st={bg:"default",links:DEF_LINKS,img:null};
try{const r=localStorage.getItem("sp_state");if(r)Object.assign(st,JSON.parse(r));
 const im=localStorage.getItem("sp_img");if(im)st.img=im}catch(e){}
function migrate(){
 st.links=(st.links||[]).map(l=>{
  const d=DEF_LINKS.find(x=>x.n===l.n)||DEF_LINKS.find(x=>x.u===l.u);
  return d?{...l,i:l.i||d.i,img:l.img||d.img}:l;
 });
}
migrate();
function save(){
 try{localStorage.setItem("sp_state",JSON.stringify({bg:st.bg,links:st.links}))}catch(e){}
 try{st.img?localStorage.setItem("sp_img",st.img):localStorage.removeItem("sp_img")}catch(e){$("#bgnote").textContent="Image is too large to keep after closing this tab."}
}
function render(){
 const bg=$("#bg");
 if(st.bg==="black"||(st.bg==="custom"&&!st.img))bg.style.backgroundImage="none";
 else bg.style.backgroundImage='url("'+(st.bg==="custom"?st.img:DEFAULT_BG)+'")';
 $("#b-def").classList.toggle("on",st.bg==="default");
 $("#b-blk").classList.toggle("on",st.bg==="black");
 $("#tiles").innerHTML=st.links.map(l=>'<a href="'+esc(l.u)+'" style="--c:'+l.c+'" aria-label="'+esc(l.n)+'">'+iconHTML(l)+'</a>').join("");
 $("#list").innerHTML=st.links.length?st.links.map((l,k)=>'<div class="item" style="--c:'+l.c+'"><i></i><b>'+esc(l.n)+'</b><button data-k="'+k+'" aria-label="Remove '+esc(l.n)+'">Remove</button></div>').join(""):'<p class="hint">No shortcuts yet. Add one below.</p>';
}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
function url(v){v=v.trim();return /^https?:\/\//i.test(v)?v:"https://"+v}
function favicon(u){try{const h=new URL(u).hostname;return h?"https://icons.duckduckgo.com/ip3/"+h+".ico":""}catch(e){return ""}}
function iconHTML(l){
 const letter='<span class="ltr">'+esc((l.n||"?").charAt(0).toUpperCase())+'</span>';
 const src=l.img||(ICONS[l.i]?"":favicon(l.u));
 if(!src)return ICONS[l.i]||letter;
 return '<img src="'+esc(src)+'" alt="" loading="lazy" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'grid\'">'+letter;
}
$("#sf").addEventListener("submit",e=>{
 e.preventDefault();const v=$("#q").value.trim();if(!v)return;
 if(v.toLowerCase()==="/edit"){open(true);$("#q").value="";return;}
 location.href=(!/\s/.test(v)&&/\.[a-z]{2,}/i.test(v))?url(v):"https://www.google.com/search?q="+encodeURIComponent(v);
});
const open=o=>document.body.classList.toggle("open",o);
$("#scrim").onclick=()=>open(false);$("#close").onclick=()=>open(false);
$("#b-def").onclick=()=>{st.bg="default";save();render()};
$("#b-blk").onclick=()=>{st.bg="black";save();render()};
$("#file").onchange=e=>{
 const f=e.target.files[0];if(!f)return;
 const rd=new FileReader();
 rd.onload=()=>{const im=new Image();im.onload=()=>{
  const s=Math.min(1,1400/Math.max(im.width,im.height));
  const c=document.createElement("canvas");c.width=im.width*s;c.height=im.height*s;
  c.getContext("2d").drawImage(im,0,0,c.width,c.height);
  st.img=c.toDataURL("image/jpeg",.82);st.bg="custom";$("#bgnote").textContent="";save();render();
 };im.src=rd.result};
 rd.readAsDataURL(f);e.target.value="";
};
$("#list").onclick=e=>{const k=e.target.dataset.k;if(k===undefined)return;st.links.splice(+k,1);save();render()};
$("#af").onsubmit=e=>{
 e.preventDefault();
 st.links.push({n:$("#an").value.trim(),u:url($("#au").value),c:COLORS[st.links.length%COLORS.length]});
 e.target.reset();save();render();
};
$("#reset").onclick=()=>{st={bg:"default",links:DEF_LINKS.map(l=>({...l})),img:null};save();render()};
render();
