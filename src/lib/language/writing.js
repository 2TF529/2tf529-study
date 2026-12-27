import {orderedScore,recognize} from "./strokes.mjs";
import {action,bar,field,node,section,select} from "./ui.js";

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
  const message=node("p",null,{role:"status",class:"nx-write-result"});
  const sample=svgTag("svg",{"aria-label":"Chữ mẫu"});
  const canvas=node("canvas",null,{width:560,height:560,"aria-label":"Bảng luyện viết"});
  const pen=canvas.getContext("2d");
  const rows=node("input",null,{type:"number",min:3,max:25,value:10,"aria-label":"Số hàng"});
  const size=node("input",null,{type:"number",min:18,max:48,value:29,"aria-label":"Cỡ ô"});
  const form=select([["trace","Mẫu · nét mờ · ô trống"],["empty","Mẫu · ô trống"],["order","Mẫu · số thứ tự nét · ô trống"]],"trace","Kiểu phiếu");
  const sheetWord=select(vocabulary.map((w,i)=>[String(i),w.term]),"0","Từ hoặc cụm từ in");
  const sheet=node("div",null,{class:"nx-box",hidden:true});
  let strokes=[],active=null,current=null,drawn=[],markers=[],glyph=options.value,seq=0,timer=0,guide=true;
  const noSample=()=>code==="ko"?"Viết theo mẫu trên lưới 원고지. Hệ thống chưa chấm nét Hangul.":"Chưa có dữ liệu nét gốc cho chữ này. Bạn vẫn có thể luyện theo chữ mẫu.";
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
  listen(canvas,"pointerup",e=>{if(active===e.pointerId){active=null;afterStroke();}});
  for(const event of ["pointercancel","lostpointercapture"])listen(canvas,event,e=>{
    if(active===e.pointerId){active=null;strokes.pop();draw();afterStroke();}
  });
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
    sample.setAttribute("viewBox","0 0 109 109");current=null;drawn=[];markers=[];
    strokes=[];draw();
    if(!char)return;
    try{
      const data=await dataFor(char);
      if(signal.aborted||version!==seq)return;
      if(!data){
        const letter=svgTag("text",{x:"54",y:"72","text-anchor":"middle","font-size":"65",fill:"currentColor"});letter.textContent=char;sample.append(letter);
        message.textContent=noSample();
        return;
      }
      sample.setAttribute("viewBox",data.view);
      drawn=paths(data,sample);
      current={data,samples:samples(data,drawn)};
      const large=code==="zh";
      const scale=large?8:1;
      markers=current.samples.map((points,i)=>{
        const [x,y]=points[0],label=svgTag("text",{x:x+3*scale,y:y-3*scale,fill:"currentColor","font-size":8*scale,
          "font-weight":"700",class:"nx-stroke-number"});
        label.textContent=String(i+1);sample.append(label);return label;
      });
      afterStroke();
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
  function afterStroke(){
    message.dataset.tone="";
    if(!current){
      message.textContent=strokes.length?`${strokes.length} nét đã ghi. ${noSample()}`:noSample();
      return;
    }
    const total=current.samples.length,count=strokes.length;
    for(const [i,marker] of markers.entries())marker.style.opacity=guide?(i===count?"1":".46"):"0";
    if(!count){
      message.textContent=`Mẫu có ${total} nét. Bắt đầu ở nét số 1.${current.data.components?" Thành phần: "+current.data.components+".":""}`;
      return;
    }
    if(count>total){message.dataset.tone="warn";message.textContent=`Mẫu có ${total} nét, bạn đã viết ${count}. Có thể hoàn tác nét cuối.`;return;}
    if(strokes.at(-1).length<2){message.dataset.tone="warn";message.textContent=`Nét ${count}/${total} quá ngắn để so sánh.`;return;}
    const scores=orderedScore(strokes,current.samples.slice(0,count)),matches=scores?.[count-1]<=.22;
    if(!matches)message.dataset.tone="warn";
    message.textContent=`Nét ${count}/${total} · ${matches?"Hình và hướng tương đối khớp.":"Xem lại hình hoặc hướng của nét."}${count<total?" Tiếp theo: nét "+(count+1)+".":" Có thể kiểm tra cả chữ."}`;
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
  const choose=char=>{
    options.value=char;
    other.value=options.value===char?"":char;
    prepare(char);
  };
  listen(options,"change",()=>choose(options.value));
  listen(other,"change",()=>{const [char]=[...other.value.trim()];if(char)choose(char);});
  signal.addEventListener("abort",()=>clearTimeout(timer),{once:true});
  const visual=node("div",null,{class:"nx-writing"});
  for(const [label,el] of [["Chữ mẫu",sample],["Ô viết của bạn",canvas]]){
    const item=node("figure",null,{class:"nx-write-panel"});item.append(node("figcaption",label),el);visual.append(item);
  }
  const wongojiParts=[];
  if(code==="ko"){
    const wInput=node("textarea",null,{rows:4,placeholder:"Nhập đoạn văn tiếng Hàn để tự động xếp vào giấy 원고지 20 ô/dòng…",style:"width:100%"});
    const wWrap=node("div");
    const wGrid=node("div",null,{class:"nx-wongoji-grid","aria-label":"Giấy kẻ ô 원고지"});
    const wCount=node("p","0 ô · 0 dòng",{class:"nx-muted"});
    const renderW=()=>{
      const chars=[...wInput.value.replace(/\r/g,"")];
      const cells=[];
      for(const ch of chars){
        if(ch==="\n"){while(cells.length%20!==0)cells.push("");continue;}
        // Punctuation stays at end of previous line when it would start a new line
        if(/[.,!?;:]/.test(ch)&&cells.length>0&&cells.length%20===0){cells[cells.length-1]+=ch;continue;}
        cells.push(ch);
      }
      const usedLines=Math.max(1,Math.ceil(cells.length/20));
      const total=Math.max(60,usedLines*20);
      while(cells.length<total)cells.push("");
      wGrid.replaceChildren(...cells.map(ch=>node("span",ch,{lang:"ko"})));
      wCount.textContent=`${chars.filter(c=>c!=="\n").length} ký tự · ${cells.filter(c=>c!=="").length} ô đã dùng · ${usedLines} dòng`;
    };
    wInput.addEventListener("input",renderW,{signal});renderW();
    wWrap.append(wInput,wCount,wGrid,bar(
      button("Xóa nội dung",()=>{wInput.value="";renderW();},signal),
      button("In giấy 원고지 (A4)",()=>{
        sheet.classList.remove("nx-print-active");
        wGrid.classList.add("nx-print-active");
        window.print();
        setTimeout(()=>wGrid.classList.remove("nx-print-active"),500);
      },signal)
    ));
    wongojiParts.push(node("h3","Giấy viết 원고지 tương tác (TOPIK II · 20 ô/dòng)"),section(wWrap));
  }
  panel.replaceChildren(node("h3","Luyện viết"),section(
    bar(field("Mẫu ký tự",options),field("Tra nét",other)),
    bar(action("close","Xóa nét",()=>{strokes=[];draw();afterStroke();},signal),action("undo","Hoàn tác nét",()=>{strokes.pop();draw();afterStroke();},signal),
      ...(code==="ko"?[]:[action("play","Xem thứ tự nét",animate,signal),action("grid","Số nét",event=>{guide=!guide;event.currentTarget.setAttribute("aria-pressed",String(guide));afterStroke();},signal,{"aria-pressed":true}),
        action("check","Kiểm tra cả chữ",verify,signal,{class:"nx-primary"}),
        action("search","Nhận diện trong bài",()=>find().catch(e=>{if(!signal.aborted)notice(e.message);}),signal)])),message,visual),
    ...wongojiParts,
    node("h3","Phiếu in A4"),section(bar(field("Từ / cụm từ",sheetWord),field("Số hàng",rows),field("Cỡ ô",size),field("Bố cục",form),action("pen","In hoặc lưu PDF",()=>printSheet().catch(e=>notice(e.message)),signal)),sheet));
  if(code==="ko")form.querySelector('[value="order"]').remove();
  const [requested]=[...String(new URL(location.href).searchParams.get("glyph")||glyph)];
  if(requested)choose(requested);
}
