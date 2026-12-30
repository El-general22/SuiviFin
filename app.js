/* Culture Navigator. C = content (see README). B = website backend from auth.js, or null inside Claude. */
function startApp(C,B){
const $=i=>document.getElementById(i), esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem("cn-"+k))??d}catch{return d}}, keep=(k,v)=>{try{localStorage.setItem("cn-"+k,JSON.stringify(v))}catch{}};
const {DIMS,COUNTRIES}=C.navigator,HOF=C.hofstede||{},HOFSTEDE=HOF.SCORES||{},HOF_REGION=HOF.REGION||{},HOF_NAMES=HOF.NAMES||[];
let ITEMS=C.assessment?.ITEMS||[],READ=C.assessment?.READ||[];
let ans=B?{}:load("ans2",{}), pair=load("pair",["FR","EG"]), exps=[], status="loading", saveDoc=null, picks={}, openDims=null;
const arr=x=>Array.isArray(x)?x:[];

/* ---- profile ---- */
const answered=()=>ITEMS.filter((_,i)=>ans[i]>=1).length, done=()=>ITEMS.length>0&&answered()===ITEMS.length;
const me=()=>DIMS.map((_,d)=>{const v=ITEMS.map((it,i)=>it[0]===d?ans[i]:0).filter(Boolean);return v.reduce((s,x)=>s+x,0)/v.length});
const side=c=>c==="ME"?{name:"You",v:me()}:{name:COUNTRIES[c][0],v:COUNTRIES[c][1],thin:COUNTRIES[c][2]};
const cname=c=>COUNTRIES[c]?COUNTRIES[c][0]:c;
/* Countries ranked by average distance to profile m, over the dimensions where the country has a placement. */
const closeness=m=>Object.entries(COUNTRIES).map(([c,[name,v,thin]])=>{const g=v.map((x,i)=>x==null?null:Math.abs(x-m[i])),ok=g.filter(x=>x!=null);
 return{c,name,thin,of:ok.length,d:ok.reduce((s,x)=>s+x,0)/ok.length,near:DIMS.filter((_,i)=>g[i]!=null&&g[i]<1).map(d=>d.name)}}).sort((x,y)=>x.d-y.d||x.name.localeCompare(y.name));
const pct=v=>(v-1)*25;
const match=d=>Math.round((1-d/4)*100);
const word=g=>g>=2?"Wide gap":g>=1?"Some gap":"Close";

function options(){
 const o=(done()?'<option value="ME">My own profile</option>':"")+Object.entries(COUNTRIES).sort((x,y)=>x[1][0].localeCompare(y[1][0])).map(([k,c])=>`<option value="${k}">${c[0]}${c[2]?" *":""}</option>`).join("");
 pair=pair.map((c,i)=>COUNTRIES[c]||(c==="ME"&&done())?c:["FR","EG"][i]);
 [$("a"),$("b")].forEach((s,i)=>{s.innerHTML=o;s.value=pair[i]});
}
function gaps(){const A=side(pair[0]),B=side(pair[1]);
 return DIMS.map((d,i)=>{const a=A.v[i],b=B.v[i],ok=a!=null&&b!=null;return{d,a,b,ok,g:ok?Math.abs(a-b):-1,lo:ok&&a<=b?A.name:B.name,hi:ok&&a<=b?B.name:A.name}}).sort((x,y)=>y.g-x.g)}
function track(a,b){
 let s="";if(a!=null&&b!=null&&a!==b){const l=pct(Math.min(a,b)),w=Math.abs(a-b)*25,h=8+Math.abs(a-b)*8;
  s=`<svg style="left:${l}%;width:${w}%;height:${h}px" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100Q50 -100 100 100" fill="none" stroke="#7ec941" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`}
 return `<span class="trk">${s}${b!=null?`<i class="b" style="left:${pct(b)}%"></i>`:""}${a!=null?`<i class="a" style="left:${pct(a)}%"></i>`:""}</span>`}
const rel=(e,dim)=>arr(e.dims).includes(dim);
const names=()=>[side(pair[0]).name,side(pair[1]).name];

