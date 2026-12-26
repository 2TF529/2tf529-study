import {angle, barycentric, distance, readDrawing, preset} from "./geometry.mjs";

const EPS = 1e-9;
const limit = 480;
const add = ([x,y],[u,v])=>[x+u,y+v];
const sub = ([x,y],[u,v])=>[x-u,y-v];
const mul = ([x,y],k)=>[x*k,y*k];
const dot = ([x,y],[u,v])=>x*u+y*v;
const cross = ([x,y],[u,v])=>x*v-y*u;
const turn = ([x,y])=>[-y,x];
const norm = a=>Math.hypot(...a);
const unit = a=>norm(a)>EPS?mul(a,1/norm(a)):null;
const point = p=>({type:"point",p});
const line = (a,d,range=[-Infinity,Infinity])=>norm(d)>EPS?{type:"line",a,d,range}:null;
const circle=(c,r)=>r>EPS?{type:"circle",c,r}:null;
const finite = (a,n)=>Array.isArray(a)&&a.length===n&&a.every(x=>typeof x==="number"&&Number.isFinite(x)&&Math.abs(x)<=1e6);
const validT=(t,[a,b])=>t>=a-EPS&&t<=b+EPS;

function intersect(a,b) {
  if(a.type==="circle"&&b.type==="line")return intersect(b,a);
  if(a.type==="line"&&b.type==="line"){
    const d=unit(a.d), e=unit(b.d), det=cross(d,e);
    if(Math.abs(det)<EPS)return [];
    const delta=sub(b.a,a.a),t=cross(delta,e)/det/norm(a.d),u=cross(delta,d)/det/norm(b.d);
    return validT(t,a.range)&&validT(u,b.range)?[add(a.a,mul(a.d,t))]:[];
  }
  if(a.type==="line"){
    const u=unit(a.d),delta=sub(b.c,a.a), t=dot(delta,u), h2=b.r**2-cross(delta,u)**2;
    return h2 < -EPS?[]:[...new Set([t-Math.sqrt(Math.max(0,h2)),t+Math.sqrt(Math.max(0,h2))])]
      .filter(s=>validT(s/norm(a.d),a.range)).map(s=>add(a.a,mul(u,s)));
  }
  const d=sub(b.c,a.c),l=norm(d);
  if(l<EPS)return [];
  const u=mul(d,1/l),t=(a.r*a.r-b.r*b.r+l*l)/(2*l),h2=a.r*a.r-t*t;
  if(h2 < -EPS)return [];
  const middle=add(a.c,mul(u,t)), offset=mul(turn(u),Math.sqrt(Math.max(0,h2)));
  return h2<=EPS?[middle]:[add(middle,offset),sub(middle,offset)];
}
function circum(a,b,c){
  const d=sub(b,a),e=sub(c,a),det=cross(d,e);
  if(Math.abs(det)<EPS*norm(d)*norm(e)||Math.abs(det)<EPS)return null;
  return add(a,mul(sub(mul(turn(d),dot(e,e)),mul(turn(e),dot(d,d))),1/(2*det)));
}
const relatedLine=(shape,p,rotate)=>line(p,rotate?turn(shape.d):shape.d);
const bisector=(a,b,c)=>{
  const u=unit(sub(a,b)),v=unit(sub(c,b));
  return u&&v&&Math.abs(cross(u,v))>EPS?line(b,add(u,v),[0,Infinity]):null;
};
const regularTriangle=(a,b,c)=>Math.abs(cross(sub(b,a),sub(c,a)))>EPS;
export const tools = {
  point:["Điểm tự do","","•"], segment:["Đoạn thẳng","pp","╱"], line:["Đường thẳng","pp","↔"], ray:["Tia","pp","➝"],
  midpoint:["Trung điểm","pp","⋅"], intersection:["Giao điểm","ss","⤫"],
  perpendicular:["Vuông góc","lp","⊥"], parallel:["Song song","lp","∥"], bisector:["Phân giác","ppp","∠"], perpendicularBisector:["Trung trực","pp","⊢"],
  circle:["Đường tròn tâm–điểm","pp","○"], circle3:["Đường tròn qua 3 điểm","ppp","◎"], tangent:["Tiếp tuyến","cp","⟂"],
  centroid:["Trọng tâm","ppp","G"], orthocenter:["Trực tâm","ppp","H"], incenter:["Tâm nội tiếp","ppp","I"], circumcenter:["Tâm ngoại tiếp","ppp","O"],
  polygon:["Đa giác","p+","⬠"], reflect:["Đối xứng qua đường","lp","⇆"], central:["Đối xứng qua điểm","pp","⤨"],
  translate:["Tịnh tiến theo vectơ","ppp","⇥"], rotate:["Quay 90° ngược chiều kim đồng hồ","pp","↺"],
  distance:["Khoảng cách","pp","↔"], angle:["Góc","ppp","∡"], area:["Diện tích","g","□"],
  barycentric:["Điểm barycentric","ppp","λ"], onLine:["Điểm trên cạnh","l","◇"], onCircle:["Điểm trên đường tròn","c","◇"]
};
const pointKinds=new Set(["point","midpoint","intersection","centroid","orthocenter","incenter","circumcenter","reflect","central","translate","rotate","barycentric","onLine","onCircle"]);
const lineKinds=new Set(["segment","line","ray","perpendicular","parallel","bisector","perpendicularBisector","tangent"]);
const resultType=kind=>pointKinds.has(kind)?"p":lineKinds.has(kind)?"l":["circle","circle3"].includes(kind)?"c":kind==="polygon"?"g":"v";
export const accepts=(node,input)=>input==="s"?"lc".includes(resultType(node.kind)):resultType(node.kind)===input;
const parameters={point:2,barycentric:3,intersection:1,tangent:1,onLine:1,onCircle:1};
const format=x=>Number(x.toFixed(4)).toLocaleString("vi-VN");

