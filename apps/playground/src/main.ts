import { connectEdge, disconnectEdge, type HidAccess, type HidDevice } from "@inputhub/controller-sdk";

const connect = document.querySelector<HTMLButtonElement>("#connect")!;
const disconnect = document.querySelector<HTMLButtonElement>("#disconnect")!;
const status = document.querySelector<HTMLSpanElement>("#status")!;
const dot = document.querySelector<HTMLSpanElement>("#dot")!;
const hid = (navigator as Navigator & { hid?: HidAccess }).hid;
let device: HidDevice | null = null;

function refresh() {
  connect.disabled = !hid || device !== null;
  disconnect.disabled = device === null;
  dot.classList.toggle("on", device !== null);
}
function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}
if (!hid) status.textContent = "WebHID unavailable. Use desktop Chrome or Edge on localhost or HTTPS.";
hid?.addEventListener("disconnect", ({ device: unplugged }) => {
  if (unplugged !== device) return;
  device = null;
  status.textContent = "Controller unplugged.";
  refresh();
});
refresh();
connect.addEventListener("click", async () => {
  if (!hid || device) return;
  connect.disabled = true;
  try {
    device = await connectEdge(hid);
    status.textContent = device ? "Connected: " + device.productName : "No compatible controller selected.";
  } catch (error) {
    status.textContent = "Connection failed: " + errorMessage(error);
  } finally { refresh(); }
});
disconnect.addEventListener("click", async () => {
  if (!device) return;
  disconnect.disabled = true;
  try {
    await disconnectEdge(device);
    device = null;
    status.textContent = "Disconnected.";
  } catch (error) {
    status.textContent = "Disconnect failed: " + errorMessage(error);
  } finally { refresh(); }
});


