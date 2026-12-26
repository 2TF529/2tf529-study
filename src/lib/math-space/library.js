import scriptUrl from "mathjax/es5/tex-svg.js?url";

const fold = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/đ/g,"d");
const pageSize = 18;
let mathReady;
function mathEngine() {
  if (mathReady) return mathReady;
  window.MathJax = {
    tex: {
      inlineMath:[["$","$"],["\\(","\\)"]],
      displayMath:[["$$","$$"],["\\[","\\]"]],
      packages:{"[-]":["require","autoload"]},
      processEscapes:true
    },
    svg:{fontCache:"local"},
    startup:{typeset:false}
  };
  mathReady = new Promise((resolve,reject)=>{
    const script=document.createElement("script");
    script.src=scriptUrl;
    script.onload=()=>window.MathJax.startup.promise.then(()=>resolve(window.MathJax),reject);
    script.onerror=()=>{script.remove();mathReady=null;reject(new Error("Không tải được bộ hiển thị công thức."));};
    document.head.append(script);
  });
  return mathReady;
}

async function data(name, signal) {
  const result=await fetch(`/math-space/data/${name}.json`,{signal});
  if(!result.ok) throw new Error("Không tải được dữ liệu bài tập.");
  return result.json();
}

export async function mountLibrary(root, signal, notify, openWorkspace) {
  const {items,tags,competitions={}}=await data("catalog",signal);
  if(signal.aborted)return;
  root.innerHTML=`
    <section aria-label="Thư viện hình học">
      <div class="ms-fields">
        <label>Tìm bài <input type="search" data-search class="ms-input-wide" placeholder="Tên bài, tác giả, kỳ thi…"></label>
        <label>Chủ đề <select data-tag><option value="">Tất cả</option></select></label>
        <label>Năm <select data-year><option value="">Tất cả</option></select></label>
      </div>
      <p data-count role="status"></p>
      <ol data-results></ol>
      <div class="ms-actions" aria-label="Phân trang">
        <button type="button" data-prev>Trang trước</button>
        <span class="ms-page-status" data-page></span>
        <button type="button" data-next>Trang sau</button>
      </div>
      <article class="ms-exercise" tabindex="-1" data-problem hidden></article>
      <p class="math-note">Nguồn thư viện: Math Space (tên trước đây là olyGeo). Tên tác giả và thông tin kỳ thi được giữ theo nguồn.</p>
    </section>`;
  const qs=key=>root.querySelector(`[data-${key}]`);
  const tagLabels=new Map(tags.map(tag=>[tag.id,tag.nameVi||tag.nameEn||tag.id]));
  const tagNames=ids=>ids.map(id=>tagLabels.get(id)||id).join(", ");
  const competitionName=id=>competitions[id]||id;
  const terms=items.map(item=>fold([item[0],item[1],item[2],item[5],tagNames(item[3]),...(item[7]||[]).map(competitionName)].join(" ")));
  for (const tag of tags) qs("tag").add(new Option(tagLabels.get(tag.id),tag.id));
  for (const y of [...new Set(items.flatMap(item=>item[4]))].sort((a,b)=>b-a)) qs("year").add(new Option(y,y));
  qs("year").add(new Option("Không ghi năm","unknown"));

  let page=0, matches=items, request;
  const cache=new Map();

  async function open(item) {
    request?.abort();
    const controller=new AbortController();
    request=controller;
    const local=controller.signal;
    const slot=qs("problem");
    slot.hidden=false;
    slot.textContent="Đang mở bài…";
    slot.focus();
    try {
      const key=item[6];
      const group=cache.get(key)||await data("problems-"+key,local);
      if(local.aborted)return;
      cache.delete(key);
      cache.set(key,group);
      if(cache.size>4)cache.delete(cache.keys().next().value);
      const exercise=group.find(entry=>entry.id===item[0]);
      if(!exercise) throw new Error("Không tìm thấy bài trong gói đã tải.");
      const header=document.createElement("h2");
      header.textContent=exercise.title||item[0];
      const details=document.createElement("p");
      const appearances=exercise.appearances.map(a=>[a.competitionId&&competitionName(a.competitionId),a.year,a.round,a.number].filter(Boolean).join(" · "));
      details.textContent=[exercise.author?"Tác giả: "+exercise.author:"",...appearances,tagNames(item[3])].filter(Boolean).join(" | ");
      const statement=document.createElement("div"),button=document.createElement("button");
      statement.className="ms-statement";
      statement.lang=exercise.statementLanguage||"en";
      statement.textContent=exercise.statement;
      button.type="button";
      button.textContent="Mở đề cạnh canvas";
      button.disabled=true;
      button.addEventListener("click",()=>{
        const copy=document.createElement("article");
        copy.className="ms-exercise";
        copy.dataset.exerciseId=exercise.id;
        copy.append(header,details,statement);
        openWorkspace(copy);
      },{signal});
      slot.replaceChildren(header,details,button,statement);
      if (/\$|\\[([]/.test(exercise.statement)) {
        const engine=await mathEngine();
        if(!local.aborted) await engine.typesetPromise([statement]);
      }
      button.disabled=false;
    } catch(error) {
      if(local.aborted)return;
      if(slot.children.length){notify(error.message);const button=slot.querySelector("button");if(button)button.disabled=false;}
      else slot.textContent=error.message;
    }
  }

  function list() {
    const count=Math.max(1,Math.ceil(matches.length/pageSize));
    qs("count").textContent=`${matches.length.toLocaleString("vi-VN")} bài`;
    qs("page").textContent=`Trang ${page+1}/${count}`;
    qs("prev").disabled=page===0;
    qs("next").disabled=page+1>=count;
    const fragment=document.createDocumentFragment();
    for(const item of matches.slice(page*pageSize,(page+1)*pageSize)){
      const row=document.createElement("li"),button=document.createElement("button"),details=document.createElement("div");
      button.type="button";
      button.textContent=item[1]||item[5]||item[0];
      details.className="ms-hint";
      details.textContent=[item[2],item[4].join(", "),tagNames(item[3])].filter(Boolean).join(" · ");
      button.addEventListener("click",()=>open(item));
      row.append(button,details);fragment.append(row);
    }
    qs("results").start=page*pageSize+1;
    qs("results").replaceChildren(fragment);
  }
  function filter() {
    const query=fold(qs("search").value.trim()),tag=qs("tag").value,year=qs("year").value;
    matches=items.filter((item,i)=>(!tag||item[3].includes(tag))
      && (!year||(year==="unknown"?!item[4].length:item[4].includes(Number(year))))
      && (!query||terms[i].includes(query)));
    page=0;list();
  }
  qs("search").addEventListener("input",filter,{signal});
  for(const name of ["tag","year"]) qs(name).addEventListener("change",filter,{signal});
  qs("prev").addEventListener("click",()=>{page--;list();},{signal});
  qs("next").addEventListener("click",()=>{page++;list();},{signal});
  signal.addEventListener("abort",()=>{request?.abort();cache.clear();},{once:true});
  list();
}