function evaluate(node,elements){
  const [a,b,c]=elements.map(e=>e.type==="point"?e.p:e);
  const [arg]=node.params??[];
  switch(node.kind){
    case "point":return point(node.params);
    case "segment":return line(a,sub(b,a),[0,1]);
    case "line":return line(a,sub(b,a));
    case "ray":return line(a,sub(b,a),[0,Infinity]);
    case "midpoint":return point(mul(add(a,b),.5));
    case "intersection":{const p=intersect(a,b)[arg];return p?point(p):null;}
    case "perpendicular":case "parallel":return relatedLine(a,b,node.kind==="perpendicular");
    case "bisector":return bisector(a,b,c);
    case "perpendicularBisector":return line(mul(add(a,b),.5),turn(sub(b,a)));
    case "circle":return circle(a,distance(a,b));
    case "circle3":case "circumcenter":case "orthocenter":{
      const p=circum(a,b,c);
      if(!p)return null;
      if(node.kind==="circle3")return circle(p,distance(p,a));
      return point(node.kind==="circumcenter"?p:sub(add(add(a,b),c),mul(p,2)));
    }
    case "tangent":{
      const d=sub(b,a.c),s=dot(d,d),r2=a.r*a.r;
      if(s<r2-EPS||s<EPS)return null;
      const radial=add(mul(d,r2/s),mul(turn(d),a.r*Math.sqrt(Math.max(0,s-r2))/s*(arg===0?1:-1)));
      return line(add(a.c,radial),turn(radial));
    }
    case "centroid":return regularTriangle(a,b,c)?point(mul(add(add(a,b),c),1/3)):null;
    case "incenter":return regularTriangle(a,b,c)?point(barycentric([a,b,c],[distance(b,c),distance(a,c),distance(a,b)])):null;
    case "polygon":return {type:"polygon",points:elements.map(e=>e.p)};
    case "barycentric":{const p=barycentric([a,b,c],node.params);return p?point(p):null;}
    case "reflect":{const h=add(a.a,mul(a.d,dot(sub(b,a.a),a.d)/dot(a.d,a.d)));return point(sub(mul(h,2),b));}
    case "central":return point(sub(mul(b,2),a));
    case "translate":return point(add(c,sub(b,a)));
    case "rotate":return point(add(b,turn(sub(a,b))));
    case "onLine":return point(add(a.a,mul(a.d,Math.max(a.range[0],Math.min(a.range[1],arg)))));
    case "onCircle":return point(add(a.c,[a.r*Math.cos(arg),a.r*Math.sin(arg)]));
    case "distance":return {type:"value",text:format(distance(a,b))};
    case "angle":{const n=angle(a,b,c);return n===null?null:{type:"value",text:format(n)+"°"};}
    case "area":{
      const ps=a.points;
      for(let i=0;i<ps.length;i++)for(let j=i+2;j<ps.length;j++){
        if(i===0&&j===ps.length-1)continue;
        const edge=k=>line(ps[k],sub(ps[(k+1)%ps.length],ps[k]),[0,1]);
        const l=edge(i),r=edge(j);
        if(!l||!r||intersect(l,r).length)return null;
        // Collinear overlapping non-adjacent edges are also invalid.
        if(Math.abs(cross(unit(l.d),sub(r.a,l.a)))<EPS&&Math.abs(cross(unit(l.d),unit(r.d)))<EPS){
          const u=dot(sub(r.a,l.a),l.d)/dot(l.d,l.d),v=u+dot(r.d,l.d)/dot(l.d,l.d);
          if(Math.max(u,v)>=-EPS&&Math.min(u,v)<=1+EPS)return null;
        }
      }
      const area=Math.abs(ps.reduce((sum,p,i)=>sum+cross(p,ps[(i+1)%ps.length]),0))/2;
      return area>EPS?{type:"value",text:format(area)+" đv²"}:null;
    }
  }
}