function drawNav(){
 const G=gaps(),[A,B]=names(),top=G[0],same=pair[0]===pair[1];
 $("head").textContent=same?"Choose Two Different Sides":top.g<1?`${A} and ${B} Sit Close on Every Dimension`:`${A} and ${B} Do Business Most Differently on ${top.d.name}`;
 $("rows").innerHTML=G.map(x=>`<button class="row" data-d="${x.d.id}"><b>${x.d.name}</b><span class="mid">${x.ok?track(x.a,x.b):""}<span class="ends"><span>${x.d.lo}</span><span>${x.d.hi}</span></span></span><span class="gap ${x.g>=2?"wide":""}">${x.ok?word(x.g):"No placement"}</span></button>`).join("");
 const open=openDims||G.filter(x=>x.g>=1).slice(0,3).map(x=>x.d.id);
 $("guides").innerHTML=G.map(x=>{
  const lo=x.ok&&x.a!==x.b?x.lo:"either party",hi=x.ok&&x.a!==x.b?x.hi:"either party",ls=exps.filter(e=>rel(e,x.d.id)&&e.lesson).slice(0,2);
  return `<details class="guide" id="g-${x.d.id}" ${open.includes(x.d.id)?"open":""}><summary>${x.d.name}<span>${x.ok?word(x.g):"No placement"}</span></summary>
  <p>${x.d.clash.replace("{lo}",lo).replace("{hi}",hi)}</p>
  <div class="three"><div><b>When you negotiate</b><p>${x.d.nego}</p></div><div><b>When you work together</b><p>${x.d.work}</p></div><div class="ask"><b>Ask your partner</b><p>${x.d.ask}</p></div></div>
  ${ls.map(e=>`<p><b>From practice:</b> ${esc(e.lesson)}</p>`).join("")}</details>`}).join("");
 drawHof();drawPair();
}
function drawHof(){
 const a=HOFSTEDE[pair[0]],b=HOFSTEDE[pair[1]],ok=!!(a&&b)&&pair[0]!==pair[1];$("hofBand").hidden=!ok;$("hofSrc").hidden=!Object.keys(HOFSTEDE).length;if(!ok)return;
 const [A,B]=names(),note=(c,i)=>HOF_REGION[c]?.[1].includes(i)?` (regional: ${HOF_REGION[c][0]})`:"",bar=(n,v,c)=>`<div>${n}</div>`+(v==null?`<div class="small soft">No published score</div>`:`<div class="bar"><span style="width:${Math.min(v,100)}%;background:${c}"></span><b>${v}</b></div>`);
 $("hof").innerHTML=HOF_NAMES.map((n,i)=>`<div class="small"><h3>${n}</h3>${bar(A+note(pair[0],i),a[i],"var(--link)")}${bar(B+note(pair[1],i),b[i],"var(--lime)")}</div>`).join("");
}
const OUT={agreement:"Agreement reached",partial:"Partial agreement",none:"No agreement",ongoing:"Ongoing"};
function card(e){
 const f=[["Conflict",e.tension],["Underneath",e.underneath],["What helped",e.intervention],["Result",[OUT[e.outcome],e.outcomeNote].filter(Boolean).join(". ")],["Lesson",e.lesson]].filter(x=>x[1]);
 return `<article class="exp"><h3>${esc(e.title)}</h3><div class="small soft">${[e.date,e.setting].filter(Boolean).map(esc).join(", ")}</div>
 <div class="tags">${arr(e.cultures).map(c=>`<span class="tag">${esc(cname(c))}</span>`).join("")}${arr(e.dims).map(d=>`<span class="tag">${esc(DIMS.find(x=>x.id===d)?.name||d)}</span>`).join("")}</div>
 <dl>${f.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl></article>`}
const wait=()=>status==="loading"?"Loading experiences…":status==="off"?"Experiences could not be loaded. Sign in to Claude and open this page again to see them.":"";
function drawPair(){
 const cs=pair.filter(c=>c!=="ME"),score=e=>cs.filter(c=>arr(e.cultures).includes(c)).length;
 const hit=exps.filter(score).sort((x,y)=>score(y)-score(x)).slice(0,3);
 $("pairExp").innerHTML=hit.length?hit.map(card).join(""):`<p>${wait()||(exps.length?"No experience involves these cultures yet.":"No experiences have been added yet.")} <a href="#experiences">${exps.length?"See all experiences":"See how to share one"}</a></p>`;
}

