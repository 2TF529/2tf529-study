const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function sample(points,count=12){
  if(!points.length)return [];
  const cumulative=[0];
  for(let i=1;i<points.length;i++)cumulative.push(cumulative[i-1]+dist(points[i-1],points[i]));
  const total=cumulative.at(-1);
  if(!total)return Array.from({length:count},()=>points[0]);
  let j=1;
  return Array.from({length:count},(_,i)=>{
    const at=total*i/(count-1);
    while(j<cumulative.length-1&&cumulative[j]<at)j++;
    const t=(at-cumulative[j-1])/(cumulative[j]-cumulative[j-1]||1);
    return [0,1].map(k=>points[j-1][k]+t*(points[j][k]-points[j-1][k]));
  });
}
export function normalize(strokes){
  const ps=strokes.flat();if(!ps.length)return [];
  const [xs,ys]=[0,1].map(i=>ps.map(p=>p[i]));
  const x0=Math.min(...xs),y0=Math.min(...ys),size=Math.max(Math.max(...xs)-x0,Math.max(...ys)-y0,1e-6);
  return strokes.map(stroke=>sample(stroke.map(([x,y])=>[(x-x0)/size,(y-y0)/size])));
}
const loss=(a,b)=>a.reduce((n,p,i)=>n+dist(p,b[i]),0)/a.length;

export function orderedScore(input,target){
  if(!input.length||input.length!==target.length)return null;
  const a=normalize(input),b=normalize(target);
  return a.map((stroke,i)=>loss(stroke,b[i]));
}

// Minimum-cost assignment. Dummy rows and columns price unmatched strokes separately.
export function minAssignment(cost){
  const n=cost.length,u=Array(n+1).fill(0),v=Array(n+1).fill(0);
  const p=Array(n+1).fill(0),came=Array(n+1).fill(0);
  for(let i=1;i<=n;i++){
    p[0]=i;
    const best=Array(n+1).fill(Infinity),used=Array(n+1).fill(false);
    let j=0;
    do{
      used[j]=true;
      let delta=Infinity,next=0;
      for(let k=1;k<=n;k++)if(!used[k]){
        const extra=cost[p[j]-1][k-1]-u[p[j]]-v[k];
        if(extra<best[k]){best[k]=extra;came[k]=j;}
        if(best[k]<delta){delta=best[k];next=k;}
      }
      for(let k=0;k<=n;k++){if(used[k]){u[p[k]]+=delta;v[k]-=delta;}else best[k]-=delta;}
      j=next;
    }while(p[j]!==0);
    do{const prior=came[j];p[j]=p[prior];j=prior;}while(j);
  }
  return -v[0];
}
export function recognize(input,candidates){
  if(!input.length)return [];
  const a=normalize(input);
  const ranked=[];
  for(const item of candidates){
    if(!item.strokes.length||Math.abs(input.length-item.strokes.length)>2)continue;
    const b=normalize(item.strokes),n=Math.max(a.length,b.length);
    const square=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>!a[i]||!b[j]? .48 :
      Math.min(loss(a[i],b[j]),loss([...a[i]].reverse(),b[j]))));
    ranked.push({glyph:item.glyph,loss:minAssignment(square)/n});
  }
  return ranked.sort((a,b)=>a.loss-b.loss);
}

