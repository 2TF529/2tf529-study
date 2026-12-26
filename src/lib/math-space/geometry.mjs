const EPS = 1e-8;
export const MAX_POINTS = 96;
export const MAX_EDGES = 384;

export const distance = (a, b) => Math.hypot(...a.map((value, i) => value - b[i]));

export function angle(a, pivot, b) {
  const left = a.map((value, i) => value - pivot[i]);
  const right = b.map((value, i) => value - pivot[i]);
  const norm = Math.hypot(...left) * Math.hypot(...right);
  if (norm < EPS) return null;
  const dot = left.reduce((sum, value, i) => sum + value * right[i], 0);
  return Math.acos(Math.max(-1, Math.min(1, dot / norm))) * 180 / Math.PI;
}

export function section(points, edges, axis, offset) {
  const normal=[0,0,0];normal[axis]=1;
  return planeSection(points,edges,normal,offset);
}

const subtract=(a,b)=>a.map((n,i)=>n-b[i]);
const dot3=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0);
const cross3=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
const normalize=a=>{const length=Math.hypot(...a);return length>EPS?a.map(n=>n/length):null;};
export function planeThrough(a,b,c){
  const normal=normalize(cross3(subtract(b,a),subtract(c,a)));
  return normal?{normal,offset:dot3(normal,a)}:null;
}
export function planeIntersection(a,b){
  if(!a||!b)return null;
  const direction=cross3(a.normal,b.normal),d=dot3(direction,direction);
  if(d<EPS)return null;
  const x=cross3(b.normal,direction),y=cross3(direction,a.normal);
  return {p:x.map((n,i)=>(n*a.offset+y[i]*b.offset)/d),direction:normalize(direction)};
}
export function planeSection(points, edges, normal, offset) {
  if(!normal||!Number.isFinite(offset))return [];
  const hits = [];
  const add = point => {
    if (!hits.some(hit => distance(hit, point) < EPS)) hits.push(point);
  };
  for (const [start, end] of edges) {
    const a = points[start], b = points[end];
    const d0 = dot3(a,normal) - offset, d1 = dot3(b,normal) - offset;
    if (Math.abs(d0) < EPS) add([...a]);
    if (Math.abs(d1) < EPS) add([...b]);
    if (d0 * d1 < 0 && Math.abs(d0) >= EPS && Math.abs(d1) >= EPS) {
      const t = d0 / (d0 - d1);
      add(a.map((value, i) => value + (b[i] - value) * t));
    }
  }
  if (hits.length < 3) return hits;
  const u=normalize(cross3(normal,Math.abs(normal[2])<.9?[0,0,1]:[0,1,0]));
  const v=cross3(normal,u);
  const center=normal.map((_,i)=>hits.reduce((sum,p)=>sum+p[i],0)/hits.length);
  const theta=p=>Math.atan2(dot3(subtract(p,center),v),dot3(subtract(p,center),u));
  return hits.sort((a,b)=>theta(a)-theta(b));
}

export function solidVolume(points,faces){
  if(!faces?.length)return null;
  const incidence=new Map();
  for(const face of faces)face.forEach((a,i)=>{const b=face[(i+1)%face.length],key=a<b?`${a},${b}`:`${b},${a}`;incidence.set(key,(incidence.get(key)||0)+1);});
  if([...incidence.values()].some(n=>n!==2))return null;
  const ids=[...new Set(faces.flat())];
  const center=[0,1,2].map(i=>ids.reduce((sum,id)=>sum+points[id][i],0)/ids.length);
  let total=0;
  for(const face of faces){
    const ps=face.map(id=>points[id]),a=ps[0],plane=planeThrough(a,ps[1],ps[2]);
    if(!plane||ps.some(p=>Math.abs(dot3(p,plane.normal)-plane.offset)>EPS))return null;
    const signed=ids.map(id=>dot3(points[id],plane.normal)-plane.offset);
    if(signed.some(d=>d>EPS)&&signed.some(d=>d< -EPS))return null;
    const base=subtract(a,center);
    for(let i=1;i<ps.length-1;i++)total+=Math.abs(dot3(base,cross3(subtract(ps[i],center),subtract(ps[i+1],center))))/6;
  }
  return total>EPS?total:null;
}

export function barycentric(points, weights) {
  const total = weights.reduce((sum, value) => sum + value, 0);
  if (points.length < 3 || weights.length !== 3 || weights.some(value => !Number.isFinite(value)) || Math.abs(total) < EPS) return null;
  return points[0].map((_, i) => weights.reduce((sum, weight, n) => sum + weight * points[n][i], 0) / total);
}

