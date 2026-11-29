(function(){
  var P=window.PALETTES||[];
  if(!P.length)return;
  var i=0;
  try{i=parseInt(localStorage.getItem("sp_scheme")||"0",10)||0}catch(e){}
  var p=P[((i%P.length)+P.length)%P.length];
  try{localStorage.setItem("sp_scheme",String((i+1)%P.length))}catch(e){}
  window.PALETTE=p;

  function hexA(h,a){
    h=String(h||"#000").replace("#","");
    if(h.length===3)h=h.split("").map(function(c){return c+c}).join("");
    var n=parseInt(h,16);
    if(isNaN(n))return "rgba(0,0,0,"+a+")";
    return "rgba("+((n>>16)&255)+","+((n>>8)&255)+","+(n&255)+","+a+")";
  }
  var r=document.documentElement.style;
  r.setProperty("--bg",p.surface);
  r.setProperty("--ink",p.onSurface);
  r.setProperty("--muted",p.onSurfaceVariant);
  r.setProperty("--glass",hexA(p.surface,.5));
  r.setProperty("--sheet-glass",hexA(p.surface,.58));
  r.setProperty("--raised",p.surfaceVariant);
  r.setProperty("--line",hexA(p.outline,.5));
  r.setProperty("--danger",p.error);
  r.setProperty("--primary",p.primary);
  r.setProperty("--on-primary",p.onPrimary);
  r.setProperty("--green",p.green);
  document.documentElement.setAttribute("data-scheme",p.name);
  var tc=document.querySelector('meta[name="theme-color"]');
  if(tc)tc.setAttribute("content",p.surface);
})();
