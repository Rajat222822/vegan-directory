import fs from "fs";
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
function poly(){const p=[];const n=14;
 for(let i=0;i<=n;i++)p.push([i/n*100,(rnd()*3.2)]);
 for(let i=1;i<=n;i++)p.push([100-rnd()*3.2,i/n*100]);
 for(let i=n-1;i>=0;i--)p.push([i/n*100,100-rnd()*3.2]);
 for(let i=n-1;i>=1;i--)p.push([rnd()*3.2,i/n*100]);
 return "polygon("+p.map(a=>a[0].toFixed(1)+"% "+a[1].toFixed(1)+"%").join(",")+")"}
const scenes=[
 {id:"s1",s:0,d:5,bg:"#ea580c",sheet:"#f4ecd8",ink:"#161616",label:"NOBODY TELLS YOU",html:`<div class="big">Your jacket started as someone's <i>skin.</i></div>`,n:"01 / 04"},
 {id:"s2",s:5,d:7.2,bg:"#1c1917",sheet:"#f4ecd8",ink:"#161616",label:"THE RIVER REMEMBERS",html:`<div class="big sm">The river <i>remembers</i></div><p class="body">In 2023, a government committee reported that the Ganga at Kanpur is more polluted downstream than upstream. It said tannery units and other waste add to that pollution.</p>`,n:"02 / 04",ghost:1,src:"NGT oversight committee report, OA 985-986/2019"},
 {id:"s3",s:12.2,d:6,bg:"#0f3d2e",sheet:"#f4ecd8",ink:"#161616",label:"THE WASTE STAYED",html:`<div class="big sm">The waste <i>stayed</i></div><p class="body">Chromium waste dumped near Rania, in Uttar Pradesh, was only being disposed of in 2023.</p>`,n:"03 / 04",ghost:1,src:"NGT oversight committee report, OA 985-986/2019"},
 {id:"s4",s:18.2,d:6.4,bg:"#7c2d12",sheet:"#f4ecd8",ink:"#161616",label:"NEXT TIME",html:`<div class="big sm">Next time, <i>ask</i></div><ul><li>What is it made of?</li><li>Look for vegan labels</li><li>Back Indian makers</li></ul>`,n:"04 / 04"},
];
let h="";
for(const c of scenes){
 h+=`<div id="${c.id}" class="clip scene" data-start="${c.s}" data-duration="${c.d}" data-track-index="0" style="background:${c.bg}">`;
 if(c.ghost){h+=`<div class="sheet ghost g1" style="clip-path:${poly()};background:#d9cdb0"></div><div class="sheet ghost g2" style="clip-path:${poly()};background:#e8dcc0"></div>`}
 h+=`<div class="sheet main" id="${c.id}m" style="clip-path:${poly()};background:${c.sheet};color:${c.ink}"><div class="tape t1"></div><div class="tape t2"></div><div class="dots"></div><div class="lab">${c.label}</div>${c.html}${c.src?`<div class="src">${c.src}</div>`:""}</div><div class="num">${c.n}</div></div>`;
}
h+=`<div id="end" class="clip scene" data-start="24.6" data-duration="4" data-track-index="0" style="background:#f4ecd8"><div class="endc"><img id="logo" src="assets/logo.png"><div class="brand">VEGAN DUNIYA</div><div class="url">veganduniya.com</div><div class="tag">Vegan products from Indian brands</div></div></div>`;
const out=`<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#000}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;font-family:'Space Mono',monospace}
.scene{position:absolute;inset:0;overflow:hidden}
.sheet{position:absolute;left:90px;top:330px;width:900px;height:1020px}
.ghost.g1{transform:rotate(-7deg);opacity:.9}.ghost.g2{transform:rotate(8deg);opacity:.9}
.main{padding:90px 70px;filter:drop-shadow(0 18px 30px rgba(0,0,0,.45))}
.lab{font-family:'Space Mono',monospace;font-weight:700;font-size:30px;letter-spacing:.12em;background:#fde047;color:#111;border:3px solid #111;display:inline-block;padding:8px 18px}
.big{font-family:'League Gothic',sans-serif;font-size:210px;line-height:.92;margin-top:60px;text-transform:uppercase}
.big.sm{font-size:170px}.big.sm i{font-size:132px;display:inline-block}
.big i{font-family:'Playfair Display',serif;font-style:italic;font-weight:700;text-transform:none;color:#c2410c}
.body{font-family:'Space Mono',monospace;font-size:38px;line-height:1.4;margin-top:50px;color:#292524}
ul{list-style:none;margin-top:50px}li{font-family:'Space Mono',monospace;font-weight:700;font-size:44px;margin:26px 0;padding-left:56px;position:relative}
li:before{content:"";position:absolute;left:0;top:10px;width:30px;height:30px;background:#fde047;border:3px solid #111}
.src{position:absolute;left:70px;bottom:50px;font-size:24px;color:#57534e}
.tape{position:absolute;width:190px;height:54px;background:rgba(253,224,71,.85);top:-18px}
.t1{left:60px;transform:rotate(-8deg)}.t2{right:60px;transform:rotate(7deg)}
.dots{position:absolute;right:0;bottom:0;top:0;bottom:auto;width:220px;height:220px;background:radial-gradient(#c2410c 4px,transparent 5px) 0 0/22px 22px;opacity:.3}
.num{position:absolute;left:90px;bottom:300px;font-family:'Space Mono',monospace;font-size:28px;color:#f4ecd8;opacity:.8}
.endc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#161616}
#logo{width:230px;height:230px;border-radius:44px}
.brand{font-family:'League Gothic',sans-serif;font-size:170px;margin-top:40px}
.url{font-family:'Space Mono',monospace;font-weight:700;font-size:46px;margin-top:10px}
.tag{font-family:'Playfair Display',serif;font-style:italic;font-size:48px;margin-top:40px}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="28.6" data-width="1080" data-height="1920">
${h}
</div>
<script>
const tl=gsap.timeline({paused:true});
const S=${JSON.stringify(scenes.map(s=>({id:s.id,s:s.s,d:s.d})))};
S.forEach((c,i)=>{
 const m="#"+c.id+"m";
 tl.fromTo(m,{y:900,rotation:-9,opacity:0},{y:0,rotation:(i%2?1.5:-1.5),opacity:1,duration:.5,ease:"back.out(1.4)"},c.s+.05);
 tl.fromTo("#"+c.id+" .ghost.g1",{x:-300,opacity:0},{x:-40,opacity:.9,duration:.5,ease:"power3.out"},c.s+.2);
 tl.fromTo("#"+c.id+" .ghost.g2",{x:300,opacity:0},{x:40,opacity:.9,duration:.5,ease:"power3.out"},c.s+.3);
 tl.fromTo("#"+c.id+" .big",{y:40,opacity:0},{y:0,opacity:1,duration:.4,ease:"power3.out"},c.s+.5);
 tl.fromTo("#"+c.id+" .body, #"+c.id+" ul",{opacity:0,y:30},{opacity:1,y:0,duration:.5,ease:"power2.out"},c.s+1.2);
 tl.to(m,{y:-1500,rotation:-14,duration:.3,ease:"power3.in"},c.s+c.d-.35);
});
tl.fromTo("#logo",{scale:.3,opacity:0},{scale:1,opacity:1,duration:.5,ease:"back.out(1.6)"},24.75);
tl.fromTo("#end .brand,#end .url,#end .tag",{y:40,opacity:0},{y:0,opacity:1,duration:.5,stagger:.2,ease:"power3.out"},25.0);
window.__timelines=window.__timelines||{};window.__timelines["main"]=tl;tl.seek(0);
</script></body></html>`;
fs.writeFileSync("/tmp/hfp/vox-reel/index.html",out);
