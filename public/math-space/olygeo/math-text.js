/* Mixed prose and TeX, rendered as self-contained SVG. */
(function(root){'use strict';
function segments(source){
 const result=[];let text='',i=0;
 const push=()=>{if(text){result.push({kind:'text',text});text='';}};
 const escaped=index=>{let n=0;while(index>0&&source[--index]==='\\')n++;return n%2===1;};
 while(i<source.length){
  if(source[i]==='\\'&&source[i+1]==='$'&&!escaped(i)){text+='$';i+=2;continue;}
  if(escaped(i)){text+=source[i++];continue;}
  let open=null,close=null,display=false;
  if(source.startsWith('$$',i)){open=close='$$';display=true;}
  else if(source.startsWith('\\[',i)){open='\\[';close='\\]';display=true;}
  else if(source.startsWith('\\(',i)){open='\\(';close='\\)';}
  else if(source[i]==='$'){open=close='$';}
  if(!open){text+=source[i++];continue;}
  let end=i+open.length;
  while(true){end=source.indexOf(close,end);if(end<0)break;if(!escaped(end)&&!(close==='$'&&(source[end-1]==='$'||source[end+1]==='$')))break;end+=close.length;}
  if(end<0){if(open==='$'){text+='$';i++;continue;}throw Error('Close the '+open+' math delimiter.');}
  const math=source.slice(i+open.length,end);if(!math.trim())throw Error('Enter a formula between the math delimiters.');
  push();result.push({kind:'math',text:math,display});i=end+close.length;
 }
 push();return result;
}
function hasMath(source){try{return segments(source).some(s=>s.kind==='math');}catch{return source.includes('$$')||source.includes('\\(')||source.includes('\\[');}}
async function render(source,{fontFamily='Arial',bold=false,italic=false,wrapWidth=null}={},getMath){const ns='http://www.w3.org/2000/svg',node=(tag,attrs={})=>{const n=document.createElementNS(ns,tag);for(const[k,v]of Object.entries(attrs))n.setAttribute(k,v);return n;},parts=segments(source),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),font=(italic?'italic ':'normal ')+(bold?'700 ':'400 ')+'22px '+(fontFamily==='monospace'?'monospace':JSON.stringify(fontFamily)+',sans-serif');ctx.font=font;const rows=[];let row={items:[],width:0,ascent:23,descent:7.8};const flush=()=>{rows.push(row);row={items:[],width:0,ascent:23,descent:7.8};},add=item=>{if(wrapWidth&&row.items.length&&row.width+item.width>wrapWidth)flush();item.x=row.width;row.items.push(item);row.width+=item.width;row.ascent=Math.max(row.ascent,item.ascent);row.descent=Math.max(row.descent,item.descent);};
for(const part of parts){if(part.kind==='math'){const result=await getMath(part.text),box=result.svg.getAttribute('viewBox').trim().split(/\s+/).map(Number),ascent=Math.max(0,-box[1]*result.width/box[2]);if(part.display&&row.items.length)flush();add({kind:'math',result,width:result.width,ascent,descent:Math.max(0,result.height-ascent),display:part.display});if(part.display)flush();}else for(const word of part.text.match(/\n|[^\S\n]+|[^\s]+/gu)||[]){if(word==='\n'){flush();continue;}if(!row.items.length&&!word.trim())continue;const width=ctx.measureText(word).width;if(wrapWidth&&width>wrapWidth){for(const char of word)add({kind:'text',text:char,width:ctx.measureText(char).width,ascent:23,descent:7.8});}else add({kind:'text',text:word,width,ascent:23,descent:7.8});}}
if(row.items.length||!rows.length)flush();const width=Math.max(4,wrapWidth||Math.max(...rows.map(r=>r.width))+4),height=Math.max(4,rows.reduce((h,r)=>h+Math.max(30.8,r.ascent+r.descent+4),0)),svg=node('svg',{xmlns:ns,viewBox:`0 0 ${width} ${height}`,preserveAspectRatio:'xMinYMin meet','aria-label':source});let y=0;for(const r of rows){for(const item of r.items){const x=item.display?Math.max(0,(width-item.width)/2):item.x;if(item.kind==='math'){const child=item.result.svg.cloneNode(true);child.setAttribute('x',x);child.setAttribute('y',y+r.ascent-item.ascent);child.setAttribute('width',item.result.width);child.setAttribute('height',item.result.height);svg.append(child);}else{const t=node('text',{x,y:y+r.ascent,fill:'currentColor',style:'font:'+font+';white-space:pre'});t.textContent=item.text;svg.append(t);}}y+=Math.max(30.8,r.ascent+r.descent+4);}return{svg,width,height};}
function renderStatement(element, text, layoutMath) {
 element.textContent = text;
 let parts;
 try { parts = segments(text); } catch { return; }
 const content = document.createDocumentFragment();
 let paragraph = null;
 function addInline(node) {
  if (!paragraph) {
   paragraph = document.createElement('p');
   content.append(paragraph);
  }
  paragraph.append(node);
 }
 for (const part of parts) {
  if (part.kind === 'text') {
   for (const piece of part.text.split(/(\n[^\S\n]*\n(?:[^\S\n]*\n)*)/)) {
    if (piece.startsWith('\n') && piece.trim() === '') paragraph = null;
    else if (piece.trim() || (paragraph && piece)) addInline(document.createTextNode(piece));
   }
   continue;
  }
  const wrapper = document.createElement(part.display ? 'div' : 'span');
  wrapper.className = part.display ? 'library-math-display' : 'library-math-inline';
  wrapper.textContent = part.text;
  if (part.display) {
   content.append(wrapper);
   paragraph = null;
  } else addInline(wrapper);
  layoutMath(part.text, true, {mathDisplay: part.display}).then(({svg}) => {
   if (!wrapper.isConnected) return;
   const formula = svg.cloneNode(true);
   const [, top, width, height] = svg.getAttribute('viewBox').trim().split(/\s+/).map(Number);
   formula.setAttribute('role', 'img');
   formula.style.width = width / 1000 + 'em';
   if (!part.display) formula.style.verticalAlign = -(top + height) / 1000 + 'em';
   wrapper.replaceChildren(formula);
  }).catch(() => {});
 }
 element.replaceChildren(content);
}
const api={segments,hasMath,render,renderStatement};if(typeof module!=='undefined')module.exports=api;else root.MathText=api;
})(typeof window!=='undefined'?window:globalThis);