/* ---- assessment ---- */
function drawItems(){
 $("items").innerHTML=ITEMS.map((it,i)=>{const L=it[3]?it[2]:it[1],R=it[3]?it[1]:it[2];
  const lab=["Much more like the first statement","A little more like the first","In between","A little more like the second","Much more like the second statement"];
  return `<fieldset><legend>${L} Or: ${R}</legend><p>${L}</p><div class="scale">${[1,2,3,4,5].map(n=>{const v=it[3]?6-n:n;return `<label for="q${i}-${n}"><input type="radio" id="q${i}-${n}" name="q${i}" value="${v}" aria-label="${lab[n-1]}" ${ans[i]===v?"checked":""}></label>`}).join("")}</div><p>${R}</p></fieldset>`}).join("")}
function drawResult(){
 const n=answered();$("progT").textContent=n===ITEMS.length?"All 16 answered. Your profile is below.":`${n} of ${ITEMS.length} answered`;$("progB").style.width=n/ITEMS.length*100+"%";
 $("result").hidden=!done();if(!done())return;
 const m=me(),K=closeness(m),[k1,k2]=K,tie=k2.d-k1.d<.1;
 $("near").textContent=tie?`Your Business Style Is Closest to ${k1.name} and ${k2.name}`:`Your Business Style Is Closest to ${k1.name}`;
 $("nearNote").textContent=(tie?"The two are too close to separate. ":"")+(k1.near.length?`You and ${k1.name} are close on: ${k1.near.join(", ").toLowerCase()}.`:"")+(Math.max(...m.map(v=>Math.abs(v-3)))<=.75?" Your answers sit near the middle on every dimension, so this result is weak.":"");
 const li=(x,i,n)=>`<li><span><b class="${n?"big":""}">${x.name}${x.thin?" *":""}</b><br><span class="small">${match(x.d)}% match · close on ${x.near.length} of ${x.of} dimensions</span></span><button type="button" data-c="${x.c}">Compare</button></li>`;
 $("ranks").innerHTML=`<div><h3>Closest to You</h3><ol>${K.slice(0,5).map((x,i)=>li(x,i,1)).join("")}</ol></div><div><h3>Furthest From You</h3><ol>${K.slice(-3).reverse().map((x,i)=>li(x,i,0)).join("")}</ol></div>`;
 $("mine").innerHTML=DIMS.map((d,i)=>`<div class="row"><b>${d.name}</b><span class="mid">${track(m[i],null)}<span class="ends"><span>${d.lo}</span><span>${d.hi}</span></span><span class="small">${READ[i][m[i]<2.5?0:m[i]>3.5?2:1]}</span></span><span></span></div>`).join("");
}
function changed(){B||keep("ans2",ans);drawResult();options();drawNav();push()}
let timer;function push(){clearTimeout(timer);timer=setTimeout(()=>{if(saveDoc)saveDoc.set({answers:{...ans},updatedAt:Date.now()}).catch(()=>{$("saveNote").textContent="Your answers could not be saved to your account. They are kept in this browser."})},800)}
function drawCases(){
 const c=exps.filter(e=>e.scenario&&arr(e.scenario.options).length);
 $("cases").innerHTML=c.length?c.map(e=>`<article class="exp"><h3>${esc(e.title)}</h3><p>${esc(e.scenario.situation)}</p><p><b>${esc(e.scenario.question)}</b></p>${e.scenario.options.map((o,j)=>{const on=picks[e.id]===j;return `<button class="opt" data-e="${esc(e.id)}" data-j="${j}" aria-pressed="${on}">${esc(o.text)}</button>${on?`<p class="why"><b>${esc({strong:"Strong choice.",partial:"Partly helpful.",risky:"Risky here."}[o.fit]||"")}</b> ${esc(o.why)}</p>`:""}`}).join("")}</article>`).join(""):`<p>${wait()||"Practice cases appear here as experiences are added."}</p>`}

