import { connectEdge, disconnectEdge, type HidAccess, type HidDevice } from "@inputhub/controller-sdk";

const connect = document.querySelector<HTMLButtonElement>("#connect")!;
const disconnect = document.querySelector<HTMLButtonElement>("#disconnect")!;
const status = document.querySelector<HTMLParagraphElement>("#status")!;
const hid = (navigator as Navigator & { hid?: HidAccess }).hid;
let device: HidDevice | null = null;

function refresh() {
  connect.disabled = !hid || device !== null;
  disconnect.disabled = device === null;
}
function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}
if (!hid) status.textContent = "WebHID unavailable. Use desktop Chrome or Edge on localhost or HTTPS.";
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
let selected = 1;
let tab = "buttons";
const editor = document.querySelector<HTMLDivElement>("#editor")!;
const slotList = document.querySelector<HTMLDivElement>("#slots")!;
function render() {
 const draft = drafts[selected]!;
 const locked = selected===0;
 document.querySelector("#profile-title")!.textContent=slots[selected]!.name;
 document.querySelector("#mode")!.textContent=locked?"Default · read-only":"Local preview";
 slotList.innerHTML=slots.map((s,i)=>`<button class="slot ${i===selected?"active":""}" data-slot="${i}" aria-pressed="${i===selected}"><span>${s.symbol}</span><span>${s.name}<small>${i===0?"Read-only example":"Example slot"}</small></span></button>`).join("");
 document.querySelectorAll<HTMLButtonElement>("[data-tab]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tab===tab)));
 const disabled=locked?"disabled":"";
 const mapping=(n:string)=>`<label class="mapping"><span>${n}</span><select data-map="${n}" ${disabled}>${names.map(v=>`<option ${draft.buttons[n]===v?"selected":""}>${v}</option>`).join("")}</select></label>`;
 const slider=(key:"leftDead"|"rightDead"|"l2min"|"l2max"|"r2min"|"r2max",title:string,max=100)=>`<label class="slider-row"><span>${title}: <output>${draft[key]}%</output></span><input type="range" min="0" max="${max}" value="${draft[key]}" data-range="${key}" ${disabled}></label>`;
 const curve=(key:"leftCurve"|"rightCurve")=>`<select data-curve="${key}" ${disabled}>${["Default","Quick","Precise","Steady","Digital","Dynamic"].map(v=>`<option ${draft[key]===v?"selected":""}>${v}</option>`).join("")}</select>`;
 if(tab==="buttons") editor.innerHTML=`<h2>Button mapping</h2><p class="muted">Choose the function assigned to each physical input.</p><div class="group"><h3>Rear buttons</h3>${names.slice(14).map(mapping).join("")}</div><div class="group"><h3>Standard buttons</h3>${names.slice(0,14).map(mapping).join("")}</div>`;
 else if(tab==="sticks") editor.innerHTML=`<h2>Stick sensitivity</h2><p class="muted">Offline draft controls — curve preview is illustrative.</p><div class="group"><h3>Left stick</h3>${curve("leftCurve")}${slider("leftDead","Dead zone",30)}</div><div class="group"><h3>Right stick</h3>${curve("rightCurve")}${slider("rightDead","Dead zone",30)}</div>`;
 else editor.innerHTML=`<h2>Trigger ranges</h2><p class="muted">Configure software activation range, not physical trigger stops.</p><div class="group"><h3>L2</h3>${slider("l2min","Start")}${slider("l2max","End")}</div><div class="group"><h3>R2</h3>${slider("r2min","Start")}${slider("r2max","End")}</div>`;
 document.querySelector<HTMLButtonElement>("#reset")!.disabled=locked;
}
slotList.addEventListener("click",e=>{const b=(e.target as HTMLElement).closest<HTMLButtonElement>("[data-slot]");if(b){selected=Number(b.dataset.slot);render();}});
document.querySelector("#tabs")!.addEventListener("click",e=>{const b=(e.target as HTMLElement).closest<HTMLButtonElement>("[data-tab]");if(b?.dataset.tab){tab=b.dataset.tab;render();}});
editor.addEventListener("change",e=>{if(selected===0)return;const target=e.target as HTMLInputElement|HTMLSelectElement;const d=drafts[selected]!;if(target.dataset.map)d.buttons[target.dataset.map]=target.value;else if(target.dataset.curve==="leftCurve"||target.dataset.curve==="rightCurve")d[target.dataset.curve]=target.value;else {const k=target.dataset.range;if(k==="leftDead"||k==="rightDead"||k==="l2min"||k==="l2max"||k==="r2min"||k==="r2max"){d[k]=Number(target.value);if(d.l2min>d.l2max){if(k==="l2min")d.l2max=d.l2min;else d.l2min=d.l2max;}if(d.r2min>d.r2max){if(k==="r2min")d.r2max=d.r2min;else d.r2min=d.r2max;}}}render();});
document.querySelectorAll<HTMLButtonElement>("[data-focus]").forEach(b=>b.addEventListener("click",()=>{tab="buttons";render();Array.from(editor.querySelectorAll<HTMLSelectElement>("[data-map]")).find(s=>s.dataset.map===b.dataset.focus)?.focus();}));
document.querySelector("#reset")!.addEventListener("click",()=>{if(selected!==0){drafts[selected]=fresh();render();}});
document.querySelector("#export")!.addEventListener("click",()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({format:"inputhub-preview-v1",name:slots[selected]!.name,settings:drafts[selected]},null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="inputhub-preview.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
render();
