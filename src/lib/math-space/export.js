import {distance} from "./geometry.mjs";

const pts = (x,y)=>({x,y});
const subject=i=>i<26?String.fromCharCode(65+i):"P"+(i+1);

export function svgDrawing(drawing, project, width, height) {
  const xmlns="http://www.w3.org/2000/svg";
  const points=drawing.points.map(project);
  const markup=(name,attributes,text="")=>`<${name} ${Object.entries(attributes).map(([k,v])=>`${k}="${v}"`).join(" ")}>${text}</${name}>`;
  const marks=[];
  for(const [a,b] of drawing.edges){
    marks.push(markup("line",{x1:points[a][0],y1:points[a][1],x2:points[b][0],y2:points[b][1],stroke:"#2563eb","stroke-width":2}));
  }
  for(const [a,b] of drawing.circles){
    marks.push(markup("circle",{cx:points[a][0],cy:points[a][1],r:distance(points[a],points[b]),fill:"none",stroke:"#2563eb","stroke-width":2}));
  }
  points.forEach(([x,y],i)=>{
    marks.push(markup("circle",{cx:x,cy:y,r:4,fill:"#172033"}));
    marks.push(markup("text",{x:x+7,y:y-5,fill:"#172033","font-size":13,"font-family":"sans-serif"},subject(i)));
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
  const points=px.map((at,i)=>({type:"point",id:String(i),name:subject(i),at,r:4,style:{...stroke,fill:"#000000",fillOpacity:1}}));
  const lines=drawing.edges.map(([a,b])=>({type:"path",segs:[{c:"M",p:[px[a]]},{c:"L",p:[px[b]]}],style:stroke}));
  const circles=drawing.circles.map(([a,b])=>({type:"circle",center:px[a],r:distance([px[a].x,px[a].y],[px[b].x,px[b].y]),style:stroke}));
  return api.build([...points,...lines,...circles],{scale,standalone:true});
}