function validValue(value){
  if(!value)return false;
  if(value.type==="point")return finite(value.p,2);
  if(value.type==="line")return finite(value.a,2)&&finite(value.d,2);
  if(value.type==="circle")return finite(value.c,2)&&Number.isFinite(value.r)&&value.r<=1e6;
  return true;
}

export function createGraph(raw=[]){
  if(!Array.isArray(raw)||raw.length>limit)throw Error("Danh sách đối tượng không hợp lệ.");
  const nodes=new Map(), values=new Map(), children=new Map();
  let serial=1, evaluated=0;
  function compute(id){
    const node=nodes.get(id), inputs=node.deps.map(key=>values.get(key));
    const value=inputs.every(Boolean)?evaluate(node,inputs):null;
    values.set(id,validValue(value)?value:null);
    evaluated++;
  }
  function insert(data){
    if(!data||!Object.hasOwn(tools,data.kind)||!/^g[1-9]\d{0,8}$/.test(data.id)||nodes.has(data.id)||nodes.size>=limit)throw Error("ID hoặc loại đối tượng không hợp lệ.");
    const {id,kind,deps,params,name,color,hidden,dashed}=data;
    const spec=tools[kind][1];
    if(!Array.isArray(deps)||new Set(deps).size!==deps.length||
      (spec==="p+"?deps.length<3||deps.length>64:deps.length!==spec.length)||
      deps.some((key,i)=>!nodes.has(key)||!accepts(nodes.get(key),spec==="p+"?"p":spec[i])))throw Error("Quan hệ dựng hình không hợp lệ hoặc có vòng lặp.");
    if((parameters[kind]?!finite(params,parameters[kind]):params!=null)||
      (["intersection","tangent"].includes(kind)&&![0,1].includes(params[0]))||
      typeof name!=="string"||!name.trim()||name.length>32||
      (color!=null&&!/^#[0-9a-f]{6}$/i.test(color))||
      [hidden,dashed].some(value=>value!=null&&typeof value!=="boolean"))throw Error("Thuộc tính đối tượng không hợp lệ.");
    nodes.set(id,{id,kind,deps:[...deps],...(params&&{params:[...params]}),name,color,hidden,dashed});
    children.set(id,new Set());
    for(const dep of deps)children.get(dep).add(id);
    serial=Math.max(serial,Number(id.slice(1))+1);
    compute(id);
    return id;
  }
  for(const node of raw)insert(node);
  function descendants(id){
    const visited=new Set([id]),queue=[id];
    for(const parent of queue)for(const child of children.get(parent))if(!visited.has(child)){visited.add(child);queue.push(child);}
    return visited;
  }
  function recalculate(id){
    const affected=descendants(id);
    const waiting=new Map([...affected].map(key=>[key,nodes.get(key).deps.filter(dep=>affected.has(dep)).length]));
    const queue=[id];
    evaluated=0;
    for(const key of queue){
      compute(key);
      for(const child of children.get(key)){
        const count=waiting.get(child)-1;
        waiting.set(child,count);
        if(!count)queue.push(child);
      }
    }
  }
  return {
    nodes, values, get evaluated(){return evaluated;},
    add(kind,deps=[],params){
      const id="g"+serial;
      const index=[...nodes.values()].filter(n=>pointKinds.has(n.kind)).length;
      let name=pointKinds.has(kind)?(index<26?String.fromCharCode(65+index):"P"+(index+1)):tools[kind]?.[0]+" "+serial;
      if([...nodes.values()].some(n=>n.name===name))name=pointKinds.has(kind)?"P"+serial:name;
      return insert({id,kind,deps,params,name});
    },
    move(id,coordinates){
      const n=nodes.get(id);
      if(n?.kind!=="point"||!finite(coordinates,2))return false;
      n.params=[...coordinates];recalculate(id);return true;
    },
    remove(id){
      const affected=descendants(id);
      for(const key of affected){
        for(const dep of nodes.get(key).deps)children.get(dep)?.delete(key);
        children.delete(key); nodes.delete(key);values.delete(key);
      }
    },
    snapshot:()=>structuredClone([...nodes.values()])
  };
}

export function loadPlane(payload){
  if(payload?.version===2&&payload.mode==="plane"){
    if(!Array.isArray(payload.objects))throw Error("Bản vẽ thiếu đối tượng.");
    return createGraph(payload.objects);
  }
  const old=readDrawing(payload,"plane"), graph=createGraph();
  const ids=old.points.map(p=>graph.add("point",[],p));
  for(const pair of old.edges)graph.add("segment",pair.map(i=>ids[i]));
  for(const pair of old.circles)graph.add("circle",pair.map(i=>ids[i]));
  return graph;
}
export const examplePlane=()=>loadPlane({version:1,mode:"plane",...preset("triangle")});

export function closest(shape,p){
  if(shape.type==="point")return {p:shape.p};
  if(shape.type==="line"){
    const t=Math.max(shape.range[0],Math.min(shape.range[1],dot(sub(p,shape.a),shape.d)/dot(shape.d,shape.d)));
    return {p:add(shape.a,mul(shape.d,t)),t};
  }
  if(shape.type==="circle"){
    const d=sub(p,shape.c),t=Math.atan2(d[1],d[0]);
    return {p:add(shape.c,[shape.r*Math.cos(t),shape.r*Math.sin(t)]),t};
  }
  if(shape.type==="polygon"){
    return shape.points.map((a,i)=>line(a,sub(shape.points[(i+1)%shape.points.length],a),[0,1]))
      .filter(Boolean).map(edge=>closest(edge,p)).sort((a,b)=>distance(a.p,p)-distance(b.p,p))[0];
  }
  return null;
}

export function clipLine(shape,[xmin,ymin,xmax,ymax]){
  let [low,high]=shape.range;
  for(const [i,min,max] of [[0,xmin,xmax],[1,ymin,ymax]]){
    const at=shape.a[i],rate=shape.d[i];
    if(Math.abs(rate)<EPS){if(at<min||at>max)return null;continue;}
    const t=(min-at)/rate,u=(max-at)/rate;
    low=Math.max(low,Math.min(t,u));high=Math.min(high,Math.max(t,u));
  }
  return low<=high?[add(shape.a,mul(shape.d,low)),add(shape.a,mul(shape.d,high))]:null;
}

export function crossing(a,b,p){
  return intersect(a,b).map((xy,branch)=>({p:xy,branch})).sort((x,y)=>distance(x.p,p)-distance(y.p,p))[0];
}