export function preset(name) {
  let points, edges, faces;
  if (name === "cube") {
    points = [[-2,-2,-2],[2,-2,-2],[2,2,-2],[-2,2,-2],[-2,-2,2],[2,-2,2],[2,2,2],[-2,2,2]];
    edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
    faces=[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
  } else if (name === "tetrahedron") {
    points = [[-2,-1,-1],[2,-1,-1],[0,2,-1],[0,0,2.5]];
    edges = [[0,1],[1,2],[2,0],[0,3],[1,3],[2,3]];
    faces=[[0,1,2],[0,1,3],[1,2,3],[2,0,3]];
  } else if (name === "pyramid") {
    points = [[-2,-2,-1],[2,-2,-1],[2,2,-1],[-2,2,-1],[0,0,2.5]];
    edges = [[0,1],[1,2],[2,3],[3,0],[0,4],[1,4],[2,4],[3,4]];
    faces=[[0,1,2,3],[0,1,4],[1,2,4],[2,3,4],[3,0,4]];
  } else if(name==="axes"){
    points=[];edges=[];
  } else if(name==="box"||name==="frustum"){
    const cube=preset("cube");
    points=cube.points.map(([x,y,z],i)=>name==="box"?[x*1.5,y*.7,z]:i<4?[x,y,z]:[x*.55,y*.55,z]);
    ({edges,faces}=cube);
  } else if(["prism","cylinder","cone","sphere"].includes(name)){
    const sides=name==="prism"?3:12, ring=(r,z)=>Array.from({length:sides},(_,i)=>[r*Math.cos(2*Math.PI*i/sides),r*Math.sin(2*Math.PI*i/sides),z]);
    const levels=name==="sphere"?[[-1.4,1.4],[0,2],[1.4,1.4]]:[[-2,2],[2,2]];
    if(name==="cone")levels.pop();
    points=levels.flatMap(([z,r])=>ring(r,z));
    faces=[];
    for(let j=1;j<levels.length;j++)for(let i=0;i<sides;i++){
      const a=(j-1)*sides+i,b=(j-1)*sides+(i+1)%sides;
      faces.push([a,b,b+sides,a+sides]);
    }
    if(name==="sphere"||name==="cone"){
      const tips=name==="sphere"?[[0,0,-2],[0,0,2]]:[[0,0,2]];
      for(const [k,tip] of tips.entries()){
        const start=name==="sphere"&&k===1?(levels.length-1)*sides:0,index=points.push(tip)-1;
        for(let i=0;i<sides;i++)faces.push([start+i,start+(i+1)%sides,index]);
      }
    }
    if(name!=="sphere"){
      faces.push(Array.from({length:sides},(_,i)=>i));
      if(name!=="cone")faces.push(Array.from({length:sides},(_,i)=>i+sides));
    }
    const distinct=new Map();
    for(const face of faces)face.forEach((a,i)=>{const b=face[(i+1)%face.length];distinct.set(a<b?`${a},${b}`:`${b},${a}`,[a,b]);});
    edges=[...distinct.values()];
  } else {
    points = [[-3,-2],[3,-2],[0,2]];
    edges = [[0,1],[1,2],[2,0]];
  }
  return {points, edges, circles: [], ...(faces&&{faces})};
}

export function readDrawing(value, mode) {
  const dimension = mode === "solid" ? 3 : 2;
  const { version, mode: savedMode, points, edges, circles, faces, relations, planes, solidName } = value || {};
  if (version !== 1 || savedMode !== mode || !Array.isArray(points) || points.length > MAX_POINTS ||
      !points.every(point => Array.isArray(point) && point.length === dimension &&
        point.every(n => typeof n === "number" && Number.isFinite(n) && Math.abs(n) <= 1000))) {
    throw new Error("Tệp không đúng định dạng hoặc sai chế độ.");
  }
  const pairs = list => Array.isArray(list) && list.length <= MAX_EDGES &&
    list.every(pair => Array.isArray(pair) && pair.length === 2 && pair[0] !== pair[1] &&
      pair.every(i => Number.isInteger(i) && i >= 0 && i < points.length));
  if (!pairs(edges) || !pairs(circles) || (mode === "solid" && circles.length)) {
    throw new Error("Tệp có cạnh hoặc đường tròn không hợp lệ.");
  }
  if(mode==="solid"){
    const isId=id=>Number.isInteger(id)&&id>=0&&id<points.length;
    const ids=(list,n)=>Array.isArray(list)&&list.length===n&&new Set(list).size===n&&list.every(isId);
    if((faces!=null&&(!Array.isArray(faces)||faces.length>160||faces.some(p=>!p||p.length<3||p.length>32||!ids(p,p.length))))||
      (planes!=null&&(!Array.isArray(planes)||planes.length>2||planes.some(p=>!ids(p,3))))||
      (relations!=null&&(!Array.isArray(relations)||relations.length>points.length||new Set(relations.map(r=>r?.id)).size!==relations.length||
      relations.some(r=>!r||!isId(r.id)||![2,3].includes(r.deps?.length)||!ids(r.deps,r.deps.length)||r.deps.some(id=>id>=r.id))))||
      (solidName!=null&&!["cube","box","tetrahedron","pyramid","prism","frustum","cylinder","cone","sphere","axes"].includes(solidName)))throw Error("Ràng buộc hoặc mặt 3D không hợp lệ.");
    const resolved=points.map(p=>[...p]);
    for(const {id,deps} of [...(relations||[])].sort((a,b)=>a.id-b.id)){
      resolved[id]=[0,1,2].map(i=>deps.reduce((sum,dep)=>sum+resolved[dep][i],0)/deps.length);
    }
    return {points:resolved,edges,circles,...(faces&&{faces}),...(planes&&{planes}),...(relations&&{relations}),...(solidName&&{solidName})};
  }
  return { points, edges, circles };
}
