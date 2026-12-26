const constants = { pi: Math.PI, e: Math.E };
const functions = {
  sin:Math.sin, cos:Math.cos, tan:Math.tan, sqrt:Math.sqrt, abs:Math.abs,
  ln:Math.log, log:Math.log10, exp:Math.exp
};

export function parseExpression(input) {
  const source = input.trim();
  if (!source || source.length>160) throw new Error("Nhập biểu thức dài tối đa 160 ký tự.");
  const tokens = source.match(/(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|[a-z]+|[+*/^()-]|[^\s]/gi) || [];
  let i=0;
  const take=t=>tokens[i]===t && (++i,true);
  const expect=t=>{if(!take(t))throw new Error(`Thiếu dấu “${t}”.`);};
  function atom() {
    if(take("(")){const value=sum();expect(")");return value;}
    const token=tokens[i++]?.toLowerCase();
    if(token==="x")return x=>x;
    if(Object.hasOwn(constants,token))return ()=>constants[token];
    if(Object.hasOwn(functions,token)) {
      expect("(");const arg=sum();expect(")");
      return x=>functions[token](arg(x));
    }
    if(token && /^\d|^\.\d/.test(token) && Number.isFinite(Number(token)))return ()=>Number(token);
    throw new Error(token?`Ký hiệu không hợp lệ “${token}”.`:"Biểu thức chưa hoàn chỉnh.");
  }
  function power(){
    const left=atom();
    if(!take("^"))return left;
    const right=unary();
    return x=>left(x)**right(x);
  }
  function unary(){
    if(take("+"))return unary();
    if(take("-")){const arg=unary();return x=>-arg(x);}
    return power();
  }
  function product(){
    let value=unary();
    while(tokens[i]==="*"||tokens[i]==="/"){
      const op=tokens[i++],left=value,right=unary();
      value=op==="*"?x=>left(x)*right(x):x=>left(x)/right(x);
    }
    return value;
  }
  function sum(){
    let value=product();
    while(tokens[i]==="+"||tokens[i]==="-"){
      const op=tokens[i++],left=value,right=product();
      value=op==="+"?x=>left(x)+right(x):x=>left(x)-right(x);
    }
    return value;
  }
  const value=sum();
  if(i!==tokens.length)throw new Error("Dùng dấu * khi nhân các biểu thức.");
  return value;
}

export function complex(left,right,op) {
  const [a,b]=left,[c,d]=right;
  if(op==="+")return [a+c,b+d];
  if(op==="-")return [a-c,b-d];
  if(op==="*")return [a*c-b*d,a*d+b*c];
  const divisor=c*c+d*d;
  if(!(divisor>0))return null;
  return [(a*c+b*d)/divisor,(b*c-a*d)/divisor];
}

export function normalizeExpression(text){
  return text.replace(/[−–]/g,"-").replace(/[×·]/g,"*").replace(/÷/g,"/")
    .replace(/π/g,"pi").replace(/²/g,"^2").replace(/³/g,"^3").replace(/√\s*\(/g,"sqrt(")
    .replace(/(\d),(?=\d)/g,"$1.").replace(/\btg\s*\(/gi,"tan(")
    .replace(/(\d|\))\s*(?=x\b|pi\b|\()/gi,"$1*");
}

export function approximateZeros(fn,min,max,steps=480){
  const out=[];
  const accept=x=>{
    if(Math.abs(fn(x))<1e-7&&!out.some(n=>Math.abs(n-x)<1e-4))out.push(x);
  };
  let a=min,fa=fn(a);
  accept(a);
  for(let i=1;i<=steps;i++){
    const b=min+(max-min)*i/steps,fb=fn(b);
    if(Math.abs(fb)<1e-9)accept(b);
    if(Number.isFinite(fa)&&Number.isFinite(fb)&&fa*fb<0){
      let left=a,right=b,sign=fa;
      for(let n=0;n<36;n++){
        const middle=(left+right)/2,f=fn(middle);
        if(f===0){left=right=middle;break;}
        if(f*sign>0){left=middle;sign=f;}else right=middle;
      }
      accept((left+right)/2);
    }
    a=b;fa=fb;
    if(out.length===12)break;
  }
  return out.sort((a,b)=>a-b);
}

export function mountAlgebra(root,signal,notify) {
  root.innerHTML=`
    <section class="ms-drawing">
      <form class="ms-fields" data-graph>
        <label>f₁(x) <input class="ms-input-wide" name="expression" value="x^2-2" maxlength="160" required></label>
        <label>f₂(x) <input class="ms-input-wide" name="second" maxlength="160" placeholder="Không bắt buộc"></label>
        <label>f₃(x) <input class="ms-input-wide" name="third" maxlength="160" placeholder="Không bắt buộc"></label>
        <label>x <input type="number" name="x" value="2" step="any" required></label>
        <button>Vẽ và tính tại x</button>
        <output aria-live="polite"></output>
      </form>
      <p class="ms-hint">Hỗ trợ π, x², √(x), tg(x), phép nhân × và số thập phân dùng dấu phẩy. Góc tính bằng radian.</p>
      <form class="ms-fields" data-conic>
        <label>Đường conic <select name="form"><option value="ellipse">Elip</option><option value="hyperbola">Hyperbol</option><option value="parabola">Parabol</option></select></label>
        <label><span data-axis-a>a</span> <input type="number" name="a" value="4" min="0.1" max="10" step="any" required></label>
        <label data-axis-b>b <input type="number" name="b" value="2" min="0.1" max="10" step="any" required></label>
        <button>Vẽ đường conic</button>
        <output aria-live="polite"></output>
      </form>
      <canvas aria-label="Đồ thị trên hệ tọa độ"></canvas>
      <details data-analysis><summary>Bảng giá trị, nghiệm và giao điểm</summary><div data-results></div><table data-values></table></details>
    </section>
    <form class="ms-fields" data-complex>
      <strong>Số phức</strong>
      ${["Phần thực z₁","Phần ảo z₁","Phần thực z₂","Phần ảo z₂"].map((label,i)=>`<label>${label}<input type="number" step="any" required value="${i===3?2:1}"></label>`).join("")}
      <label>Phép tính <select><option>+</option><option>-</option><option>*</option><option>/</option></select></label>
      <button>Tính số phức</button>
      <output aria-live="polite"></output>
    </form>`;
  const form=root.querySelector("[data-graph]"), canvas=root.querySelector("canvas"), ctx=canvas.getContext("2d");
  const conicForm=root.querySelector("[data-conic]"), conicOutput=conicForm.querySelector("output");
  const fmt=n=>Number.isFinite(n)?Number(n.toPrecision(8)).toLocaleString("vi-VN"):"Không xác định";
  let equations=[parseExpression(form.elements.expression.value)];
  let paths, plotVersion=0, conics;
  function draw(){
    const {width:w,height:h}=canvas.getBoundingClientRect();
    if(!w||!h)return;
    const ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const style=getComputedStyle(root), unit=Math.min(w,h)/20;
    const X=x=>w/2+x*unit,Y=y=>h/2-y*unit;
    ctx.fillStyle=style.getPropertyValue("--surface2").trim()||"#f3f6fa";
    ctx.fillRect(0,0,w,h);
    ctx.strokeStyle=style.getPropertyValue("--line").trim()||"#dce3ee";
    const xLimit=Math.floor(w/(2*unit)),yLimit=Math.floor(h/(2*unit));
    ctx.beginPath();
    for(let n=-xLimit;n<=xLimit;n++){ctx.moveTo(X(n),0);ctx.lineTo(X(n),h);}
    for(let n=-yLimit;n<=yLimit;n++){ctx.moveTo(0,Y(n));ctx.lineTo(w,Y(n));}
    ctx.stroke();
    ctx.strokeStyle=style.color;ctx.beginPath();ctx.moveTo(0,Y(0));ctx.lineTo(w,Y(0));ctx.moveTo(X(0),0);ctx.lineTo(X(0),h);ctx.stroke();
    ctx.fillStyle=style.color;ctx.font="13px system-ui";ctx.fillText("x",w-15,Y(0)-5);ctx.fillText("y",X(0)+5,15);
    ctx.strokeStyle=style.getPropertyValue("--blue-500").trim()||"#2f6fed";
    ctx.lineWidth=2;
    if(paths){
      ctx.beginPath();
      for(const [first,...rest] of paths){
        ctx.moveTo(X(first.x),Y(first.y));
        for(const point of rest)ctx.lineTo(X(point.x),Y(point.y));
      }
      ctx.stroke();
      return;
    }
    const inks=[style.getPropertyValue("--blue-500").trim()||"#2f6fed","#d96c56","#9272cc"];
    for(const [i,equation] of equations.entries()){
      ctx.beginPath();ctx.strokeStyle=inks[i];
      let previous=null;
      for(let n=0;n<=600;n++){
        const x=(n/600-.5)*w/unit, y=equation(x);
        if(!Number.isFinite(y)||Math.abs(y)>30){previous=null;continue;}
        if(previous===null||Math.abs(y-previous)>12)ctx.moveTo(X(x),Y(y));
        else ctx.lineTo(X(x),Y(y));
        previous=y;
      }
      ctx.stroke();
    }
  }
  function analysis(x){
    const results=root.querySelector("[data-results]"),table=root.querySelector("[data-values]");
    const label=i=>`f${i+1}`;
    const line=text=>{const el=document.createElement("p");el.textContent=text;return el;};
    const lines=[line("Tìm gần đúng trên [−10, 10]. Phép dò có thể bỏ sót nghiệm tiếp xúc.")];
    const zeros=(fn,i,j)=>{
      const zerosEverywhere=[-9.13,-3.71,0,1.29,7.11].every(k=>fn(k)===0);
      const list=zerosEverywhere?[]:approximateZeros(fn,-10,10);
      const prefix=j==null?`Nghiệm ${label(i)}`:`Giao điểm ${label(i)} và ${label(j)}`;
      if(zerosEverywhere)return line(prefix+": biểu thức bằng 0 tại các điểm thử.");
      return line(prefix+": "+(list.map(k=>j==null?fmt(k):`(${fmt(k)}; ${fmt(equations[i](k))})`).join(", ")||"chưa tìm thấy"));
    };
    equations.forEach((fn,i)=>{
      lines.push(zeros(fn,i));
      equations.slice(i+1).forEach((other,k)=>lines.push(zeros(x=>fn(x)-other(x),i,i+k+1)));
    });
    results.replaceChildren(...lines);
    table.replaceChildren();
    const header=table.insertRow();
    ["x",...equations.map((_,i)=>label(i))].forEach(text=>{
      const th=document.createElement("th");th.scope="col";th.textContent=text;header.append(th);
    });
    for(let k=-2;k<=2;k++){
      const at=x+k,row=table.insertRow();
      [at,...equations.map(fn=>fn(at))].forEach(n=>{row.insertCell().textContent=fmt(n);});
    }
  }
  function evaluate(){
    try{
      equations=["expression","second","third"].map(key=>form.elements[key].value.trim()).filter(Boolean).map(value=>parseExpression(normalizeExpression(value)));
      plotVersion++;paths=null;conicOutput.textContent="";
      const x=form.elements.x.valueAsNumber;
      form.querySelector("output").textContent=equations.map((fn,i)=>`f${equations.length>1?i+1:""}(${fmt(x)}) = ${fmt(fn(x))}`).join(" · ");
      analysis(x);
      notify("");draw();
    }catch(error){form.querySelector("output").textContent="";notify(error.message);}
  }
  form.addEventListener("submit",event=>{event.preventDefault();evaluate();},{signal});
  conicForm.elements.form.addEventListener("change",()=>{
    const parabola=conicForm.elements.form.value==="parabola";
    conicForm.querySelector("[data-axis-a]").textContent=parabola?"p":"a";
    conicForm.querySelector("[data-axis-b]").hidden=parabola;
    conicForm.elements.b.disabled=parabola;
  },{signal});
  conicForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const version=++plotVersion;
    const type=conicForm.elements.form.value,a=conicForm.elements.a.valueAsNumber,b=conicForm.elements.b.valueAsNumber;
    if(type==="ellipse"&&b>a){notify("Với elip, bán trục a phải lớn hơn hoặc bằng b.");return;}
    try{
      const url="/math-space/olygeo/conics.js";
      conics ||= import(/* @vite-ignore */ url).then(()=>window.Conics).catch(error=>{conics=null;throw error;});
      const engine=await conics;
      if(signal.aborted||version!==plotVersion)return;
      const curve={form:type,c:{x:0,y:0},u:{x:1,y:0},v:{x:0,y:1},major:a,minor:b,p:a};
      paths=engine.sample(curve,15);
      root.querySelector("[data-analysis]").open=false;
      form.querySelector("output").textContent="";
      const xTerm=`x²/${fmt(a**2)}`,yTerm=`y²/${fmt(b**2)}`;
      conicOutput.textContent=type==="parabola"?`y² = ${fmt(4*a)}x`:`${xTerm} ${type==="ellipse"?"+":"−"} ${yTerm} = 1`;
      notify("");draw();
    }catch{
      if(!signal.aborted&&version===plotVersion)notify("Không tải được công cụ đường conic.");
    }
  },{signal});
  const complexForm=root.querySelector("[data-complex]");
  complexForm.addEventListener("submit",event=>{
    event.preventDefault();
    const fields=[...complexForm.querySelectorAll("input")].map(input=>input.valueAsNumber);
    const result=complex(fields.slice(0,2), fields.slice(2),complexForm.querySelector("select").value);
    complexForm.querySelector("output").textContent=result?`${fmt(result[0])} ${result[1]<0?"−":"+"} ${fmt(Math.abs(result[1]))}i`:"Không xác định.";
  },{signal});
  const resize=new ResizeObserver(draw);resize.observe(canvas);
  const theme=new MutationObserver(draw);theme.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme","data-palette"]});
  signal.addEventListener("abort",()=>{resize.disconnect();theme.disconnect();},{once:true});
  evaluate();
}
