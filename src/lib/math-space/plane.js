import {accepts,clipLine,closest,createGraph,crossing,examplePlane,loadPlane,tools} from "./construction.mjs";
import {distance} from "./geometry.mjs";

const toolGroups=[
  ["Cơ bản",["point","segment","line","ray","polygon"]],
  ["Dựng hình",["midpoint","intersection","perpendicular","parallel","bisector","perpendicularBisector","circle","circle3","tangent"]],
  ["Tam giác",["centroid","orthocenter","incenter","circumcenter","barycentric"]],
  ["Đo và biến đổi",["distance","angle","area","reflect","central","translate","rotate"]]
];
const help={move:"Kéo điểm tự do để cập nhật hình. Kéo nền để di chuyển khung nhìn.",parallel:"Chọn đường, sau đó chọn điểm đi qua.",perpendicular:"Chọn đường, sau đó chọn điểm đi qua.",intersection:"Chọn hai đường hoặc đường tròn.",reflect:"Chọn trục, sau đó chọn điểm.",angle:"Chọn ba điểm. Điểm thứ hai là đỉnh góc.",translate:"Chọn gốc và ngọn vectơ, sau đó chọn điểm cần tịnh tiến.",rotate:"Chọn điểm cần quay rồi chọn tâm.",central:"Chọn điểm rồi chọn tâm đối xứng.",polygon:"Chọn lần lượt các đỉnh. Nhấn Enter hoặc nút Đóng đa giác để hoàn tất.",barycentric:"Nhập trọng số rồi bấm Dựng điểm với A, B, C, hoặc chọn lần lượt ba điểm trên hình."};
const toolButton=(key,iconOnly=false)=>`<button type="button" data-tool="${key}" title="${tools[key][0]}" aria-label="${tools[key][0]}" aria-pressed="false"><span aria-hidden="true">${tools[key][2]}</span>${iconOnly?"":`<span>${tools[key][0]}</span>`}</button>`;
const savedKey="2tf529:math-space:plane";
const display=n=>Number(n.toFixed(3)).toLocaleString("vi-VN");
const keyStore=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};