/* ---- experiences ---- */
function drawFilters(){
 const cs=[...new Set(exps.flatMap(e=>arr(e.cultures)))].sort((x,y)=>cname(x).localeCompare(cname(y))),d=$("fd").value,c=$("fc").value;
 $("fd").innerHTML='<option value="">All dimensions</option>'+DIMS.map(x=>`<option value="${x.id}">${x.name} (${exps.filter(e=>rel(e,x.id)).length})</option>`).join("");
 $("fc").innerHTML='<option value="">All cultures</option>'+cs.map(x=>`<option value="${esc(x)}">${esc(cname(x))}</option>`).join("");
 $("fd").value=d;$("fc").value=cs.includes(c)?c:""}
function drawList(){
 const q=$("q").value.trim().toLowerCase(),d=$("fd").value,c=$("fc").value;$("expTools").hidden=!exps.length;
 $("expIntro").textContent=exps.length?`${exps.length} anonymised ${exps.length===1?"experience feeds":"experiences feed"} the Navigator’s advice and the practice cases.`:wait()||"No experiences yet. The first one you share will appear here, in the Navigator’s advice and, where it suits, as a practice case.";
 const r=exps.filter(e=>(!d||rel(e,d))&&(!c||arr(e.cultures).includes(c))&&(!q||[e.title,e.setting,e.tension,e.underneath,e.intervention,e.outcomeNote,e.lesson,...arr(e.cultures).map(cname)].join(" ").toLowerCase().includes(q)));
 $("list").innerHTML=r.length?r.map(card).join(""):exps.length?"<p>No experience matches. Try fewer filters.</p>":""}
function drawExp(){drawFilters();drawList();drawCases();drawNav()}

