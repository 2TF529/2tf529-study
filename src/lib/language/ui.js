export function node(tag,text,attrs={}){
  const out=document.createElement(tag);
  if(text!=null)out.textContent=text;
  for(const [key,value] of Object.entries(attrs)){
    if(value===false||value==null)continue;
    out.setAttribute(key,value===true?"":value);
  }
  return out;
}
export function button(text,run,signal,attrs={}){
  const out=node("button",text,{type:"button",...attrs});
  out.addEventListener("click",run,{signal});
  return out;
}
export function select(options,value,label){
  const out=node("select",null,{"aria-label":label});
  for(const [key,text] of options)out.add(new Option(text,key));
  out.value=value;
  return out;
}
export const field=(label,input)=>{const out=node("label",label+" ");out.append(input);return out;};
export const bar=(...items)=>{const out=node("div",null,{class:"nx-bar"});out.append(...items);return out;};
export const section=(...items)=>{const out=node("section",null,{class:"nx-section"});out.append(...items);return out;};
export function announce(status,text){status.textContent=text;}
export function saveFile(text,name,type="application/json"){
  const url=URL.createObjectURL(new Blob([text],{type})),a=node("a",null,{href:url,download:name});
  a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);
}
export function localVoice(lang){
  return window.speechSynthesis?.getVoices().find(v=>v.localService&&v.lang.toLowerCase().replace("_","-")===lang.toLowerCase())||null;
}
export function speak(text,lang,rate=1,end){
  const voice=localVoice(lang);
  if(!voice||!text)return false;
  const message=new SpeechSynthesisUtterance(text);
  message.lang=lang;message.voice=voice;message.rate=rate;message.onend=end||null;
  speechSynthesis.cancel();speechSynthesis.speak(message);return true;
}
export const stopSpeak=()=>window.speechSynthesis?.cancel();
const icons={
  arrow:"M4 12h15m-6-6 6 6-6 6",
  back:"M20 12H5m6 6-6-6 6-6",
  book:"M12 6C9 4 5 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-2-1-6-1-9 1Zm0 0v14",
  cards:"M7 4h12a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm-4 3v13a1 1 0 0 0 1 1h13",
  audio:"M3 9h4l5-4v14l-5-4H3Zm13-1a6 6 0 0 1 0 8m2-11a10 10 0 0 1 0 14",
  bookmark:"M6 4h12v16l-6-4-6 4z",
  check:"m5 12 4 4L19 6",
  close:"m6 6 12 12M6 18 18 6",
  pen:"m4 20 4-1L20 7l-3-3L5 16l-1 4Zm10-13 3 3",
  grid:"M4 4h16v16H4zM4 12h16M12 4v16",
  play:"m9 5 11 7-11 7z",
  undo:"M3 10h11a5 5 0 0 1 0 10h-3M8 5l-5 5 5 5",
  shuffle:"M4 6h3c5 0 5 12 10 12h3m-4-4 4 4-4 4M4 18h3c5 0 5-12 10-12h3m-4-4 4 4-4 4",
  star:"m12 3 2.7 5.6 6.3.9-4.5 4.4 1 6.1-5.5-2.9-5.5 2.9 1-6.1L3 9.5l6.3-.9z",
  search:"M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm5 11.5L21 21",
  focus:"M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",
};
export function icon(name){
  const ns="http://www.w3.org/2000/svg";
  const svg=document.createElementNS(ns,"svg");
  for(const [key,value] of Object.entries({viewBox:"0 0 24 24",width:"18",height:"18",fill:"none",stroke:"currentColor","stroke-width":"1.7","stroke-linejoin":"round","stroke-linecap":"round","aria-hidden":"true",focusable:"false"})){
    svg.setAttribute(key,value);
  }
  const path=document.createElementNS(ns,"path");path.setAttribute("d",icons[name]||icons.arrow);svg.append(path);
  return svg;
}
export function action(name,text,run,signal,attrs={}){
  const el=button("",run,signal,attrs);
  el.classList.add("nx-action");
  el.append(icon(name),node("span",text));
  return el;
}
export function meter(value,total,label){
  return node("progress",null,{class:"nx-meter",value,max:Math.max(total,1),"aria-label":label});
}
