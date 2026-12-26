import {distance} from "./geometry.mjs";

const pts = (x,y)=>({x,y});
const subject=i=>i<26?String.fromCharCode(65+i):"P"+(i+1);
const xml=text=>String(text).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"})[c]);

export function svgDrawing(drawing, project, width, height) {
  const xmlns="http://www.w3.org/2000/svg";
  const points=drawing.points.map(project);
  const markup=(name,attributes,text="")=>`<${name} ${Object.entries(attributes).map(([k,v])=>`${k}="${v}"`).join(" ")}>${text}</${name}>`;
  const marks=drawing.metadata?[markup("metadata",{},xml(drawing.metadata))]:[];
  for(const [i,[a,b]] of drawing.edges.entries()){
    const style=drawing.edgeStyles?.[i];
    marks.push(markup("line",{x1:points[a][0],y1:points[a][1],x2:points[b][0],y2:points[b][1],stroke:style?.color||"#2563eb","stroke-width":2,...(style?.dashed&&{"stroke-dasharray":"6 5"})}));
  }
  for(const [i,[a,b]] of drawing.circles.entries()){
    const style=drawing.circleStyles?.[i];
    marks.push(markup("circle",{cx:points[a][0],cy:points[a][1],r:distance(points[a],points[b]),fill:"none",stroke:style?.color||"#2563eb","stroke-width":2,...(style?.dashed&&{"stroke-dasharray":"6 5"})}));
  }
  points.forEach(([x,y],i)=>{
    const name=drawing.pointNames?.[i]??subject(i),color=drawing.pointColors?.[i]||"#172033";
    if(!name)return;
    marks.push(markup("circle",{cx:x,cy:y,r:4,fill:color}));
    marks.push(markup("text",{x:x+7,y:y-5,fill:color,"font-size":13,"font-family":"sans-serif"},xml(name)));
  });
  return markup("svg",{xmlns,width:Math.round(width),height:Math.round(height),viewBox:`0 0 ${width} ${height}`},marks.join("\n"));
}

let exporter;
export async function tikzDrawing(drawing) {
  const load = path => import(/* @vite-ignore */ path);
  exporter ||= load("/math-space/olygeo/math-text.js")
    .then(()=>load("/math-space/olygeo/tikz-export.js"))
    .then(()=>window.TikzExport);
  let api;
  try { api=await exporter; }
  catch(error){exporter=null;throw error;}
  const scale=50;
  const px=drawing.points.map(([x,y])=>pts(x*scale,-y*scale));
  const stroke={stroke:"#000000",width:1.7,strokeOpacity:1,fill:null,fillOpacity:0};
  const style=n=>({...stroke,stroke:n?.color||stroke.stroke,...(n?.dashed&&{dash:true})});
  const points=px.flatMap((at,i)=>{
    const name=drawing.pointNames?.[i]??subject(i),color=drawing.pointColors?.[i]||"#000000";
    return name?[
      {type:"point",id:String(i),name,at,r:4,style:{...stroke,stroke:color,fill:color,fillOpacity:1}},
      {type:"label",pointId:String(i),text:name,at,color,auto:true,size:13}
    ]:[];
  });
  const lines=drawing.edges.map(([a,b],i)=>({type:"path",segs:[{c:"M",p:[px[a]]},{c:"L",p:[px[b]]}],style:style(drawing.edgeStyles?.[i])}));
  const circles=drawing.circles.map(([a,b],i)=>({type:"circle",center:px[a],r:distance([px[a].x,px[a].y],[px[b].x,px[b].y]),style:style(drawing.circleStyles?.[i])}));
  return api.build([...points,...lines,...circles],{scale,standalone:true});
}
