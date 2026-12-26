import {orderedScore,recognize} from "./strokes.mjs";
import {bar,button,field,node,section,select} from "./ui.js";

const svgTag=(tag,attributes={})=>{
  const el=document.createElementNS("http://www.w3.org/2000/svg",tag);
  for(const [k,v] of Object.entries(attributes))el.setAttribute(k,v);
  return el;
};
const han=s=>[...new Set(String(s).match(/[\u3400-\u9fff\u{20000}-\u{323af}]/gu)||[])];
const strokeBucket=(code,char)=>char.codePointAt(0)%(code==="zh"?8:5);
function template(code,data){
  if(!data)return null;
  if(code==="zh")return {paths:data[0],samples:data[1].map(s=>s.map(([x,y])=>[x,900-y])),view:"0 0 1024 1024",transform:"translate(0 900) scale(1 -1)"};
  return {paths:data[0],components:data[1],view:"0 0 109 109"};
}

export function mountWriting(ctx){
  const {panel,code,course,state,lesson,load,signal,notice}=ctx;
  const vocabulary=[...lesson.words,...state.notebook];
  const characters=code==="ko"?[...new Set(vocabulary.flatMap(w=>w.term.match(/[가-힣]/g)||[]))]:han(vocabulary.map(w=>w.term).join(""));
  const options=select(characters.map(x=>[x,x]),characters[0],"Mẫu ký tự");
  const other=node("input",null,{maxlength:4,placeholder:"Chữ khác","aria-label":"Tra nét theo chữ"});
  const message=node("p",null,{role:"status"});
  const sample=svgTag("svg",{"aria-label":"Chữ mẫu"});
  const canvas=node("canvas",null,{width:560,height:560,"aria-label":"Bảng luyện viết"});
  const pen=canvas.getContext("2d");
  const rows=node("input",null,{type:"number",min:3,max:25,value:10,"aria-label":"Số hàng"});
  const size=node("input",null,{type:"number",min:18,max:48,value:29,"aria-label":"Cỡ ô"});
  const form=select([["trace","Mẫu · nét mờ · ô trống"],["empty","Mẫu · ô trống"],["order","Mẫu · số thứ tự nét · ô trống"]],"trace","Kiểu phiếu");
  const sheetWord=select(vocabulary.map((w,i)=>[String(i),w.term]),"0","Từ hoặc cụm từ in");
  const sheet=node("div",null,{class:"nx-box",hidden:true});
  let strokes=[],active=null,current=null,drawn=[],glyph=options.value,seq=0,timer=0;
  const draw=()=>{
    pen.clearRect(0,0,560,560);pen.strokeStyle=getComputedStyle(canvas).color;pen.lineCap="round";pen.lineJoin="round";pen.lineWidth=7;
    for(const stroke of strokes){
      pen.beginPath();pen.moveTo(...stroke[0]);
      for(const p of stroke.slice(1))pen.lineTo(...p);
      if(stroke.length===1)pen.lineTo(stroke[0][0]+1,stroke[0][1]+1);
      pen.stroke();
    }
  };
  const local=e=>{const rect=canvas.getBoundingClientRect();return [(e.clientX-rect.left)*560/rect.width,(e.clientY-rect.top)*560/rect.height];};
  function listen(el,event,run){el.addEventListener(event,run,{signal});}
  listen(canvas,"pointerdown",e=>{if(!e.isPrimary||e.button!==0||strokes.length>=48)return;canvas.setPointerCapture(e.pointerId);active=e.pointerId;strokes.push([local(e)]);draw();});
  listen(canvas,"pointermove",e=>{if(e.pointerId!==active)return;const ps=strokes.at(-1);if(ps.length<360)ps.push(local(e));draw();});
  for(const event of ["pointerup","pointercancel","lostpointercapture"])listen(canvas,event,()=>{active=null;});
  async function dataFor(char){
    if(code==="ko"||!han(char).length)return null;
    const part=await load.get(code+"-strokes-"+strokeBucket(code,char),signal);
    return template(code,part[char]);
  }
  function paths(data,container){
    const layer=svgTag("g",data.transform?{transform:data.transform}:{});
    for(const path of data.paths)layer.append(svgTag("path",{d:path,fill:code==="zh"?"currentColor":"none",stroke:code==="ja"?"currentColor":"none","stroke-width":"3","stroke-linecap":"round"}));
    container.append(layer);
    return Array.from(layer.children);
  }
  function samples(data,items){
    return data.samples||items.map(path=>Array.from({length:24},(_,i)=>{
      const p=path.getPointAtLength(path.getTotalLength()*i/23);
      return [p.x,p.y];
    }));
  }
  async function prepare(char){
    const version=++seq;glyph=char;clearTimeout(timer);sample.replaceChildren();
    sample.setAttribute("viewBox","0 0 109 109");current=null;drawn=[];
    strokes=[];draw();
    if(!char)return;
    try{
      const data=await dataFor(char);
      if(signal.aborted||version!==seq)return;
      if(!data){
        const letter=svgTag("text",{x:"54",y:"72","text-anchor":"middle","font-size":"65",fill:"currentColor"});letter.textContent=char;sample.append(letter);
        message.textContent=code==="ko"?"Viết theo mẫu trên lưới 원고지. Hệ thống chưa chấm nét Hangul.":"Chưa có dữ liệu nét gốc cho chữ này. Bạn vẫn có thể luyện theo chữ mẫu.";
        return;
      }
      sample.setAttribute("viewBox",data.view);
      drawn=paths(data,sample);
      current={data,samples:samples(data,drawn)};
      message.textContent=data.paths.length+" nét theo nguồn hình học"+(data.components?" · Thành phần: "+data.components:"")+".";
    }catch(error){if(!signal.aborted&&version===seq)notice(error.message);}
  }
  function animate(){
    if(!drawn.length)return;
    clearTimeout(timer);
    for(const p of drawn)p.style.opacity=".13";
    let step=0;
    const show=()=>{if(step>=drawn.length||signal.aborted)return;drawn[step++].style.opacity="1";timer=setTimeout(show,340);};
    show();
  }
  function verify(){
    if(!current){message.textContent="Chưa có nét chuẩn cho chữ đang chọn.";return;}
    const result=orderedScore(strokes,current.samples);
    if(!result){message.textContent=`Đã viết ${strokes.length} / ${current.samples.length} nét theo mẫu.`;return;}
    const bad=result.flatMap((n,i)=>n>.21?[i+1]:[]);
    message.textContent=bad.length?"So lại thứ tự, chiều hoặc hình dáng nét "+bad.join(", ")+".":"Các nét khớp tương đối về hình dáng, thứ tự và chiều.";
    ctx.skill("writing");
  }
  async function find(){
    if(!strokes.length){message.textContent="Hãy viết một chữ trước.";return;}
    const initial=strokes.map(ps=>[...ps]),token=seq;
    const pool=[...new Set([...han(lesson.words.map(w=>w.term).join("")),glyph])];
    const candidates=[];
    const memo=new Map();
    for(const char of pool){
      const bucket=strokeBucket(code,char);
      if(!memo.has(bucket))memo.set(bucket,await load.get(code+"-strokes-"+bucket,signal));
      if(token!==seq||signal.aborted)return;
      const data=template(code,memo.get(bucket)[char]);
      if(!data||Math.abs(data.paths.length-initial.length)>2)continue;
      const hidden=svgTag("svg",{width:"0",height:"0"});panel.append(hidden);
      try{const nodes=paths(data,hidden);candidates.push({glyph:char,strokes:samples(data,nodes)});}
      finally{hidden.remove();}
    }
    const hits=recognize(initial,candidates).filter(x=>x.loss<.38).slice(0,5);
    message.textContent=hits.length?"Gần nhất trong bài: "+hits.map(hit=>hit.glyph).join(" · ")+".":"Chưa tìm được chữ gần đúng trong bài (lọc lệch tối đa hai nét).";
  }
  async function printSheet(){
    const n=Math.min(25,Math.max(3,rows.valueAsNumber||10)),width=Math.min(48,Math.max(18,size.valueAsNumber||29));
    const word=vocabulary[Number(sheetWord.value)]?.term||glyph||"";
    const values=[...word].filter(c=>c.trim()).slice(0,12);
    if(!values.length){notice("Hãy chọn một từ trước khi in.");return;}
    const grid=node("div",null,{class:"nx-grid-sheet"});
    const columns=Math.max(6,Math.min(14,Math.floor(680/width)));
    grid.style.setProperty("--cell",width+"px");grid.style.gridTemplateColumns=`repeat(${columns}, minmax(0,var(--cell)))`;
    for(let i=0;i<n;i++){
      const char=values[i%values.length];
      for(let j=0;j<columns;j++)grid.append(node("span",j===0||j===1&&form.value==="trace"?char:"",{class:j===1?"faint":null}));
    }
    sheet.hidden=false;sheet.classList.add("nx-print-active");
    sheet.replaceChildren(node("h3",course.name+" · "+word));
    if(form.value==="order"){
      const data=await dataFor(values[0]);
      if(signal.aborted)return;
      if(data){
        const model=svgTag("svg",{viewBox:data.view,width:"100",height:"100","aria-label":"Thứ tự nét chữ "+values[0]});
        sheet.append(model);
        const elements=paths(data,model);
        for(const [i,points] of samples(data,elements).entries()){
          const pos=points[0],number=svgTag("text",{x:pos[0],y:pos[1],fill:"#a02020","font-size":code==="ja"?10:100});
          number.textContent=String(i+1);model.append(number);
        }
      }else sheet.append(node("p","Chưa có thứ tự nét cho ký tự đầu."));
    }
    sheet.append(grid);
    window.print();
  }
  listen(options,"change",()=>prepare(options.value));
  listen(other,"change",()=>{const [char]=[...other.value.trim()];if(char)prepare(char);});
  signal.addEventListener("abort",()=>clearTimeout(timer),{once:true});
  const visual=node("div",null,{class:"nx-writing"});visual.append(sample,canvas);
  panel.replaceChildren(node("h3","Luyện viết"),section(
    bar(field("Mẫu ký tự",options),field("Tra nét",other)),visual,
    bar(button("Xóa nét",()=>{strokes=[];draw();},signal),button("Hoàn tác nét",()=>{strokes.pop();draw();},signal),
      ...(code==="ko"?[]:[button("Xem thứ tự nét",animate,signal),button("Kiểm tra nét",verify,signal),
        button("Nhận diện trong bài",()=>find().catch(e=>{if(!signal.aborted)notice(e.message);}),signal)])),message),
    node("h3","Phiếu in A4"),section(bar(field("Từ / cụm từ",sheetWord),field("Số hàng",rows),field("Cỡ ô",size),field("Bố cục",form),button("In hoặc lưu PDF",()=>printSheet().catch(e=>notice(e.message)),signal)),sheet));
  if(code==="ko")form.querySelector('[value="order"]').remove();
  prepare(new URL(location.href).searchParams.get("glyph")||glyph);
}