/* ---- report ---- */
function reportHtml(){
 const m=me(),K=closeness(m),e=esc,date=new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});
 const best=K.slice(0,5),far=K.slice(-3).reverse(),weak=Math.max(...m.map(v=>Math.abs(v-3)))<=.75;
 const rowsFor=c=>{const v=COUNTRIES[c][1],n=COUNTRIES[c][0];return DIMS.map((d,i)=>{const a=m[i],b=v[i];if(b==null)return null;return{d,a,b,g:Math.abs(a-b),lo:a<=b?"you":n,hi:a<=b?n:"you"}}).filter(Boolean).sort((x,y)=>y.g-x.g)};
 const wide=x=>{const r=rowsFor(x.c).filter(r=>r.g>=2).map(r=>r.d.name);return r.length?e(r.join(", ")):"No wide gap"};
 const close=x=>x.near.length?e(x.near.join(", ")):"No dimension within one point";
 const detail=(x,label)=>{const rows=rowsFor(x.c),gaps=rows.filter(r=>r.g>=1).slice(0,3);
  return `<section class="pair"><h2>${label}: ${e(x.name)} <span>${match(x.d)}% match</span></h2>
  <table><thead><tr><th>Dimension</th><th class="n">You</th><th class="n">${e(x.name)}</th><th>Gap</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${e(r.d.name)}</td><td class="n">${r.a.toFixed(1)}</td><td class="n">${r.b.toFixed(1)}</td><td>${word(r.g)}</td></tr>`).join("")}</tbody></table>
  ${gaps.length?gaps.map(r=>`<div class="gap"><h3>${e(r.d.name)}: ${e(word(r.g).toLowerCase())}</h3><p>${e(r.d.clash.replace("{lo}",r.lo).replace("{hi}",r.hi))}</p><p><b>When you negotiate:</b> ${e(r.d.nego)}</p><p><b>When you work together:</b> ${e(r.d.work)}</p><p><b>Ask your partner:</b> ${e(r.d.ask)}</p></div>`).join(""):"<p>No real gap on any dimension. Still check the partner’s own style.</p>"}
  </section>`};
 const css="body{font:16px/1.55 system-ui,sans-serif;max-width:860px;margin:32px auto;padding:0 20px;color:#1d2a35}h1{font-size:28px;margin:0 0 4px}h2{font-size:20px;margin:32px 0 8px;border-bottom:2px solid #7ec941;padding-bottom:4px}h2 span{font-size:15px;color:#4a6b5a;font-weight:normal}h3{font-size:16px;margin:18px 0 4px}table{width:100%;border-collapse:collapse;font-size:14px;margin:8px 0}th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #d8e0e6;vertical-align:top}th{background:#f2f6f8}.n{text-align:right;font-variant-numeric:tabular-nums}.soft{color:#667}.note{font-size:14px;background:#f2f6f8;padding:12px 16px;border-radius:8px}.gap{margin-bottom:12px}@media print{body{margin:12mm}h2{break-after:avoid}}";
 return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Culture profile report</title><style>${css}</style>
<h1>Culture profile report</h1><p class="soft">Business between countries · ${e(date)}</p>
<p class="note">Prepared for your own use. Country positions are directional estimates, not published scores, and describe averages, not the person across the table. Check every point with the people you work with.</p>
<h2>Your profile</h2>
<table><thead><tr><th>Dimension</th><th>Scale</th><th class="n">Your score (1–5)</th><th>What it suggests</th></tr></thead><tbody>${DIMS.map((d,i)=>`<tr><td>${e(d.name)}</td><td>${e(d.lo)} — ${e(d.hi)}</td><td class="n">${m[i].toFixed(1)}</td><td>${e(READ[i][m[i]<2.5?0:m[i]>3.5?2:1])}</td></tr>`).join("")}</tbody></table>
<h2>Closest countries</h2>
<table><thead><tr><th>Country</th><th class="n">Match</th><th>Close on</th></tr></thead><tbody>${best.map(x=>`<tr><td><b>${e(x.name)}</b>${x.thin?' <span class="soft">(thin basis)</span>':""}</td><td class="n">${match(x.d)}%</td><td>${close(x)}</td></tr>`).join("")}</tbody></table>
<h2>Furthest countries</h2>
<table><thead><tr><th>Country</th><th class="n">Match</th><th>Wide gap on</th></tr></thead><tbody>${far.map(x=>`<tr><td><b>${e(x.name)}</b>${x.thin?' <span class="soft">(thin basis)</span>':""}</td><td class="n">${match(x.d)}%</td><td>${wide(x)}</td></tr>`).join("")}</tbody></table>
${detail(best[0],"Closest match")}
${detail(far[0],"Furthest from you")}
<h2>How to read this report</h2>
<ul><li>Match is 100% when your answers and a country’s estimated position are identical on every dimension, and falls with each point of distance.</li>
<li>Country positions follow the general patterns of Erin Meyer’s Culture Map. They are estimates, not her published scores. “Thin basis” marks countries rarely placed in that framework.</li>
<li>A gap is a question to check, not a prediction. No gap does not mean no conflict.</li>
<li>Industry, company, team and personality often matter more than national culture. What you see in the room, and what your partner says about themselves, should override this report.</li></ul>
${weak?'<p class="note">Your answers sit near the middle on every dimension, so this result is weak. Answer again, quickly and without overthinking, to see whether it holds.</p>':""}
</html>`;
}
function report(){
 const a=document.createElement("a"),url=URL.createObjectURL(new Blob([reportHtml()],{type:"text/html"}));
 a.href=url;a.download="culture-profile-report.html";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
 $("reportMsg").textContent="Report downloaded. Open it and print to PDF to keep a copy.";
}

/* ---- copy ---- */
async function copy(t,m){try{await navigator.clipboard.writeText(t);$(m).textContent="Copied."}catch{$(m).textContent="Copying was blocked by the browser."}setTimeout(()=>$(m).textContent="",4000)}
function brief(){const [A,B]=names(),fill=x=>x.d.clash.replace("{lo}",x.lo).replace("{hi}",x.hi),G=gaps().filter(x=>x.g>=1).slice(0,3);
 return [`Business briefing: ${A} and ${B}`,"",...(G.length?G.flatMap(x=>[`${x.d.name} (${word(x.g).toLowerCase()})`,fill(x),`Negotiating: ${x.d.nego}`,`Working together: ${x.d.work}`,`Ask: ${x.d.ask}`,""]):["No clear gap at country level. Look at personal, family or company culture instead.",""]),"These are rough country-level business tendencies. Industry, company and personality often matter more. Check them with the people in the room."].join("\n")}

