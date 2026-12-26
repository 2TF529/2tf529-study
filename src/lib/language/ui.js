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