import "./style.css";
const names = ["D-pad up","D-pad right","D-pad down","D-pad left","Circle","Cross","Square","Triangle","R1","R2","R3","L1","L2","L3","Left paddle","Right paddle"];
const slots = [{symbol:"△",name:"Default"},{symbol:"□",name:"Returnal"},{symbol:"×",name:"Horizon"},{symbol:"○",name:"New profile"}];
const fresh = () => ({buttons:Object.fromEntries(names.map(n=>[n,n])),leftCurve:"Default",rightCurve:"Default",leftDead:0,rightDead:0,l2min:0,l2max:100,r2min:0,r2max:100});
let drafts = slots.map(()=>fresh());
const defaultNames = slots.map(s=>s.name);
const dirty = slots.map(()=>false);
let selected = 1;
let tab = "buttons";
const editor = document.querySelector<HTMLDivElement>("#editor")!;
const slotList = document.querySelector<HTMLDivElement>("#slots")!;
// Escape text before putting it into an innerHTML template.
const esc=(v:string)=>v.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]??c));
function graph(p:string) {
 const powers:Record<string,number>={Default:1,Quick:.65,Precise:1.8,Steady:1.35,Digital:.35,Dynamic:.85};
 const path=Array.from({length:31},(_,i)=>(i?"L":"M")+(25+i/30*180)+" "+(105-Math.pow(i/30,powers[p]??1)*87)).join(" ");
 return `<svg class="curve" viewBox="0 0 225 125" aria-label="Illustrative sensitivity curve" role="img"><g stroke="#2A3142" fill="none"><path d="M25 18V105H205M25 76H205M25 47H205M85 18V105M145 18V105"/><path d="M25 105L205 18" stroke-dasharray="4 4"/></g><path d="${path}" fill="none" stroke="#C8F560" stroke-width="2.5"/></svg>`;
}
function render() {
 const draft = drafts[selected]!;
 const locked = selected===0;
 document.querySelector("#profile-title")!.textContent=slots[selected]!.name;
 document.querySelector("#mode")!.textContent=locked?"Default · read-only":"Local preview";
 slotList.innerHTML=slots.map((s,i)=>`<button class="slot ${i===selected?"active":""}" data-slot="${i}" aria-pressed="${i===selected}"><span>${s.symbol}</span><span>${esc(s.name)}<small>${i===0?"Read-only example":"Example slot"}</small></span></button>`).join("");
 document.querySelectorAll<HTMLButtonElement>("[data-tab]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tab===tab)));
 const disabled=locked?"disabled":"";
 const mapping=(n:string)=>`<label class="mapping"><span>${n}</span><select data-map="${n}" ${disabled}>${names.map(v=>`<option ${draft.buttons[n]===v?"selected":""}>${v}</option>`).join("")}</select></label>`;
 const slider=(key:"leftDead"|"rightDead"|"l2min"|"l2max"|"r2min"|"r2max",title:string,max=100)=>`<label class="slider-row"><span>${title}: <output>${draft[key]}%</output></span><input type="range" min="0" max="${max}" value="${draft[key]}" data-range="${key}" ${disabled}></label>`;
 const curve=(key:"leftCurve"|"rightCurve")=>`<select data-curve="${key}" ${disabled}>${["Default","Quick","Precise","Steady","Digital","Dynamic"].map(v=>`<option ${draft[key]===v?"selected":""}>${v}</option>`).join("")}</select>`;
 if(tab==="buttons") editor.innerHTML=`<h2>Button mapping</h2><p class="muted">Choose the function assigned to each physical input.</p><div class="group"><h3>Rear buttons</h3>${names.slice(14).map(mapping).join("")}</div><div class="group"><h3>Standard buttons</h3>${names.slice(0,14).map(mapping).join("")}</div>`;
 else if(tab==="sticks") editor.innerHTML=`<h2>Stick sensitivity</h2><p class="muted">Offline draft controls — curves are illustrative.</p><div class="group"><h3>Left stick</h3>${curve("leftCurve")}${graph(draft.leftCurve)}${slider("leftDead","Dead zone",30)}</div><div class="group"><h3>Right stick</h3>${curve("rightCurve")}${graph(draft.rightCurve)}${slider("rightDead","Dead zone",30)}</div>`;
 else editor.innerHTML=`<h2>Trigger ranges</h2><p class="muted">Configure software activation range, not physical trigger stops.</p><div class="group"><h3>L2</h3>${slider("l2min","Start")}${slider("l2max","End")}</div><div class="group"><h3>R2</h3>${slider("r2min","Start")}${slider("r2max","End")}</div>`;
 document.querySelector<HTMLButtonElement>("#reset")!.disabled=locked;
}
slotList.addEventListener("click",e=>{const b=(e.target as HTMLElement).closest<HTMLButtonElement>("[data-slot]");if(b){selected=Number(b.dataset.slot);render();}});
document.querySelector("#tabs")!.addEventListener("click",e=>{const b=(e.target as HTMLElement).closest<HTMLButtonElement>("[data-tab]");if(b?.dataset.tab){tab=b.dataset.tab;render();}});
editor.addEventListener("input",e=>{const t=e.target as HTMLInputElement;if(t.type!=="range")return;const out=t.closest(".slider-row")?.querySelector("output");if(out)out.textContent=t.value+"%";});
editor.addEventListener("change",e=>{if(selected===0)return;dirty[selected]=true;const target=e.target as HTMLInputElement|HTMLSelectElement;const d=drafts[selected]!;if(target.dataset.map)d.buttons[target.dataset.map]=target.value;else if(target.dataset.curve==="leftCurve"||target.dataset.curve==="rightCurve")d[target.dataset.curve]=target.value;else {const k=target.dataset.range;if(k==="leftDead"||k==="rightDead"||k==="l2min"||k==="l2max"||k==="r2min"||k==="r2max"){d[k]=Number(target.value);if(d.l2min>d.l2max){if(k==="l2min")d.l2max=d.l2min;else d.l2min=d.l2max;}if(d.r2min>d.r2max){if(k==="r2min")d.r2max=d.r2min;else d.r2min=d.r2max;}}}render();});
document.querySelectorAll<HTMLButtonElement>("[data-focus]").forEach(b=>b.addEventListener("click",()=>{tab="buttons";render();Array.from(editor.querySelectorAll<HTMLSelectElement>("[data-map]")).find(s=>s.dataset.map===b.dataset.focus)?.focus();}));
document.querySelector("#reset")!.addEventListener("click",()=>{if(selected!==0){drafts[selected]=fresh();slots[selected]!.name=defaultNames[selected]!;dirty[selected]=false;render();}});
document.querySelector("#export")!.addEventListener("click",()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({format:"inputhub-preview-v1",name:slots[selected]!.name,settings:drafts[selected]},null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="inputhub-preview.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
render();

type Draft = ReturnType<typeof fresh>;
type Saved = {name:string; settings:Draft};
const games=[
 {name:"Returnal",short:"RETURNAL",genre:"Action",color:"#263f39",accent:"#93c6aa"},
 {name:"Horizon Forbidden West",short:"HORIZON",genre:"Adventure",color:"#364f68",accent:"#f7be88"},
 {name:"Ghost of Tsushima",short:"GHOST OF TSUSHIMA",genre:"Adventure",color:"#552d32",accent:"#e7a4a1"},
 {name:"The Last of Us Part II",short:"THE LAST OF US",genre:"Action",color:"#303b30",accent:"#a4b0a0"},
 {name:"Sniper Elite 5",short:"SNIPER ELITE 5",genre:"Shooter",color:"#514638",accent:"#d0bc92"},
 {name:"God of War Ragnarök",short:"GOD OF WAR",genre:"Adventure",color:"#344556",accent:"#b3cde4"}
];
const community=document.querySelector<HTMLElement>("#community")!;
const studio=document.querySelector<HTMLElement>("#studio")!;
const notice=document.querySelector<HTMLElement>("#notice")!;
const saved:Saved[]=[];
const votes=new Set<string>();
let page="discover", game=0, filter="All", search="";
const clone=(d:Draft):Draft=>structuredClone(d);
let noticeTimer=0;
const notify=(message:string)=>{notice.textContent=message;clearTimeout(noticeTimer);noticeTimer=window.setTimeout(()=>{notice.textContent="";},4000);};
function examples(i:number) {
 const g=games[i]!;
 return ["Fluid Combat","Precision Focus","Balanced Experience"].map((name,j)=>{
  const settings=fresh();
  settings.buttons["Left paddle"]="Cross";settings.buttons["Right paddle"]="Circle";
  settings.leftCurve=j===0?"Quick":"Default";settings.rightCurve=j===1?"Precise":"Default";
  settings.leftDead=3;settings.rightDead=2;
  return {name,settings,fullName:g.name+" — "+name,description:["Keep movement and camera control uninterrupted.","A deliberate response curve for aiming.","Comfortable settings for long sessions."][j]!};
 });
}
function art(g:typeof games[number]) {
 return `<div class="art" style="background:${g.color}"><span class="ring" style="border-color:${g.accent}" aria-hidden="true"></span><strong>${g.short}</strong></div>`;
}
function gameCards(){
 const el=document.querySelector("#games");if(!el)return;
 el.innerHTML=games.map((g,i)=>({g,i})).filter(({g})=>(filter==="All"||g.genre===filter)&&g.name.toLowerCase().includes(search.toLowerCase())).map(({g,i})=>`<button class="game" data-game="${i}">${art(g)}<div class="gameinfo"><b>${g.name}</b><small><span>${g.genre} · PS5</span><span class="count">3 profiles</span></small></div></button>`).join("")||"<p>No matching games.</p>";
}
function show(next:string){
 clearTimeout(noticeTimer);notice.textContent="";
 page=next;studio.hidden=page!=="studio";community.hidden=page==="studio";
 document.querySelectorAll<HTMLButtonElement>(".nav").forEach(b=>{const active=b.dataset.page===(page==="game"?"discover":page);b.classList.toggle("active",active);b.setAttribute("aria-current",active?"page":"false");});
 if(page==="studio"){render();return;}
 if(page==="discover"){
 community.innerHTML=`<div class="hero-row"><div><div class="eyebrow">COMMUNITY PROFILES</div><h1 class="display">Play your way.<br>Load it in one click.</h1><p class="lede muted">Button maps, stick curves and trigger ranges tuned by players, ready for your DualSense Edge.</p></div><label class="search-label">Search games<input class="search" id="search" type="search" placeholder="Returnal, Horizon, Ghost of Tsushima…" value="${esc(search)}"></label></div><div class="filters">${["All","Action","Adventure","Shooter"].map(f=>`<button class="${filter===f?"active":""}" data-filter="${f}" aria-pressed="${filter===f}">${f==="All"?"All games":f}</button>`).join("")}</div><div class="spread"><h2>Popular games</h2><span class="muted">Demo catalog · sample profiles</span></div><div class="games" id="games"></div>`;
 gameCards();document.querySelector<HTMLInputElement>("#search")!.addEventListener("input",e=>{search=(e.target as HTMLInputElement).value;gameCards();});
 }else if(page==="game"){
 const g=games[game]!;
 community.innerHTML=`<button class="back" data-page="discover">← Discover</button><div class="hero">${art(g)}</div><div class="eyebrow">PS5 / ${g.genre.toUpperCase()}</div><h1>${g.name}</h1><p class="muted">Illustrative community configurations. No live community data.</p>${examples(game).map((p,i)=>`<article class="panel profile"><div class="spread"><h2>${p.name}</h2><button data-vote="${i}" aria-pressed="${votes.has(game+":"+i)}">${votes.has(game+":"+i)?"♥":"♡"} Like</button></div><p class="muted">${p.description}</p><div class="spread"><button data-save="${i}">＋ Save</button><button class="primary" data-edit="${i}">Customize profile →</button></div></article>`).join("")}`;
 }else if(page==="library"){
 community.innerHTML=`<div class="eyebrow">WORKSPACE / LIBRARY</div><h1>My profiles</h1><p class="muted">Saved configurations in this browser session.</p>${saved.length?saved.map((s,i)=>`<article class="panel profile"><h2>${esc(s.name)}</h2><p class="muted">DualSense Edge · Local configuration</p><div class="spread"><button data-remove="${i}">Remove</button><button class="primary" data-load="${i}">Open in studio</button></div></article>`).join(""):`<div class="panel empty"><h2>No saved profiles yet</h2><p class="muted">Discover a configuration or save a draft from the studio.</p><button class="primary" data-page="discover">Explore profiles</button></div>`}`;
 }else{
 community.innerHTML=`<div class="eyebrow">HARDWARE / DEVICES</div><h1>DualSense Edge</h1><p class="muted">Controller connection and diagnostics.</p><div class="panel device-panel"><div class="spread"><span>Connection</span><strong id="device-state">${device?"Connected":"Not connected"}</strong></div><div class="spread"><span>Transport</span><strong>USB / WebHID</strong></div><div class="spread"><span>Firmware</span><span class="muted">Not read</span></div><div class="spread"><span>Profile slots</span><strong>4</strong></div></div><p class="muted">Use the connection controls above. Profile reading and writing are not integrated into this UI yet.</p><button data-page="studio">Open controller studio</button>`;
 }
}
// Load into the slot being edited (never the read-only Default), and never
// silently discard unsaved edits there. "Reset draft" restores the slot's name.
function load(s:Saved){
 const target=selected===0?1:selected;
 if(dirty[target]&&!confirm(`Replace your unsaved changes in "${slots[target]!.name}" with "${s.name}"?`))return;
 selected=target;slots[target]!.name=s.name;drafts[target]=clone(s.settings);dirty[target]=false;tab="buttons";show("studio");
}
document.addEventListener("click",e=>{
 const b=(e.target as HTMLElement).closest<HTMLButtonElement>("button");if(!b)return;const d=b.dataset;
 if(d.page){show(d.page);return;}
 if(d.filter){filter=d.filter;show("discover");return;}
 if(d.game!==undefined){game=Number(d.game);show("game");return;}
 if(d.vote!==undefined){const k=game+":"+d.vote;if(votes.has(k))votes.delete(k);else votes.add(k);const liked=votes.has(k);b.setAttribute("aria-pressed",String(liked));b.textContent=(liked?"♥":"♡")+" Like";return;}
 if(d.save!==undefined||d.edit!==undefined){const p=examples(game)[Number(d.save??d.edit)]!;const s={name:p.fullName,settings:clone(p.settings)};if(d.save!==undefined){saved.push(s);notify("Profile saved to your library.");}else load(s);return;}
 if(d.remove!==undefined){saved.splice(Number(d.remove),1);show("library");return;}
 if(d.load!==undefined){const s=saved[Number(d.load)];if(s)load(s);}
});
document.querySelector("#save-draft")!.addEventListener("click",()=>{saved.push({name:slots[selected]!.name,settings:clone(drafts[selected]!)});dirty[selected]=false;notify("Local draft saved.");});
new MutationObserver(()=>{const el=document.querySelector("#device-state");if(el)el.textContent=device?"Connected":"Not connected";}).observe(status,{childList:true,characterData:true,subtree:true});
show("discover");