/* ---- events ---- */
["a","b"].forEach((k,i)=>$(k).onchange=e=>{pair[i]=e.target.value;openDims=null;keep("pair",pair);drawNav()});
$("swap").onclick=()=>{pair.reverse();keep("pair",pair);options();drawNav()};
$("rows").onclick=e=>{const b=e.target.closest(".row");if(b){const g=$("g-"+b.dataset.d);g.open=true;g.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})}};
$("guides").addEventListener("click",()=>setTimeout(()=>openDims=[...document.querySelectorAll(".guide[open]")].map(x=>x.id.slice(2))));
$("copyBrief").onclick=()=>copy(brief(),"briefMsg");$("copyTpl").onclick=()=>copy($("tpl").textContent,"tplMsg");$("report").onclick=report;
$("items").onchange=e=>{ans[+e.target.name.slice(1)]=+e.target.value;changed()};
$("reset").onclick=()=>{ans={};drawItems();changed();scrollTo(0,0)};
const compare=c=>{if(c)pair[1]=c;else if(pair[1]==="ME")pair[1]=pair[0];pair[0]="ME";openDims=null;keep("pair",pair);options();drawNav();location.hash="navigator"};
$("useMe").onclick=()=>compare();$("ranks").onclick=e=>{const b=e.target.closest("button");if(b)compare(b.dataset.c)};
$("cases").onclick=e=>{const b=e.target.closest(".opt");if(b){const id=b.dataset.e,j=b.dataset.j;picks[id]=+j;drawCases();[...document.querySelectorAll(".opt")].find(x=>x.dataset.e===id&&x.dataset.j===j)?.focus()}};
$("q").oninput=drawList;$("fd").onchange=drawList;$("fc").onchange=drawList;
const V=B?["navigator","assessment"]:["navigator","assessment","experiences"];
function route(){const h=location.hash.slice(1),v=V.includes(h)?h:V[0];V.forEach(x=>$("v-"+x).hidden=x!==v);document.querySelectorAll("nav a").forEach(a=>a.hash==="#"+v?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));scrollTo(0,0)}
addEventListener("hashchange",route);

/* ---- start ---- */
if(B){["pairBand","caseBand","expNote"].forEach(i=>$(i).hidden=true);document.querySelector('nav a[href="#experiences"]').hidden=true;$("quiz").hidden=!C.assessment}
options();drawItems();drawResult();drawExp();route();
window.claude?.hot?.snapshot?.(()=>({q:$("q").value,fd:$("fd").value,picks}));
const back=s=>{if(!s)return;$("q").value=s.q||"";$("fd").value=s.fd||"";picks=s.picks||{};drawList();drawCases()};
window.claude?.hot?.ready?window.claude.hot.ready(back):back(window.claude?.hot?.data);

if(B){ /* website: auth.js supplies the paid content and stores the answers */
 $("saveNote").textContent="Your answers are saved to your account.";
 saveDoc={set:d=>B.save(d)};
 return{unlock(A,saved,g){ITEMS=A.ITEMS;READ=A.READ;const has=!!saved&&Object.keys(saved).length>0;ans=has?{...saved}:{...(g||{})};if(!has&&Object.keys(ans).length)push();$("pay").hidden=true;$("quiz").hidden=false;drawItems();drawResult();options();drawNav()},
  lock(){ITEMS=[];READ=[];ans={};$("items").innerHTML="";$("ranks").innerHTML=$("mine").innerHTML="";$("quiz").hidden=true;$("result").hidden=true;$("pay").hidden=false;options();drawNav()}}
}
(async()=>{
 const late=setTimeout(()=>{if(status==="loading"){status="off";drawExp()}},10000);
 const db=await window.claude?.use?.("db").catch(()=>null);
 if(!db){clearTimeout(late);status="off";drawExp();return}
 db.collection("experiences").onSnapshot(s=>{clearTimeout(late);status="ok";exps=s.docs.map(d=>({...d.data(),id:d.id})).sort((x,y)=>String(y.date||"").localeCompare(String(x.date||"")));drawExp()},()=>{clearTimeout(late);status="off";drawExp()});
 const user=await window.claude.use("user").catch(()=>null),id=await user?.id?.();if(!id)return;
 const ref=db.doc("data/users/"+id+"/style2");
 try{const s=await ref.get();
  if(s.exists&&!answered()){ans={...s.data().answers};B||keep("ans2",ans);drawItems();drawResult();options();drawNav()}
  if(s.metadata?.fromCache)return;
  saveDoc=ref;$("saveNote").textContent="Your answers are saved to your account. Only you can see them.";if(!s.exists&&answered())push();
 }catch{}
})();
}
