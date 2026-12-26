import {angle, distance, MAX_EDGES, MAX_POINTS, planeIntersection, planeSection, planeThrough, preset, readDrawing, section, solidVolume} from "./geometry.mjs";

const names = i => i < 26 ? String.fromCharCode(65+i) : "P"+(i+1);
const number = x => Number(x.toFixed(2)).toLocaleString("vi-VN");
const drafts = new Map();
const buttons = (list) => list.map(([key,label]) => `<button type="button" data-tool="${key}" aria-pressed="${key==="move"}">${label}</button>`).join("");

export async function mountEditor(root, signal, notify) {
  const mode="solid";
  const view=(await import("./solid.js")).makeSolidView();
  if (signal.aborted) return;
  const storageKey = "2tf529:math-space:" + mode;
  const draftKey=storageKey+":draft";
  let drawing=drafts.get(mode)||preset("cube");
  if(!drafts.has(mode))try{
    const data=localStorage.getItem(draftKey);
    if(data)drawing=readDrawing(JSON.parse(data),mode);
  }catch{ /* Keep the manual save available through Open. */ }
  let active = 0, tool = "move", pending = [], drag = null;
  let width = 0, height = 0, frame=0, timer=0, dirty=false;
  root.innerHTML = `
    <div class="ms-toolbar" aria-label="Công cụ dựng hình">
      ${buttons([["move","Kéo đỉnh"],["orbit","Xoay khối"],["point","Điểm"],["segment","Đoạn thẳng"],
        ["midpoint","Trung điểm"],["on-edge","Điểm giữa cạnh"],["on-face","Điểm trong tam giác"],["plane","Mặt qua 3 điểm"],
        ["distance","Đo khoảng cách"],["angle","Đo góc"]])}
    </div>
    <div class="ms-editor">
      <div class="ms-drawing">
        <canvas aria-label="Khung dựng hình 3D"></canvas>
        <div class="ms-actions" aria-label="Góc nhìn 3D">
          <button data-viewpoint="top">Trên</button><button data-viewpoint="front">Trước</button><button data-viewpoint="side">Bên</button><button data-viewpoint="reset">Đặt lại</button>
          <button data-viewzoom="1.25" aria-label="Phóng to">+</button><button data-viewzoom=".8" aria-label="Thu nhỏ">−</button>
        </div>
        <p class="ms-hint">Dùng Xoay khối để đổi góc nhìn. Kéo đỉnh theo mặt phẳng phù hợp với góc nhìn.</p>
        <p class="ms-measure" role="status" data-measure></p>
      </div>
      <aside class="ms-sidebar">
        <h2>Tọa độ điểm</h2>
        <label>Điểm <select data-point aria-label="Điểm đang chọn"></select></label>
        <form data-coordinate>
          ${["x","y","z"].map((axis,i)=>`<label>${axis}<input type="number" name="p${i}" step="any" min="-1000" max="1000" required aria-label="Tọa độ ${axis}"></label>`).join("")}
          <button type="submit">Đặt tọa độ</button>
          <button type="button" data-add>Thêm điểm tại tọa độ</button>
        </form>
        <hr><h2>Khối và thiết diện</h2>
          <label>Khối mẫu <select data-solid>
            <optgroup label="Đa diện"><option value="cube">Hình lập phương</option><option value="box">Hình hộp chữ nhật</option><option value="tetrahedron">Tứ diện</option><option value="pyramid">Chóp đáy vuông</option><option value="prism">Lăng trụ tam giác</option><option value="frustum">Chóp cụt</option></optgroup>
            <optgroup label="Mặt cong xấp xỉ"><option value="cylinder">Trụ</option><option value="cone">Nón</option><option value="sphere">Cầu</option></optgroup>
            <optgroup label="Tọa độ"><option value="axes">Hệ trục Oxyz</option></optgroup>
          </select></label>
          <button type="button" data-preset>Dùng khối mẫu</button>
          <label><input type="checkbox" data-cut> Hiện thiết diện</label>
          <label>Mặt cắt <select data-axis><option value="2">z = k</option><option value="0">x = k</option><option value="1">y = k</option><option value="plane">Mặt phẳng dựng gần nhất</option></select></label>
          <label>k <input type="number" data-level value="0" step=".25" min="-1000" max="1000"></label>
          <label><input type="checkbox" data-faces checked> Mặt trong suốt</label>
          <label><input type="checkbox" data-hidden-edges checked> Nét đứt cho cạnh khuất</label>
          <p role="status" data-volume></p>
          <p role="status" data-cut-result></p>
      </aside>
    </div>
    <div class="ms-actions" aria-label="Bản vẽ">
      <button type="button" data-save>Lưu trên máy</button>
      <button type="button" data-load>Mở bản đã lưu</button>
      <button type="button" data-export>Tải bản vẽ JSON</button>
      <label>Mở tệp JSON <input type="file" data-file accept=".json,application/json"></label>
      <button type="button" data-png>Tải ảnh PNG</button>
      <button type="button" data-svg>Tải SVG</button>
      <button type="button" data-clear>Vẽ mới</button>
    </div>`;
  const el = name => root.querySelector(`[data-${name}]`);
  const canvas = root.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Trình duyệt chưa hỗ trợ Canvas 2D.");
  const coords = el("coordinate");
  const pointMenu = el("point");
  const coordinateInputs = [...coords.querySelectorAll('input[type="number"]')];

  function refreshPoints() {
    pointMenu.replaceChildren(...drawing.points.map((_,i)=>new Option(names(i),i)));
    if (active >= drawing.points.length) active = drawing.points.length - 1;
    pointMenu.selectedIndex = active;
    readFields();
  }
  function readFields() {
    const point = drawing.points[active] || [];
    coordinateInputs.forEach((input,i)=> { input.value = point[i] == null ? 0 : Number(point[i].toFixed(4)); });
    const derived=!!drawing.relations?.some(r=>r.id===active);
    coordinateInputs.forEach(input=>{input.readOnly=derived;});
    coords.querySelector('button[type="submit"]').disabled=derived;
    el("add").disabled=derived;
  }
  function inputPoint() { return coordinateInputs.map(input => input.valueAsNumber); }

  const project=point=>view.project(point);
  const unproject=(x,y,fixed)=>view.unproject(x,y,fixed);
  function line(a,b) {
    const [x0,y0]=project(a),[x1,y1]=project(b);
    ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();
  }
  function redraw(){if(!frame)frame=requestAnimationFrame(paint);}
  function polygon(ps){
    ctx.beginPath();
    ps.forEach((point,i)=>{const [x,y]=project(point);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});
    ctx.closePath();
  }
  const edgeKey=(a,b)=>a<b?`${a},${b}`:`${b},${a}`;
  function paint() {
    frame=0;
    if (!width || !height) return;
    const colors = getComputedStyle(root);
    const primary = colors.getPropertyValue("--mw-accent").trim() || "#23665b";
    const border = colors.getPropertyValue("--line").trim() || "#ccd6e6";
    ctx.fillStyle=colors.getPropertyValue("--mw-paper").trim() || "#fff";
    ctx.fillRect(0,0,width,height);
    view?.update(width,height);
    ctx.lineWidth=1;
    ctx.strokeStyle=border;
    ctx.strokeStyle=colors.color;
    const origin=[0,0,0];
    const axes=[[5,0,0],[0,5,0],[0,0,5]];
    ctx.fillStyle=colors.color;
    ctx.font="13px system-ui";
    axes.forEach((axis,i)=>{
      ctx.strokeStyle=ctx.fillStyle=["#cb615a","#379875","#5b8cd4"][i];
      line(origin,axis);
      const [x,y]=project(axis);
      ctx.fillText("xyz"[i],x+3,y-3);
    });
    const frontEdges=new Set(),faceEdges=new Set(),faceIds=[...new Set((drawing.faces||[]).flat())];
    const center=[0,1,2].map(i=>faceIds.reduce((sum,id)=>sum+drawing.points[id][i],0)/Math.max(1,faceIds.length));
    ctx.fillStyle=primary;
    for(const face of drawing.faces||[]){
      const ps=face.map(id=>drawing.points[id]),front=view.frontFace(ps,center);
      face.forEach((a,i)=>{const key=edgeKey(a,face[(i+1)%face.length]);faceEdges.add(key);if(front)frontEdges.add(key);});
      if(el("faces").checked){polygon(ps);ctx.globalAlpha=front ? .13 : .055;ctx.fill();ctx.globalAlpha=1;}
    }
    const planes=(drawing.planes||[]).map(ids=>planeThrough(...ids.map(id=>drawing.points[id])));
    (drawing.planes||[]).forEach((ids,i)=>{
      if(!planes[i])return;
      polygon(ids.map(id=>drawing.points[id]));ctx.fillStyle=i?"#d8784a":"#9984d3";
      ctx.globalAlpha=.22;ctx.fill();ctx.globalAlpha=1;
    });
    if(planes.length===2){
      const intersection=planeIntersection(...planes);
      if(intersection){
        ctx.strokeStyle="#da8054";ctx.lineWidth=1.5;
        line(...[-7,7].map(t=>intersection.p.map((n,i)=>n+t*intersection.direction[i])));
      }
    }
    if (el("cut").checked) {
      const axis=Number(el("axis").value),level=el("level").valueAsNumber;
      const boundaryEdges=faceEdges.size?drawing.edges.filter(([a,b])=>faceEdges.has(edgeKey(a,b))):drawing.edges;
      const plane=planes.at(-1);
      const slice=el("axis").value==="plane"?(plane?planeSection(drawing.points,boundaryEdges,plane.normal,plane.offset):[]):section(drawing.points,boundaryEdges,axis,level);
      el("cut-result").textContent=slice.length>=3?`Thiết diện có ${slice.length} đỉnh.`:"Mặt phẳng không tạo đa giác thiết diện.";
      if (slice.length>=3) {
        polygon(slice);
        ctx.fillStyle=primary;
        ctx.globalAlpha=.26;
        ctx.fill();
        ctx.globalAlpha=1;
        ctx.strokeStyle=primary;
        ctx.stroke();
      }
    } else el("cut-result").textContent="";
    ctx.strokeStyle=primary;
    ctx.lineWidth=2.15;
    for(const [start,end] of drawing.edges){
      const key=edgeKey(start,end);
      ctx.setLineDash(el("hidden-edges").checked&&faceEdges.has(key)&&!frontEdges.has(key)?[5,5]:[]);
      line(drawing.points[start], drawing.points[end]);
    }
    ctx.setLineDash([]);
    drawing.points.forEach((point,i)=>{
      const [x,y]=project(point);
      const tessellated=["cone","cylinder","sphere"].includes(drawing.solidName);
      ctx.fillStyle=(i===active||pending.includes(i))?colors.color:primary;
      ctx.beginPath();ctx.arc(x,y,tessellated&&i!==active?2:4,0,2*Math.PI);ctx.fill();
      if(!tessellated||i===active||pending.includes(i))ctx.fillText(names(i),x+8,y-6);
    });
    const gizmo=[width-48,48];
    ctx.fillStyle=colors.getPropertyValue("--mw-panel").trim();ctx.strokeStyle=border;ctx.lineWidth=1;
    ctx.beginPath();ctx.arc(...gizmo,34,0,Math.PI*2);ctx.fill();ctx.stroke();
    for(const [i,[dx,dy]] of view.directions().entries()){
      const x=gizmo[0]+dx*22,y=gizmo[1]+dy*22;
      ctx.strokeStyle=ctx.fillStyle=["#cb615a","#379875","#5b8cd4"][i];
      ctx.beginPath();ctx.moveTo(...gizmo);ctx.lineTo(x,y);ctx.stroke();
      ctx.fillText("XYZ"[i],x+3,y-2);
    }
  }
  function resize() {
    const box=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2);
    width=box.width;height=box.height;
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    redraw();
  }

  function addPoint(point) {
    if (drawing.points.length>=MAX_POINTS) throw new Error(`Tối đa ${MAX_POINTS} điểm mỗi bản vẽ.`);
    if (!point || point.some(value=>!Number.isFinite(value)||Math.abs(value)>1000)) throw new Error("Tọa độ phải trong khoảng −1000 đến 1000.");
    drawing.points.push(point);
    active=drawing.points.length-1;
    refreshPoints();
    changed();
    return active;
  }
  function appendPair(list,a,b) {
    if (!list.some(pair=>pair[0]===a && pair[1]===b || list===drawing.edges && pair[0]===b && pair[1]===a)) {
      if (list.length>=MAX_EDGES) throw new Error(`Tối đa ${MAX_EDGES} cạnh hoặc đường tròn.`);
      list.push([a,b]);
      changed();
    }
  }
  function selectAt(x,y) {
    let selected=-1,min=16;
    drawing.points.forEach((point,i)=>{
      const d=distance(project(point),[x,y]);
      if (d<min) { selected=i;min=d; }
    });
    return selected;
  }
  function setActive(index) {
    active=index;pointMenu.selectedIndex=index;readFields();
  }
  function finishTool() {
    const required=["angle","on-face","plane"].includes(tool)?3:2;
    if (pending.length < required) {
      el("measure").textContent=`Đã chọn ${pending.map(names).join(", ")}. Chọn thêm điểm.`;
      return;
    }
    const [a,b,c]=pending; pending=[];
    if(tool==="segment") appendPair(drawing.edges,a,b);
    if(["midpoint","on-edge","on-face"].includes(tool)){
      const deps=tool==="on-face"?[a,b,c]:[a,b];
      if(tool==="on-edge"&&!drawing.edges.some(([s,t])=>edgeKey(s,t)===edgeKey(a,b)))throw Error("Chọn hai đầu của một cạnh đã có.");
      if(tool==="on-face"&&!planeThrough(...deps.map(id=>drawing.points[id])))throw Error("Ba điểm phải tạo thành tam giác.");
      const id=addPoint(mean(deps));
      (drawing.relations??=[]).push({id,deps});
      readFields();changed();
    }
    if(tool==="plane"){
      const ids=[a,b,c];
      if(!planeThrough(...ids.map(id=>drawing.points[id])))throw Error("Ba điểm thẳng hàng. Không dựng được mặt phẳng.");
      (drawing.planes??=[]).push(ids);
      if(drawing.planes.length>2)drawing.planes.shift();
      el("axis").value="plane";el("cut").checked=true;changed();
    }
    if(tool==="distance") el("measure").textContent=`${names(a)}${names(b)} = ${number(distance(drawing.points[a],drawing.points[b]))}`;
    else if(tool==="angle") {
      const value=angle(drawing.points[a],drawing.points[b],drawing.points[c]);
      el("measure").textContent=value==null?"Không xác định góc với đoạn có độ dài bằng 0.":`∠${names(a)}${names(b)}${names(c)} = ${number(value)}°`;
    } else el("measure").textContent="";
  }
  const mean=deps=>[0,1,2].map(i=>deps.reduce((sum,id)=>sum+drawing.points[id][i],0)/deps.length);
  function movePoint(id,next){
    if(drawing.relations?.some(r=>r.id===id))return false;
    drawing.points[id]=next;
    const touched=new Set([id]);
    for(const r of [...(drawing.relations||[])].sort((a,b)=>a.id-b.id))if(r.deps.some(dep=>touched.has(dep))){
      drawing.points[r.id]=mean(r.deps);touched.add(r.id);
    }
    return true;
  }
  const listen=(item,event,run)=>item?.addEventListener(event,run,{signal});
  const localPosition=e=>{const box=canvas.getBoundingClientRect();return [e.clientX-box.left,e.clientY-box.top];};
  listen(root,"click",e=>{
    const viewpoint=e.target.closest("[data-viewpoint]"), zoomButton=e.target.closest("[data-viewzoom]");
    if(viewpoint){view.setView(viewpoint.dataset.viewpoint);redraw();}
    if(zoomButton){view.zoom(Number(zoomButton.dataset.viewzoom));redraw();}
    const target=e.target.closest("[data-tool]");
    if (!target) return;
    tool=target.dataset.tool;pending=[];
    root.querySelectorAll("[data-tool]").forEach(button=>button.setAttribute("aria-pressed",String(button===target)));
    el("measure").textContent=tool==="angle"?"Chọn ba điểm theo thứ tự. Điểm thứ hai là đỉnh góc.":"";
    redraw();
  });
  listen(canvas,"pointerdown",e=>{
    if (!e.isPrimary || e.button!==0) return;
    const [x,y]=localPosition(e);
    let hit=selectAt(x,y);
    try {
      if(tool==="orbit"){
        drag={id:e.pointerId,hit:-1,x,y};canvas.setPointerCapture(e.pointerId);
      }else if(tool==="move") {
        if (hit>=0) setActive(hit);
        if (hit>=0&&!drawing.relations?.some(r=>r.id===hit)) { drag={id:e.pointerId,hit,x,y};canvas.setPointerCapture(e.pointerId); }
      } else if(tool==="point") {
        if(hit<0) addPoint(unproject(x,y,[0,0,0]));else setActive(hit);
      } else {
        if(hit<0) { notify("Chọn một điểm đã có.");return; }
        setActive(hit);
        if(!pending.includes(hit)) pending.push(hit);
        finishTool();
      }
      redraw();
    } catch(error) { notify(error.message); }
  });
  listen(canvas,"pointermove",e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const [x,y]=localPosition(e);
    if(drag.hit<0) view.orbit(x-drag.x,y-drag.y);
    else {
      const next=unproject(x,y,drawing.points[drag.hit]);
      if (next && next.every(value=>Math.abs(value)<=1000) && movePoint(drag.hit,next)) {readFields();changed(false);}
    }
    Object.assign(drag,{x,y});
    redraw();
  });
  for(const event of ["pointerup","pointercancel","lostpointercapture"]) listen(canvas,event,()=>{if(drag?.hit>=0)changed();drag=null;});
  canvas.addEventListener("wheel",e=>{e.preventDefault();view.zoom(Math.exp(Math.max(-.45,Math.min(.45,-e.deltaY*.003))));redraw();},{signal,passive:false});
  listen(pointMenu,"change",()=>{setActive(pointMenu.selectedIndex);redraw();});
  listen(coords,"submit",e=>{
    e.preventDefault();
    if(active>=0 && coords.reportValidity() && movePoint(active,inputPoint())){changed();redraw();}
  });
  function handle(run) { return async event=>{try{await run(event);}catch(error){notify(error.message);}}; }
  listen(el("add"),"click",handle(()=>{if(coords.reportValidity()){addPoint(inputPoint());redraw();}}));
  function replace(next) {drawing=next;active=0;pending=[];el("measure").textContent="";refreshPoints();changed();redraw();}
  listen(el("preset"),"click",()=>replace({...preset(el("solid").value),solidName:el("solid").value}));
  for(const attr of ["cut","axis","level","faces","hidden-edges"])listen(el(attr),"input",redraw);
  listen(el("clear"),"click",()=>replace({points:[],edges:[],circles:[]}));
  const packed=()=>JSON.stringify({version:1,mode,...drawing});
  function volume(){
    const n=solidVolume(drawing.points,drawing.faces);
    const curved=["cylinder","cone","sphere"].includes(drawing.solidName);
    el("volume").textContent=n===null?"Thể tích chưa xác định.":`${curved?"Xấp xỉ thể tích":"Thể tích"}: ${number(n)} đv³`;
  }
  function flush(){clearTimeout(timer);if(dirty)try{localStorage.setItem(draftKey,packed());dirty=false;}catch{notify("Không lưu được nháp 3D.");}}
  function changed(updateVolume=true){dirty=true;clearTimeout(timer);timer=setTimeout(flush,250);if(updateVolume)volume();}
  listen(el("save"),"click",handle(()=>{localStorage.setItem(storageKey,packed());notify("Đã lưu bản vẽ trên trình duyệt này.");}));
  listen(el("load"),"click",handle(()=>{
    const saved=localStorage.getItem(storageKey);
    if(!saved) throw new Error("Chưa có bản vẽ đã lưu ở chế độ này.");
    replace(readDrawing(JSON.parse(saved),mode));notify("Đã mở bản vẽ.");
  }));
  listen(el("file"),"change",handle(async e=>{
    const [file]=e.target.files;
    if(!file)return;
    try {
      if(file.size>128*1024)throw new Error("Tệp bản vẽ vượt giới hạn 128 KiB.");
      const text=await file.text();
      if(!signal.aborted){replace(readDrawing(JSON.parse(text),mode));notify("Đã mở tệp bản vẽ.");}
    } finally {e.target.value="";}
  }));
  function download(blob,name) {
    const object=URL.createObjectURL(blob),link=document.createElement("a");
    link.href=object;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(object),1000);
  }
  listen(el("export"),"click",()=>download(new Blob([packed()],{type:"application/json"}),`math-space-${mode}.json`));
  listen(el("png"),"click",()=>canvas.toBlob(blob=>{if(blob&&!signal.aborted)download(blob,`math-space-${mode}.png`);}));
  listen(el("svg"),"click",handle(async()=>{
    const {svgDrawing}=await import("./export.js");
    if (!signal.aborted) {
      download(new Blob([svgDrawing(drawing,project,width,height)],{type:"image/svg+xml"}),`math-space-${mode}.svg`);
    }
  }));
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  const theme=new MutationObserver(redraw);
  theme.observe(root.closest("#math-space"),{attributes:true,attributeFilter:["data-paper"]});
  signal.addEventListener("abort",()=>{
    drafts.set(mode,drawing);
    flush();cancelAnimationFrame(frame);
    observer.disconnect();
    theme.disconnect();
  },{once:true});
  refreshPoints();
  volume();
  resize();
}
