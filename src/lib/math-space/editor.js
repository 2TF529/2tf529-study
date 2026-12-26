import {angle, barycentric, distance, MAX_EDGES, MAX_POINTS, preset, readDrawing, section} from "./geometry.mjs";

const names = i => i < 26 ? String.fromCharCode(65+i) : "P"+(i+1);
const number = x => Number(x.toFixed(2)).toLocaleString("vi-VN");
const drafts = new Map();
const buttons = (list) => list.map(([key,label]) => `<button type="button" data-tool="${key}" aria-pressed="${key==="move"}">${label}</button>`).join("");

export async function mountEditor(root, mode, signal, notify) {
  const isSolid = mode === "solid";
  const view = isSolid ? (await import("./solid.js")).makeSolidView() : null;
  if (signal.aborted) return;
  const storageKey = "2tf529:math-space:" + mode;
  let drawing = drafts.get(mode) || preset(isSolid ? "cube" : "triangle");
  let active = 0, tool = "move", pending = [], drag = null;
  let width = 0, height = 0;
  root.innerHTML = `
    <div class="ms-toolbar" aria-label="Công cụ dựng hình">
      ${buttons([["move",isSolid?"Xoay / kéo điểm":"Kéo điểm"],["point","Điểm"],["segment","Đoạn thẳng"],
        ...(!isSolid ? [["triangle","Tam giác"],["circle","Đường tròn"]] : []),["distance","Đo khoảng cách"],["angle","Đo góc"]])}
    </div>
    <div class="ms-editor">
      <div class="ms-drawing">
        <canvas aria-label="${isSolid?"Khung dựng hình 3D":"Mặt phẳng tọa độ"}"></canvas>
        <p class="ms-hint">${isSolid ? "Kéo nền để xoay khối. Kéo đỉnh để đổi x, y. Nhập z trong bảng tọa độ." : "Chọn công cụ, sau đó chọn hoặc đặt điểm trên mặt phẳng."}</p>
        <p class="ms-measure" role="status" data-measure></p>
      </div>
      <aside class="ms-sidebar">
        <h2>Tọa độ điểm</h2>
        <label>Điểm <select data-point aria-label="Điểm đang chọn"></select></label>
        <form data-coordinate>
          ${(isSolid?["x","y","z"]:["x","y"]).map((axis,i)=>`<label>${axis}<input type="number" name="p${i}" step="any" min="-1000" max="1000" required aria-label="Tọa độ ${axis}"></label>`).join("")}
          <button type="submit">Đặt tọa độ</button>
          <button type="button" data-add>Thêm điểm tại tọa độ</button>
        </form>
        ${isSolid ? `
          <hr><h2>Khối và thiết diện</h2>
          <label>Khối mẫu <select data-solid><option value="cube">Hình lập phương</option><option value="tetrahedron">Tứ diện</option><option value="pyramid">Chóp đáy vuông</option></select></label>
          <button type="button" data-preset>Dùng khối mẫu</button>
          <label><input type="checkbox" data-cut> Hiện thiết diện</label>
          <label>Mặt cắt <select data-axis><option value="2">z = k</option><option value="0">x = k</option><option value="1">y = k</option></select></label>
          <label>k <input type="number" data-level value="0" step=".25" min="-1000" max="1000"></label>
          <p class="ms-hint">Dùng với khối lồi. Mặt phẳng đi qua các cạnh sẽ cho thiết diện tương ứng.</p>
          <p role="status" data-cut-result></p>
        ` : `
          <hr><h2>Tọa độ barycentric</h2>
          <form data-bary aria-label="Thêm điểm barycentric theo ba điểm đầu">
            <p class="ms-hint">Dùng ba điểm đầu A, B, C.</p>
            ${["a","b","c"].map(axis=>`<label>${axis}<input type="number" required min="-1000" max="1000" step="any" name="${axis}" value="1" aria-label="Trọng số ${axis}"></label>`).join("")}
            <button type="submit">Dựng điểm</button>
          </form>
        `}
      </aside>
    </div>
    <div class="ms-actions" aria-label="Bản vẽ">
      <button type="button" data-save>Lưu trên máy</button>
      <button type="button" data-load>Mở bản đã lưu</button>
      <button type="button" data-export>Tải bản vẽ JSON</button>
      <label>Mở tệp JSON <input type="file" data-file accept=".json,application/json"></label>
      <button type="button" data-png>Tải ảnh PNG</button>
      <button type="button" data-svg>Tải SVG</button>
      ${isSolid ? "" : '<button type="button" data-tikz>Tải TikZ</button>'}
      <button type="button" data-clear>Vẽ mới</button>
    </div>
    ${isSolid ? "" : '<p class="math-note">Trình xuất TikZ từ Math Space, trước đây là olyGeo.</p>'}`;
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
  }
  function inputPoint() { return coordinateInputs.map(input => input.valueAsNumber); }

  function project(point) {
    if (view) return view.project(point);
    const scale = Math.min(width,height)/12;
    return [width/2+point[0]*scale,height/2-point[1]*scale];
  }
  function unproject(x,y,z) {
    if (view) return view.unproject(x,y,z);
    const scale = Math.min(width,height)/12;
    return [(x-width/2)/scale,(height/2-y)/scale].map(value=>Math.round(value*100)/100);
  }
  function line(a,b) {
    const [x0,y0]=project(a),[x1,y1]=project(b);
    ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();
  }
  function redraw() {
    if (!width || !height) return;
    const colors = getComputedStyle(root);
    const primary = colors.getPropertyValue("--blue-500").trim() || "#2f6fed";
    const border = colors.getPropertyValue("--line").trim() || "#ccd6e6";
    ctx.fillStyle=colors.getPropertyValue("--surface2").trim() || "#f3f6fa";
    ctx.fillRect(0,0,width,height);
    view?.update(width,height);
    ctx.lineWidth=1;
    ctx.strokeStyle=border;
    if (!view) {
      const n=Math.ceil(Math.max(width,height)/Math.min(width,height)*6);
      for(let i=-n;i<=n;i++){line([i,-n],[i,n]);line([-n,i],[n,i]);}
    }
    ctx.strokeStyle=colors.color;
    const origin=isSolid?[0,0,0]:[0,0];
    const axes=isSolid?[[5,0,0],[0,5,0],[0,0,5]]:[[5.8,0],[0,5.8]];
    ctx.fillStyle=colors.color;
    ctx.font="13px system-ui";
    axes.forEach((axis,i)=>{
      line(origin,axis);
      const [x,y]=project(axis);
      ctx.fillText("xyz"[i],x+3,y-3);
    });
    if (view && el("cut").checked) {
      const axis=Number(el("axis").value),level=el("level").valueAsNumber;
      const slice=section(drawing.points,drawing.edges,axis,level);
      el("cut-result").textContent=slice.length>=3?`Thiết diện có ${slice.length} đỉnh.`:"Mặt phẳng không tạo đa giác thiết diện.";
      if (slice.length>=3) {
        ctx.beginPath();
        slice.forEach((point,i)=>{
          const [x,y]=project(point);
          if (i) ctx.lineTo(x,y); else ctx.moveTo(x,y);
        });
        ctx.closePath();
        ctx.fillStyle=primary;
        ctx.globalAlpha=.26;
        ctx.fill();
        ctx.globalAlpha=1;
        ctx.strokeStyle=primary;
        ctx.stroke();
      }
    } else if (view) el("cut-result").textContent="";
    ctx.strokeStyle=primary;
    ctx.lineWidth=2.15;
    for(const [start,end] of drawing.edges) line(drawing.points[start], drawing.points[end]);
    for(const [center,edge] of drawing.circles) {
      const a=project(drawing.points[center]),b=project(drawing.points[edge]);
      ctx.beginPath();ctx.arc(...a,distance(a,b),0,2*Math.PI);ctx.stroke();
    }
    drawing.points.forEach((point,i)=>{
      const [x,y]=project(point);
      ctx.fillStyle=(i===active||pending.includes(i))?colors.color:primary;
      ctx.beginPath();ctx.arc(x,y,5,0,2*Math.PI);ctx.fill();
      ctx.fillText(names(i),x+8,y-6);
    });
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
    return active;
  }
  function appendPair(list,a,b) {
    if (!list.some(pair=>pair[0]===a && pair[1]===b || list===drawing.edges && pair[0]===b && pair[1]===a)) {
      if (list.length>=MAX_EDGES) throw new Error(`Tối đa ${MAX_EDGES} cạnh hoặc đường tròn.`);
      list.push([a,b]);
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
    const required=tool==="triangle"||tool==="angle"?3:2;
    if (pending.length < required) {
      el("measure").textContent=`Đã chọn ${pending.map(names).join(", ")}. Chọn thêm điểm.`;
      return;
    }
    const [a,b,c]=pending; pending=[];
    if(tool==="segment") appendPair(drawing.edges,a,b);
    if(tool==="circle") appendPair(drawing.circles,a,b);
    if(tool==="triangle") { appendPair(drawing.edges,a,b);appendPair(drawing.edges,b,c);appendPair(drawing.edges,c,a); }
    if(tool==="distance") el("measure").textContent=`${names(a)}${names(b)} = ${number(distance(drawing.points[a],drawing.points[b]))}`;
    else if(tool==="angle") {
      const value=angle(drawing.points[a],drawing.points[b],drawing.points[c]);
      el("measure").textContent=value==null?"Không xác định góc với đoạn có độ dài bằng 0.":`∠${names(a)}${names(b)}${names(c)} = ${number(value)}°`;
    } else el("measure").textContent="";
  }
  const listen=(item,event,run)=>item?.addEventListener(event,run,{signal});
  const localPosition=e=>{const box=canvas.getBoundingClientRect();return [e.clientX-box.left,e.clientY-box.top];};
  listen(root,"click",e=>{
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
      if(tool==="move") {
        if (hit>=0) setActive(hit);
        if (hit>=0 || view) { drag={id:e.pointerId,hit,x,y};canvas.setPointerCapture(e.pointerId); }
      } else if(tool==="point") {
        if(hit<0) addPoint(unproject(x,y,0));else setActive(hit);
      } else {
        if(hit<0 && !view && tool!=="angle" && tool!=="distance") hit=addPoint(unproject(x,y,0));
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
      const next=unproject(x,y,drawing.points[drag.hit][2]);
      if (next && next.every(value=>Math.abs(value)<=1000)) { drawing.points[drag.hit]=next;readFields(); }
    }
    Object.assign(drag,{x,y});
    redraw();
  });
  for(const event of ["pointerup","pointercancel","lostpointercapture"]) listen(canvas,event,()=>{drag=null;});
  listen(pointMenu,"change",()=>{setActive(pointMenu.selectedIndex);redraw();});
  listen(coords,"submit",e=>{
    e.preventDefault();
    if(active>=0 && coords.reportValidity()) { drawing.points[active]=inputPoint();redraw(); }
  });
  function handle(run) { return async event=>{try{await run(event);}catch(error){notify(error.message);}}; }
  listen(el("add"),"click",handle(()=>{if(coords.reportValidity()){addPoint(inputPoint());redraw();}}));
  listen(el("bary"),"submit",handle(e=>{
    e.preventDefault();
    const weights=[...e.target.querySelectorAll("input")].map(input=>input.valueAsNumber);
    const point=barycentric(drawing.points,weights);
    if(!point) throw new Error("Cần ba điểm và tổng trọng số khác 0.");
    addPoint(point);redraw();
  }));
  function replace(next) {drawing=next;active=0;pending=[];el("measure").textContent="";refreshPoints();redraw();}
  listen(el("preset"),"click",()=>replace(preset(el("solid").value)));
  for(const attr of ["cut","axis","level"])listen(el(attr),"input",redraw);
  listen(el("clear"),"click",()=>replace({points:[],edges:[],circles:[]}));
  const packed=()=>JSON.stringify({version:1,mode,...drawing});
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
  listen(el("tikz"),"click",handle(async()=>{
    const {tikzDrawing}=await import("./export.js");
    if (signal.aborted) return;
    const text=await tikzDrawing(drawing);
    if (!signal.aborted) download(new Blob([text],{type:"text/plain"}),"math-space.tex");
  }));
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  const theme=new MutationObserver(redraw);
  theme.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme","data-palette"]});
  signal.addEventListener("abort",()=>{
    drafts.set(mode,drawing);
    observer.disconnect();
    theme.disconnect();
  },{once:true});
  refreshPoints();
  resize();
}