export function mountPlane(root,signal,notify,{exercise}={}){
  const draftKey=savedKey+(exercise?":exercise-draft":":draft");
  let graph=exercise?createGraph():examplePlane(), loadError="";
  const exerciseId=exercise?.dataset.exerciseId;
  try{
    const saved=localStorage.getItem(draftKey);
    if(saved){
      const payload=JSON.parse(saved);
      if(payload.exerciseId===exerciseId)graph=loadPlane(payload);
    }
  }catch{loadError="Không mở được nháp. Bản lưu thủ công vẫn có thể mở từ menu Tệp.";}
  const favKey=savedKey+":favorites";
  const savedFavorites=keyStore(favKey,["point","segment","line","circle","midpoint","intersection"]);
  const favorites=new Set(Array.isArray(savedFavorites)?savedFavorites.filter(k=>Object.hasOwn(tools,k)):[]);
  let mode="move", selected=null, picks=[], pointer=null, drag=null;
  let size=[0,0], zoom=0, offset=[0,0], frame=0, timer=0, grid=true, axes=true;
  let dirty=false;
  const undo=[],redo=[];
  root.innerHTML=`
    <div class="mw-tools" role="toolbar" aria-label="Thanh công cụ hình học">
      <button data-tool="move" aria-label="Chọn hoặc kéo" title="Chọn hoặc kéo (V)" aria-pressed="true">↖</button>
      <span class="mw-favorites" data-favorites></span>
      <span class="mw-divider"></span>
      <button data-undo title="Hoàn tác (Ctrl+Z)" aria-label="Hoàn tác">↶</button><button data-redo title="Làm lại (Ctrl+Y)" aria-label="Làm lại">↷</button>
      <button data-fit title="Vừa khung" aria-label="Vừa khung">⌖</button>
      <button data-grid aria-pressed="true" title="Bật hoặc tắt lưới">Lưới</button><button data-axes aria-pressed="true" title="Bật hoặc tắt trục">Trục</button>
      <details class="mw-file"><summary>Tệp</summary><div>
        <button data-clear>Vẽ mới</button><button data-save>Lưu bản vẽ</button><button data-load>Mở bản đã lưu</button>
        <label class="mw-import">Mở tệp JSON <input type="file" data-file accept=".json,application/json"></label>
        <button data-export>Tải JSON</button><button data-png>Tải PNG</button><button data-svg>Tải SVG</button><button data-tikz>Tải TikZ</button>
      </div></details>
    </div>
    <div class="mw-workbench">
      <aside class="mw-rail" data-rail aria-label="Công cụ">
        <div class="mw-rail-head"><strong>Công cụ</strong><button data-collapse aria-expanded="true" title="Thu gọn công cụ">◀</button></div>
        <div data-rail-body>
          <input type="search" data-search-tools placeholder="Tìm công cụ…" aria-label="Tìm công cụ">
          ${toolGroups.map(([name,keys])=>`<section data-group><h2>${name}</h2>${keys.map(k=>`<div class="mw-tool-row">${toolButton(k)}<button type="button" data-star="${k}" title="Yêu thích" aria-label="Yêu thích ${tools[k][0]}">☆</button></div>`).join("")}</section>`).join("")}
          <p class="mw-shortcuts">V Chọn · P Điểm<br>Esc Hủy · Del Xóa<br>Ctrl+Z / Ctrl+Y</p>
        </div>
      </aside>
      <div class="mw-stage">
        <canvas tabindex="0" aria-label="Mặt phẳng dựng hình động"></canvas>
        <div class="mw-zoom" aria-label="Thu phóng"><button data-plus aria-label="Phóng to">+</button><button data-minus aria-label="Thu nhỏ">−</button><button data-fit title="Vừa khung" aria-label="Vừa khung">⌖</button></div>
      </div>
      <aside class="mw-properties" aria-label="Thuộc tính">
        <h2>${exercise?"Đề bài":"Đối tượng"}</h2>
        <div data-exercise-dock ${exercise?"":"hidden"}></div>
        <label>Đối tượng <select data-point aria-label="Đối tượng đang chọn"></select></label>
        <section data-props hidden>
          <form data-style>
            <label>Tên <input name="name" maxlength="32" required></label>
            <label>Màu <input name="color" type="color" value="#23665b"></label>
            <label><input name="hidden" type="checkbox"> Ẩn</label>
            <label><input name="dashed" type="checkbox"> Nét đứt</label>
            <button type="submit">Áp dụng</button><button type="button" data-delete>Xóa</button>
          </form>
          <p data-relation></p>
          <form data-coordinate>
            <label>x <input type="number" name="p0" step="any" required></label>
            <label>y <input type="number" name="p1" step="any" required></label>
            <button>Đặt tọa độ</button>
          </form>
        </section>
        <form data-bary>
          <h2>Barycentric</h2>
          <div>${["a","b","c"].map(n=>`<label>${n}<input type="number" step="any" name="${n}" required value="1"></label>`).join("")}</div>
          <button>Dựng điểm từ A, B, C</button>
        </form>
      </aside>
    </div>
    <div class="mw-status"><output data-measure role="status"></output><button data-finish hidden>Đóng đa giác</button><output data-cursor>0 ; 0</output></div>`;
  if(exercise)root.querySelector("[data-exercise-dock]").append(exercise);
  const q=key=>root.querySelector(`[data-${key}]`);
  const on=(element,event,fn,opts={})=>element.addEventListener(event,fn,{signal,...opts});
  const canvas=root.querySelector("canvas"),ctx=canvas.getContext("2d");
  const props=q("style").elements, coords=q("coordinate").elements;
  function updateFavorites(){
    q("favorites").innerHTML=[...favorites].map(k=>toolButton(k,true)).join("");
    for(const button of root.querySelectorAll("[data-star]")){
      const active=favorites.has(button.dataset.star);
      button.textContent=active?"★":"☆";button.setAttribute("aria-pressed",active);
    }
  }
  function guide(message){
    const status=picks.length?`Đã chọn ${picks.map(id=>graph.nodes.get(id).name).join(", ")}. `:"";
    q("measure").textContent=message||status+(help[mode]??(mode==="point"?"Chạm hoặc nhấp để đặt điểm.":"Chọn điểm trên hình."));
  }
  function syncProperties(rebuild=true){
    const menu=q("point"), node=graph.nodes.get(selected);
    if(rebuild)menu.replaceChildren(new Option("Chọn đối tượng",""),...[...graph.nodes.values()].map(n=>new Option(n.name,n.id)));
    menu.value=selected??"";
    q("props").hidden=!node;
    q("undo").disabled=!undo.length;q("redo").disabled=!redo.length;
    if(!node)return;
    const value=graph.values.get(selected);
    if(rebuild){
      props.name.value=node.name;props.color.value=node.color??"#23665b";
      props.hidden.checked=!!node.hidden;props.dashed.checked=!!node.dashed;
    }
    const source=node.deps.map(id=>graph.nodes.get(id).name).join(", ");
    q("relation").textContent=tools[node.kind][0]+(source?` · ${source}`:"")+(value?.type==="value"?` = ${value.text}`:value?"":" · Không xác định trong cấu hình này");
    q("coordinate").hidden=value?.type!=="point";
    if(value?.type==="point"){
      coords.p0.value=+value.p[0].toFixed(5);coords.p1.value=+value.p[1].toFixed(5);
      coords.p0.readOnly=coords.p1.readOnly=node.kind!=="point";
      q("coordinate").querySelector("button").disabled=node.kind!=="point";
    }
  }
  const pack=()=>JSON.stringify({version:2,mode:"plane",exerciseId,objects:graph.snapshot()});
  function autosave(){
    dirty=true;
    clearTimeout(timer);
    timer=setTimeout(flush,250);
  }
  function flush(){
    clearTimeout(timer);
    if(!dirty)return;
    try{localStorage.setItem(draftKey,pack());dirty=false;}
    catch{notify("Không lưu được nháp. Có thể tải bản vẽ JSON từ menu Tệp.");}
  }
  function remember(snapshot=graph.snapshot()){
    undo.push(snapshot);if(undo.length>50)undo.shift();redo.length=0;
  }
  function restore(from,to){
    if(!from.length)return;
    to.push(graph.snapshot());graph=createGraph(from.pop());selected=null;picks=[];
    changed();
  }
  function changed(message){syncProperties();guide(message);schedule();autosave();}
  const scale=()=>Math.min(...size)/12*2**zoom;
  const project=([x,y])=>[size[0]/2+offset[0]+x*scale(),size[1]/2+offset[1]-y*scale()];
  const world=([x,y])=>[(x-size[0]/2-offset[0])/scale(),(size[1]/2+offset[1]-y)/scale()];
  const bounds=()=>{const [xmin,ymax]=world([0,0]),[xmax,ymin]=world(size);return [xmin,ymin,xmax,ymax];};
  function fit(){
    const points=[...graph.values.entries()].filter(([id,v])=>v&&!graph.nodes.get(id).hidden&&["point","circle"].includes(v.type))
      .flatMap(([,v])=>v.type==="point"?[v.p]:[[v.c[0]-v.r,v.c[1]-v.r],[v.c[0]+v.r,v.c[1]+v.r]]);
    if(!points.length){zoom=0;offset=[0,0];schedule();return;}
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const l=Math.min(...xs),r=Math.max(...xs),b=Math.min(...ys),t=Math.max(...ys);
    const desired=Math.min(size[0]/Math.max(5,r-l),size[1]/Math.max(5,t-b))*.78;
    zoom=Math.max(-8,Math.min(8,Math.log2(desired/(Math.min(...size)/12))));
    offset=[-(l+r)/2*scale(),(t+b)/2*scale()];schedule();
  }
  function zoomAt(p,step){
    if(!size.every(Boolean))return;
    const xy=world(p);zoom=Math.max(-8,Math.min(8,zoom+step));
    const next=project(xy);offset=offset.map((n,i)=>n+p[i]-next[i]);schedule();
  }
  function visible(){
    return [...graph.nodes.values()].filter(n=>!n.hidden&&graph.values.get(n.id)).map(n=>[n,graph.values.get(n.id)]);
  }
  function stroke(points,close=false){
    ctx.beginPath();points.forEach((p,i)=>{const xy=project(p);i?ctx.lineTo(...xy):ctx.moveTo(...xy);});
    if(close)ctx.closePath();
  }
  function render(){
    frame=0;
    if(!size.every(Boolean))return;
    const colors=getComputedStyle(root), accent=colors.getPropertyValue("--mw-accent").trim(), ink=colors.getPropertyValue("--mw-ink").trim();
    const [xmin,ymin,xmax,ymax]=bounds();
    ctx.fillStyle=colors.getPropertyValue("--mw-paper").trim();ctx.fillRect(0,0,...size);
    ctx.lineWidth=1;ctx.strokeStyle=colors.getPropertyValue("--mw-grid").trim();
    if(grid){
      const step=2**Math.ceil(Math.log2(24/scale()));
      ctx.beginPath();
      for(let x=Math.ceil(xmin/step)*step;x<=xmax;x+=step){const [px]=project([x,0]);ctx.moveTo(px,0);ctx.lineTo(px,size[1]);}
      for(let y=Math.ceil(ymin/step)*step;y<=ymax;y+=step){const [,py]=project([0,y]);ctx.moveTo(0,py);ctx.lineTo(size[0],py);}
      ctx.stroke();
    }
    if(axes){
      const [x,y]=project([0,0]);
      ctx.strokeStyle=colors.getPropertyValue("--mw-axis").trim();
      ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,size[1]);ctx.moveTo(0,y);ctx.lineTo(size[0],y);ctx.stroke();
      ctx.fillStyle=ink;ctx.font="12px system-ui";ctx.fillText("x",size[0]-16,y-6);ctx.fillText("y",x+5,15);
    }
    const elements=visible();
    for(const [node,value] of elements){
      if(value.type==="point"||value.type==="value")continue;
      ctx.strokeStyle=node.color||accent;ctx.fillStyle=ctx.strokeStyle;
      ctx.lineWidth=selected===node.id?2.8:1.8;
      ctx.setLineDash(node.dashed?[6,5]:[]);
      if(value.type==="line"){
        const clipped=clipLine(value,bounds());
        if(clipped){stroke(clipped);ctx.stroke();}
      }else if(value.type==="circle"){
        ctx.beginPath();ctx.arc(...project(value.c),value.r*scale(),0,Math.PI*2);ctx.stroke();
      }else if(value.type==="polygon"){
        stroke(value.points,true);ctx.globalAlpha=.08;ctx.fill();ctx.globalAlpha=1;ctx.stroke();
      }
    }
    ctx.setLineDash([]);ctx.font="600 14px system-ui";
    for(const [node,value] of elements)if(value.type==="point"){
      const [x,y]=project(value.p);ctx.fillStyle=node.color||accent;
      ctx.beginPath();ctx.arc(x,y,selected===node.id||picks.includes(node.id)?6:4.2,0,Math.PI*2);ctx.fill();
      if(node.kind!=="point"){ctx.fillStyle=colors.getPropertyValue("--mw-paper").trim();ctx.beginPath();ctx.arc(x,y,1.7,0,Math.PI*2);ctx.fill();}
      ctx.lineWidth=3;ctx.strokeStyle=colors.getPropertyValue("--mw-paper").trim();ctx.strokeText(node.name,x+8,y-7);
      ctx.fillStyle=node.color||ink;ctx.fillText(node.name,x+8,y-7);
    }
    if(pointer&&mode!=="move"){
      const candidate=target(pointer,inputType());
      if(candidate?.p){
        ctx.strokeStyle=accent;ctx.lineWidth=1.2;ctx.setLineDash([4,4]);
        const ps=picks.map(id=>graph.values.get(id)).filter(value=>value?.type==="point").map(value=>value.p);
        if(ps.length&&(mode==="polygon"||mode==="segment"||mode==="ray"||mode==="line"||mode==="circle")){
          if(mode==="circle"){ctx.beginPath();ctx.arc(...project(ps[0]),distance(ps[0],candidate.p)*scale(),0,Math.PI*2);}
          else stroke([...ps,candidate.p]);
          ctx.stroke();
        }
        ctx.setLineDash([]);ctx.beginPath();ctx.arc(...project(candidate.p),8,0,Math.PI*2);ctx.stroke();
      }
    }
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(render);}
  const observer=new ResizeObserver(([entry])=>{
    const {width,height}=entry.contentRect,ratio=Math.min(devicePixelRatio||1,2);
    size=[width,height];canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);schedule();
  });
  observer.observe(canvas);
  function target(pixel,wanted){
    const p=world(pixel), tolerance=(matchMedia("(pointer:coarse)").matches?21:12)/scale();
    const hits=visible().filter(([node])=>!wanted||accepts(node,wanted)).map(([node,shape])=>({node,shape,...closest(shape,p)}))
      .filter(hit=>hit.p&&distance(hit.p,p)<=tolerance);
    const point=hits.filter(hit=>hit.shape.type==="point").sort((a,b)=>distance(a.p,p)-distance(b.p,p))[0];
    if(point)return point;
    if(wanted!=="p")return hits.sort((a,b)=>distance(a.p,p)-distance(b.p,p))[0];
    const curves=visible().filter(([,shape])=>["line","circle"].includes(shape.type)).map(([node,shape])=>({node,shape,...closest(shape,p)}))
      .filter(hit=>distance(hit.p,p)<=tolerance).sort((a,b)=>distance(a.p,p)-distance(b.p,p)).slice(0,4);
    for(let i=0;i<curves.length;i++)for(let j=i+1;j<curves.length;j++){
      const a=curves[i],b=curves[j],hit=crossing(a.shape,b.shape,p);
      if(hit&&distance(hit.p,p)<=tolerance)return {...hit,deps:[a.node.id,b.node.id],kind:"intersection",params:[hit.branch]};
    }
    if(curves.length){
      const {node,shape,p,t}=curves[0];
      return {p,kind:shape.type==="line"?"onLine":"onCircle",deps:[node.id],params:[t]};
    }
    return {p,kind:"point",deps:[],params:p};
  }
  function inputType(){
    const spec=tools[mode]?.[1];
    return spec==="p+"||mode==="point"?"p":spec?.[picks.length];
  }
  function useTool(key){
    mode=key;picks=[];guide();q("finish").hidden=key!=="polygon";
    root.querySelectorAll("[data-tool]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tool===key)));
    schedule();
  }
  function make(kind,deps,params){
    const before=graph.snapshot();
    try{
      selected=graph.add(kind,deps,params);
      remember(before);
      changed(graph.values.get(selected)?undefined:"Đối tượng chưa xác định trong cấu hình hiện tại.");
    }catch(error){guide(error.message);}
  }
  const weights=()=>["a","b","c"].map(key=>q("bary").elements[key].valueAsNumber);
  function pick(pixel){
    const wanted=inputType(),hit=target(pixel,wanted);
    if(!hit){guide(wanted==="g"?"Chọn đa giác trong danh sách đối tượng bên phải.":"Chọn đối tượng phù hợp trên hình.");return;}
    let id=hit.node?.id;
    if(!id){
      const before=graph.snapshot();
      id=graph.add(hit.kind,hit.deps,hit.params);
      remember(before);
      changed();
    }
    selected=id;
    if(mode==="point"){syncProperties();schedule();return;}
    if(picks.includes(id))return;
    picks.push(id);
    syncProperties();guide();schedule();
    if(mode==="polygon"||picks.length<tools[mode][1].length)return;
    const deps=picks;picks=[];
    if(mode==="barycentric"&&(!q("bary").reportValidity()||Math.abs(weights().reduce((a,b)=>a+b,0))<1e-9)){
      guide("Tổng trọng số phải khác 0.");return;
    }
    const params=mode==="intersection"?[crossing(...deps.map(id=>graph.values.get(id)),world(pixel))?.branch??0]:mode==="tangent"?[0]:mode==="barycentric"?weights():undefined;
    make(mode,deps,params);
    if(mode==="tangent"){
      const source=graph.values.get(deps[0]),p=graph.values.get(deps[1]).p;
      if(distance(source.c,p)>source.r+1e-9){
        // Both branches share the construction and must be undone together.
        graph.add(mode,deps,[1]);changed();
      }
    }
  }
  function finishPolygon(){
    if(mode!=="polygon"||picks.length<3){guide("Chọn ít nhất ba điểm để đóng đa giác.");return;}
    const deps=picks;picks=[];make("polygon",deps);
  }
  const local=e=>{const rect=canvas.getBoundingClientRect();return [e.clientX-rect.left,e.clientY-rect.top];};
  on(canvas,"pointerdown",e=>{
    if(!e.isPrimary||![0,1,2].includes(e.button))return;
    const pixel=local(e);
    if(mode!=="move"&&e.button===0){try{pick(pixel);}catch(error){guide(error.message);}return;}
    const hit=e.button===0?target(pixel):null;
    if(hit?.node){selected=hit.node.id;syncProperties();}
    const free=hit?.node.kind==="point";
    if(hit&&!free){schedule();return;}
    drag={id:e.pointerId,pixel,free,before:null,origin:free?hit.p:null,initial:pixel};
    canvas.setPointerCapture(e.pointerId);
    schedule();
  });
  on(canvas,"pointermove",e=>{
    if(!e.isPrimary)return;
    pointer=local(e);const p=world(pointer);
    q("cursor").textContent=`${display(p[0])} ; ${display(p[1])}`;
    if(drag?.id===e.pointerId){
      if(drag.free){
        if(!drag.before)drag.before=graph.snapshot();
        graph.move(selected,[drag.origin[0]+(pointer[0]-drag.initial[0])/scale(),drag.origin[1]-(pointer[1]-drag.initial[1])/scale()]);
        syncProperties(false);
      }else offset=offset.map((n,i)=>n+pointer[i]-drag.pixel[i]);
      drag.pixel=pointer;
    }
    schedule();
  });
  for(const action of ["pointerup","pointercancel","lostpointercapture"])on(canvas,action,()=>{
    if(drag?.before){remember(drag.before);changed();}
    drag=null;
  });
  on(canvas,"pointerleave",()=>{pointer=null;schedule();});
  on(canvas,"contextmenu",e=>e.preventDefault());
  on(canvas,"wheel",e=>{e.preventDefault();zoomAt(local(e),Math.max(-.55,Math.min(.55,-e.deltaY*.003)));},{passive:false});
  on(q("point"),"change",()=>{
    selected=q("point").value||null;
    if(mode==="area"&&selected&&accepts(graph.nodes.get(selected),"g"))make("area",[selected]);
    else{syncProperties();schedule();}
  });
  on(q("coordinate"),"submit",e=>{
    e.preventDefault();
    const before=graph.snapshot();
    if(graph.move(selected,[coords.p0.valueAsNumber,coords.p1.valueAsNumber])){remember(before);changed();}
  });
  on(q("style"),"submit",e=>{
    e.preventDefault();
    const n=graph.nodes.get(selected),name=props.name.value.trim();
    if(!n||!name)return;
    remember();Object.assign(n,{name,color:props.color.value,hidden:props.hidden.checked,dashed:props.dashed.checked});changed();
  });
  on(q("bary"),"submit",e=>{
    e.preventDefault();
    const ids=[...graph.nodes.values()].filter(n=>n.kind==="point").slice(0,3).map(n=>n.id),w=weights();
    if(ids.length!==3||Math.abs(w.reduce((a,b)=>a+b,0))<1e-9){guide("Cần ba điểm tự do và tổng trọng số khác 0.");return;}
    make("barycentric",ids,w);
  });
  function remove(){
    if(!selected)return;
    remember();graph.remove(selected);selected=null;picks=[];changed("Đã xóa đối tượng và các hình phụ thuộc. Có thể hoàn tác.");
  }
  function replace(next){remember();graph=next;selected=null;picks=[];changed();}
  function save(){localStorage.setItem(savedKey,pack());guide("Đã lưu bản vẽ.");}
  function download(content,name,type){
    const url=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type}));
    const link=document.createElement("a");link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  function exportView(){
    const points=[],edges=[],circles=[],pointNames=[],pointColors=[],edgeStyles=[],circleStyles=[];
    const push=(p,name="",color=null)=>{points.push(p);pointNames.push(name);pointColors.push(color);return points.length-1;};
    const edge=(a,b,n)=>{edges.push([push(a),push(b)]);edgeStyles.push(n);};
    for(const [n,v] of visible()){
      if(v.type==="point")push(v.p,n.name,n.color);
      if(v.type==="line"){const segment=clipLine(v,bounds());if(segment)edge(...segment,n);}
      if(v.type==="polygon")v.points.forEach((p,i)=>edge(p,v.points[(i+1)%v.points.length],n));
      if(v.type==="circle"){circles.push([push(v.c),push([v.c[0]+v.r,v.c[1]])]);circleStyles.push(n);}
    }
    return {points,edges,circles,pointNames,pointColors,edgeStyles,circleStyles,metadata:pack()};
  }
  on(q("file"),"change",async e=>{
    const file=e.target.files[0];if(!file)return;
    try{
      if(file.size>256*1024)throw Error("Tệp vượt quá 256 KiB.");
      const next=loadPlane(JSON.parse(await file.text()));
      if(!signal.aborted)replace(next);
    }catch(error){guide(error.message);}finally{e.target.value="";}
  });
  on(q("search-tools"),"input",e=>{
    const fold=t=>t.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/đ/g,"d");
    const query=fold(e.target.value.trim());
    for(const group of root.querySelectorAll("[data-group]")){
      let count=0;
      for(const row of group.querySelectorAll(".mw-tool-row")){row.hidden=!fold(row.textContent).includes(query);if(!row.hidden)count++;}
      group.hidden=!count;
    }
  });
  on(root,"click",async e=>{
    const b=e.target.closest("button");
    if(!b)return;
    try{
      if(b.dataset.tool)useTool(b.dataset.tool);
      if(b.dataset.star){
        const k=b.dataset.star;
        if(favorites.has(k))favorites.delete(k);else if(favorites.size<10)favorites.add(k);else{guide("Thanh công cụ chứa tối đa 10 mục yêu thích.");return;}
        localStorage.setItem(favKey,JSON.stringify([...favorites]));updateFavorites();q("favorites").querySelector(`[data-tool="${mode}"]`)?.setAttribute("aria-pressed","true");
      }
      if(b.hasAttribute("data-collapse")){const body=q("rail-body");body.hidden=!body.hidden;q("rail").classList.toggle("is-collapsed",body.hidden);b.setAttribute("aria-expanded",String(!body.hidden));b.textContent=body.hidden?"▶":"◀";}
      if(b.hasAttribute("data-grid")){grid=!grid;b.setAttribute("aria-pressed",String(grid));schedule();}
      if(b.hasAttribute("data-axes")){axes=!axes;b.setAttribute("aria-pressed",String(axes));schedule();}
      if(b.hasAttribute("data-fit"))fit();
      if(b.hasAttribute("data-plus"))zoomAt(size.map(x=>x/2),.4);
      if(b.hasAttribute("data-minus"))zoomAt(size.map(x=>x/2),-.4);
      if(b.hasAttribute("data-undo"))restore(undo,redo);
      if(b.hasAttribute("data-redo"))restore(redo,undo);
      if(b.hasAttribute("data-delete"))remove();
      if(b.hasAttribute("data-finish"))finishPolygon();
      if(b.hasAttribute("data-clear"))replace(createGraph());
      if(b.hasAttribute("data-save"))save();
      if(b.hasAttribute("data-load")){
        const saved=localStorage.getItem(savedKey);
        if(!saved)throw Error("Chưa có bản vẽ lưu thủ công.");
        replace(loadPlane(JSON.parse(saved)));
      }
      if(b.hasAttribute("data-export"))download(pack(),"math-space-plane.json","application/json");
      if(b.hasAttribute("data-png")){render();canvas.toBlob(blob=>{if(blob&&!signal.aborted)download(blob,"math-space-plane.png");});}
      if(b.hasAttribute("data-svg")||b.hasAttribute("data-tikz")){
        const view=exportView(),{svgDrawing,tikzDrawing}=await import("./export.js");
        const svg=b.hasAttribute("data-svg"),source=svg?svgDrawing(view,project,...size):await tikzDrawing(view);
        if(!signal.aborted)download(source,svg?"math-space-plane.svg":"math-space.tex",svg?"image/svg+xml":"text/plain");
      }
    }catch(error){guide(error.message);}
  });
  on(window,"keydown",e=>{
    if(e.target.closest("input,textarea,select,[contenteditable]"))return;
    const key=e.key.toLowerCase();
    if((e.ctrlKey||e.metaKey)&&["z","y"].includes(key)){e.preventDefault();if(key==="y"||e.shiftKey)restore(redo,undo);else restore(undo,redo);}
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(key==="escape")useTool("move");
    if(key==="delete"){e.preventDefault();remove();}
    if(key==="v")useTool("move");
    if(key==="p")useTool("point");
    if(key==="enter"&&mode==="polygon"&&e.target===canvas){e.preventDefault();finishPolygon();}
  });
  signal.addEventListener("abort",()=>{if(drag?.before)autosave();flush();observer.disconnect();cancelAnimationFrame(frame);},{once:true});
  const theme=new MutationObserver(schedule);
  theme.observe(root.closest("#math-space"),{attributes:true,attributeFilter:["data-paper"]});
  signal.addEventListener("abort",()=>theme.disconnect(),{once:true});
  updateFavorites();syncProperties();guide(loadError);
}
