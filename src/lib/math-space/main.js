const root=document.getElementById("math-space");
const panel=document.getElementById("math-panel");
const status=document.getElementById("math-status");
const notice=text=>{status.textContent=text;};
let controller, current="plane", currentExercise=null;
try{root.dataset.paper=localStorage.getItem("2tf529:math-space:paper")==="dark"?"dark":"light";}catch{}
const paper=root.querySelector("[data-paper-toggle]");
paper.setAttribute("aria-pressed",String(root.dataset.paper==="dark"));
paper.addEventListener("click",()=>{
  root.dataset.paper=root.dataset.paper==="dark"?"light":"dark";
  paper.setAttribute("aria-pressed",String(root.dataset.paper==="dark"));
  try{localStorage.setItem("2tf529:math-space:paper",root.dataset.paper);}catch{}
});
const fullscreen=root.querySelector("[data-fullscreen]");
const fullPressed=()=>fullscreen.setAttribute("aria-pressed",String(document.fullscreenElement===root||root.classList.contains("mw-expanded")));
fullscreen.addEventListener("click",async()=>{
  if(root.classList.contains("mw-expanded")){root.classList.remove("mw-expanded");fullPressed();return;}
  if(document.fullscreenElement===root){await document.exitFullscreen();return;}
  try{await root.requestFullscreen();}catch{root.classList.toggle("mw-expanded");}
  fullPressed();
});
document.addEventListener("fullscreenchange",fullPressed);

async function show(mode,exercise=null) {
  controller?.abort();
  const active=new AbortController();
  controller=active;
  current=mode;
  currentExercise=exercise;
  root.dataset.view=mode;
  for(const item of root.querySelectorAll("[data-mode]")) {
    item.setAttribute("aria-pressed",String(item.dataset.mode===mode));
  }
  panel.replaceChildren();
  notice("Đang tải…");
  try {
    if(mode==="plane"){
      const {mountPlane}=await import("./plane.js");
      if(!active.signal.aborted)mountPlane(panel,active.signal,notice,{exercise});
    } else if(mode==="solid"){
      const {mountEditor}=await import("./editor.js");
      if(!active.signal.aborted) await mountEditor(panel,active.signal,notice);
    } else if (mode==="algebra"){
      const {mountAlgebra}=await import("./algebra.mjs");
      if(!active.signal.aborted) mountAlgebra(panel,active.signal,notice);
    } else {
      const {mountLibrary}=await import("./library.js");
      if(!active.signal.aborted) await mountLibrary(panel,active.signal,notice,exercise=>show("plane",exercise));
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
window.addEventListener("pageshow",event=>{if(event.persisted)show(current,currentExercise);});
show(current);
