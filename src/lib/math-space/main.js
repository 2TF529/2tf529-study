const root=document.getElementById("math-space");
const panel=document.getElementById("math-panel");
const status=document.getElementById("math-status");
const notice=text=>{status.textContent=text;};
let controller, current="plane";

async function show(mode) {
  controller?.abort();
  const active=new AbortController();
  controller=active;
  current=mode;
  for(const item of root.querySelectorAll("[data-mode]")) {
    item.setAttribute("aria-pressed",String(item.dataset.mode===mode));
  }
  panel.replaceChildren();
  notice("Đang tải…");
  try {
    if(mode==="plane"||mode==="solid"){
      const {mountEditor}=await import("./editor.js");
      if(!active.signal.aborted) await mountEditor(panel,mode,active.signal,notice);
    } else if (mode==="algebra"){
      const {mountAlgebra}=await import("./algebra.mjs");
      if(!active.signal.aborted) mountAlgebra(panel,active.signal,notice);
    } else {
      const {mountLibrary}=await import("./library.js");
      if(!active.signal.aborted) await mountLibrary(panel,active.signal,notice);
    }
    if(!active.signal.aborted) notice("");
  } catch(error) {
    if(!active.signal.aborted) notice(error.message||"Không mở được công cụ.");
  }
}
root.querySelector(".math-modes").addEventListener("click",event=>{
  const button=event.target.closest("[data-mode]");
  if(button)show(button.dataset.mode);
});
window.addEventListener("pagehide",()=>controller?.abort());
window.addEventListener("pageshow",event=>{if(event.persisted)show(current);});
show(current);
