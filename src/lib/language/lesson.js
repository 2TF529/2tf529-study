import {displayDate,fold,searchText,reviewList,shuffled,parseWords,wordKey,validateWord,encodeWords} from "./engine.mjs";
import {bar,button,field,node,section,select,saveFile} from "./ui.js";
import {romaji} from "./foundation.js";

export function checkQuestion(ctx,question,kind){
  const {signal}=ctx;
  const form=node("form",null,{class:"nx-fields"});
  const id=Math.random().toString(36).slice(2);
  form.append(node("p",question.prompt));
  for(const option of shuffled(question.choices)){
    const radio=node("input",null,{type:"radio",name:id,value:option,required:true});
    const label=node("label");label.append(radio," "+option);form.append(label);
  }
  const out=node("p",null,{role:"status"}),submit=node("button","Kiểm tra",{type:"submit"});
  form.append(submit,out);
  form.addEventListener("submit",e=>{
    e.preventDefault();const answer=new FormData(form).get(id);
    if(!answer)return;
    const right=answer===question.answer;
    out.textContent=right?"Chính xác.":"Đáp án: "+question.answer;
    for(const input of form.querySelectorAll("input"))input.disabled=true;
    submit.disabled=true;
    ctx.skill(kind);
  },{signal});
  return form;
}

export function words(ctx){
  const {panel,lesson,signal,say}=ctx;
  const out=section();
  const available=new Set(lesson.words.map(w=>w.id));
  const buttons=bar(button("Flashcard",()=>cards(ctx,pick(),out),signal),button("Luyện tập",()=>quiz(ctx,pick(),out),signal),button("Ghép cặp",()=>pairGame(ctx,pick(),out),signal));
  const pick=()=>lesson.words.filter(w=>available.has(w.id));
  const items=section(...lesson.words.map(word=>{
    const article=node("article"),left=node("div");
    left.append(node("strong",word.term,{class:"nx-term",lang:ctx.course.lang}),node("p",[word.reading,word.pos,word.vi].filter(Boolean).join(" · ")));
    const box=node("div",null,{class:"nx-row"});
    const checked=node("input",null,{type:"checkbox",checked:true,"aria-label":"Chọn "+word.term});
    checked.addEventListener("change",()=>checked.checked?available.add(word.id):available.delete(word.id),{signal});
    box.append(left,checked);
    article.append(box,node("p",word.example,{lang:ctx.course.lang}),node("p",word.exampleVi,{class:"nx-muted"}),
      bar(button("Nghe",()=>say(word.term),signal),button("Lưu sổ tay",()=>ctx.addNote(word),signal),
        button("Khó",()=>ctx.hard(word),signal)));
    return article;
  }));
  panel.replaceChildren(node("h3","Từ vựng · "+lesson.title),buttons,out,items);
}

export function grammar(ctx){
  const {panel,lesson}=ctx;
  panel.replaceChildren(node("h3","Ngữ pháp · "+lesson.title),section(...lesson.grammar.map(row=>{
    const article=node("article");
    article.append(node("h3",row.pattern,{lang:ctx.course.lang}),node("p",row.usage),node("p",row.example,{lang:ctx.course.lang}),
      node("p",row.vi,{class:"nx-muted"}),checkQuestion(ctx,row,"grammar"));
    return article;
  })));
}

export function reading(ctx){
  const {panel,lesson,signal}=ctx;
  const title=node("h3","Đọc hiểu · "+lesson.title);
  if(!lesson.reading){panel.replaceChildren(title,node("p","Bài này chưa có đoạn đọc đã biên soạn. Chọn chủ đề mở đầu để luyện với đoạn đọc có câu hỏi."));return;}
  const article=node("div",null,{class:"nx-read"});
  article.append(node("h3",lesson.reading.title,{lang:ctx.course.lang}));
  for(const [original,vi] of lesson.reading.sentences){
    const line=node("div"),translation=node("p",vi,{class:"nx-muted",hidden:true});
    line.append(node("p",original,{lang:ctx.course.lang}),bar(button("Nghe câu",()=>ctx.say(original),signal),
      button("Hiện / ẩn bản dịch",()=>{translation.hidden=!translation.hidden;},signal),
      button("Lưu câu",()=>ctx.addNote({term:original,vi}),signal)),translation);
    article.append(line);
  }
  article.append(checkQuestion(ctx,lesson.reading,"reading"));
  panel.replaceChildren(title,section(article));
}

function cards(ctx,words,root){
  const {signal,say,notice}=ctx;
  const cardAbort=new AbortController(), own=cardAbort.signal;
  signal.addEventListener("abort",()=>cardAbort.abort(),{once:true});
  const previous=cardMounts.get(root);
  previous?.abort();
  cardMounts.set(root,cardAbort);
  if(!words.length){root.replaceChildren(node("p","Chưa có thẻ được chọn."));return;}
  const origin=select([["forward","Ngôn ngữ gốc → tiếng Việt"],["back","Tiếng Việt → ngôn ngữ gốc"]],"forward","Chiều học");
  const type=select([["free","Ôn tự do"],["new","Thẻ mới"],["due","Đến hạn"]],"free","Kiểu ôn");
  const read=node("input",null,{type:"checkbox",checked:true});
  const auto=node("input",null,{type:"checkbox"});
  let index=Math.min(ctx.getState().resume[ctx.lesson.id]||0,words.length-1),flipped=false,pool=[...words],playing=[...pool];
  const stat=node("p",null,{role:"status"}),face=button("",()=>{flipped=!flipped;draw();},own,{class:"nx-cardface","aria-label":"Lật thẻ"});
  const rates=bar(...[["again","Ôn lại"],["hard","Khó"],["good","Nhớ"],["easy","Dễ"]].map(([choice,label])=>button(label,async()=>{
    const word=playing[index];if(!word)return;
    try{await ctx.rate(word,choice);}catch(error){notice(error.message);return;}
    if(own.aborted)return;
    if(type.value==="free")advance(1);
    else{
      playing.splice(index,1);index=Math.min(index,Math.max(0,playing.length-1));flipped=false;draw();
    }
  },own)));
  const advance=(direction)=>{
    if(!playing.length)return;
    index=(index+direction+playing.length)%playing.length;flipped=false;draw();
    if(type.value==="free")ctx.resume(index);
    if(auto.checked)say(playing[index].term);
  };
  function draw(){
    const word=playing[index];
    if(!word){stat.textContent=type.value==="due"?"Đã ôn hết thẻ đến hạn.":"Đã học hết thẻ mới.";face.hidden=true;rates.hidden=true;return;}
    const isOriginal=(origin.value==="forward")!==flipped;
    face.hidden=rates.hidden=false;
    face.lang=isOriginal?ctx.course.lang:"vi";
    face.replaceChildren(node("span",isOriginal?word.term:word.vi));
    if(isOriginal&&read.checked&&word.reading)face.append(node("div",word.reading,{class:"nx-muted"}));
    stat.textContent=`${index+1} / ${playing.length} · Space lật thẻ, ← → chuyển thẻ`;
    face.setAttribute("aria-pressed",String(flipped));
  }
  function reset(){
    const ids=reviewList(pool.map(w=>w.id),ctx.getState().review,type.value);
    const included=new Set(ids);playing=pool.filter(w=>included.has(w.id));index=0;flipped=false;draw();
  }
  type.addEventListener("change",reset,{signal:own});
  origin.addEventListener("change",draw,{signal:own});read.addEventListener("change",draw,{signal:own});
  const shell=section(bar(origin,type,field("Phiên âm",read),field("Tự phát âm",auto),button("Xáo trộn",()=>{pool=shuffled(pool);reset();},own)),face,stat,
    bar(button("← Thẻ trước",()=>advance(-1),own),button("Thẻ sau →",()=>advance(1),own),button("Nghe",()=>playing[index]&&say(playing[index].term),own)),rates);
  shell.addEventListener("keydown",e=>{
    if(e.key==="ArrowRight"||e.key==="ArrowLeft"){if(e.target.tagName==="SELECT")return;e.preventDefault();advance(e.key==="ArrowRight"?1:-1);}
  },{signal:own});
  root.replaceChildren(shell);draw();
}
const cardMounts=new WeakMap();

function quiz(ctx,words,root){
  cardMounts.get(root)?.abort();
  if(!words.length){root.replaceChildren(node("p","Chọn ít nhất một từ."));return;}
  const {signal}=ctx;
  const mode=select([["choice","Trắc nghiệm nghĩa"],["type","Gõ từ hoặc phiên âm"],["listen","Nghe chọn đáp án"],
    ["dictation","Nghe chép chính tả"],["arrange","Sắp xếp câu"]],"choice","Kiểu luyện");
  const run=button("Bắt đầu",start,signal),body=section();
  let list=[],position=0,correct=0,streak=0,startTime=0;
  function start(){list=shuffled(words);position=0;correct=0;streak=0;startTime=performance.now();next();}
  mode.addEventListener("change",start,{signal});
  function next(){
    const word=list[position];
    if(!word){body.replaceChildren(node("p",`Đúng ${correct}/${list.length} · ${Math.round((performance.now()-startTime)/1000)} giây. Lịch SRS giữ theo lựa chọn ôn thẻ riêng.`));return;}
    const listening=["listen","dictation"].includes(mode.value);
    const prompt=node("h3",listening?"Nghe rồi trả lời":mode.value==="type"?word.vi:mode.value==="arrange"?word.exampleVi:word.term);
    const out=node("p",null,{role:"status"}),response=node("form",null,{class:"nx-fields"});
    const check=node("button","Kiểm tra",{type:"submit"});
    let expected,chosen=[];
    const enter=node("input",null,{name:"answer",maxlength:220,required:true,"aria-label":"Câu trả lời"});
    if(["choice","listen"].includes(mode.value)){
      expected=mode.value==="listen"?word.term:word.vi;
      const candidates=[...new Set(shuffled(words.filter(w=>w.id!==word.id)).map(w=>mode.value==="listen"?w.term:w.vi))].filter(x=>x!==expected).slice(0,3);
      if(!candidates.length){
        response.append(enter);
      }else for(const option of shuffled([expected,...candidates])){
        const control=node("input",null,{type:"radio",name:"answer",value:option,required:true}),label=node("label");
        label.append(control," "+option);response.append(label);
      }
    }else if(mode.value==="arrange"){
      expected=word.example;
      const tokens=ctx.code==="ko"?word.example.split(/\s+/):[...word.example];
      const picked=node("p",null,{"aria-live":"polite"});
      const controls=bar(...shuffled(tokens.map((value,index)=>[value,index])).map(([token])=>button(token,e=>{
        chosen.push(token);e.currentTarget.disabled=true;picked.textContent=chosen.join(ctx.code==="ko"?" ":"");
      },signal)));
      response.append(picked,controls,button("Làm lại câu",()=>{chosen=[];picked.textContent="";for(const item of controls.children)item.disabled=false;},signal));
    }else{expected=word.term;response.append(enter);}
    response.append(check,out);
    response.addEventListener("submit",e=>{
      e.preventDefault();if(check.disabled)return;
      const given=mode.value==="arrange"?chosen.join(ctx.code==="ko"?" ":""):new FormData(response).get("answer");
      if(!given)return;
      const right=fold(given)===fold(expected)||mode.value==="type"&&word.reading&&
        (searchText(given)===searchText(word.reading)||ctx.code==="ja"&&fold(given)===fold(romaji(word.reading)));
      if(right){correct++;streak++;}else{streak=0;ctx.hard(word);}
      out.textContent=right?`Đúng · Chuỗi ${streak}`:"Đáp án: "+expected;
      check.disabled=true;ctx.skill("vocab");
      response.append(button("Câu tiếp",()=>{position++;next();},signal));
    },{signal});
    body.replaceChildren(prompt,...(listening?[button("Nghe từ",()=>ctx.say(word.term),signal)]:[]),response);
  }
  root.replaceChildren(section(bar(mode,run),body));start();
}

function pairGame(ctx,words,root){
  cardMounts.get(root)?.abort();
  const list=shuffled(words).slice(0,6),signal=ctx.signal;
  const feedback=node("p",null,{role:"status"});
  if(list.length<2){root.replaceChildren(node("p","Chọn ít nhất hai từ để ghép cặp."));return;}
  let selected=null,paired=0;
  const terms=bar(...list.map(word=>button(word.term,e=>{
    selected={word,button:e.currentTarget};feedback.textContent="Chọn nghĩa của "+word.term+".";
  },signal)));
  const def=bar(...shuffled(list).map(word=>button(word.vi,e=>{
    if(!selected){feedback.textContent="Chọn từ trước.";return;}
    if(selected.word.id!==word.id){feedback.textContent="Cặp này chưa đúng.";return;}
    selected.button.disabled=e.currentTarget.disabled=true;selected=null;paired++;ctx.skill("vocab");
    feedback.textContent=paired===list.length?"Đã ghép hết các cặp.":`Đúng ${paired}/${list.length} cặp.`;
  },signal)));
  root.replaceChildren(section(node("h3","Ghép từ với nghĩa"),terms,def,feedback));
}
 
export async function dictionary(ctx){
  const {panel,code,load,signal,notice,lesson,go}=ctx;
  const title=node("h3","Từ điển · "+ctx.course.language);
  const query=node("input",null,{type:"search",placeholder:code==="ja"?"Chữ, kana, romaji hoặc nghĩa…":code==="zh"?"Giản thể, phồn thể, pinyin…":"Hanja, âm Hàn hoặc Hán Việt…","aria-label":"Tra từ"});
  const scope=select([["all","Tất cả"],["lesson","Từ trong bài"],["characters",code==="ko"?"Hanja":"Chữ viết"]],"all","Phạm vi tra");
  const pos=select([["","Mọi từ loại"],...[...new Set(lesson.words.map(w=>w.pos))].map(x=>[x,x])],"","Từ loại");
  const radical=select([["","Mọi bộ thủ"]],"","Bộ thủ");
  const source=node("p",null,{class:"nx-muted"});
  const result=section(),status=node("output"),prev=button("Trang trước",()=>{page--;render();},signal),next=button("Trang sau",()=>{page++;render();},signal);
  let page=0,timer,entries=[],index=[],radicals=[];
  const local=lesson.words.map(word=>({...word,g:word.term,local:true}));
  function render(){
    const q=searchText(query.value),kind=scope.value,rad=Number(radical.value)||0;
    const ids=[];
    for(let i=0;i<index.length;i++){
      const e=entries[i];
      if(index[i].includes(q)&&(kind!=="lesson"||e.local)&&(kind!=="characters"||!e.local)&&(!pos.value||e.pos===pos.value)&&(!rad||e.b===rad))ids.push(i);
    }
    const pageCount=Math.max(1,Math.ceil(ids.length/24));page=Math.min(Math.max(0,page),pageCount-1);
    status.textContent=`${ids.length.toLocaleString("vi-VN")} kết quả · Trang ${page+1}/${pageCount}`;
    prev.disabled=page===0;next.disabled=page>=pageCount-1;
    const articles=ids.slice(page*24,(page+1)*24).map(i=>{
      const row=entries[i],part=node("article");
      const name=node("h3",row.g,{class:"nx-term",lang:ctx.course.lang});
      const sourceReading=row.local?row.reading:code==="ja"?[row.on&&"On "+row.on,row.kun&&"Kun "+row.kun].filter(Boolean).join(" · "):[row.r,row.rom].filter(Boolean).join(" · ");
      const vi=row.local?row.vi:[row.v&&"Hán Việt: "+row.v,row.d&&"Nghĩa tiếng Anh: "+row.d].filter(Boolean).join(" · ");
      part.append(name,node("p",sourceReading||"Chưa có âm đọc trong nguồn."),node("p",vi||"Chưa có nghĩa trong nguồn."));
      if(row.s||row.q||row.b||row.j)part.append(node("p",[
        row.s&&"Nét: "+(Array.isArray(row.s)?row.s.join(" / "):row.s),
        row.b&&radicals[row.b-1]&&"Bộ "+radicals[row.b-1].g+" "+(radicals[row.b-1].v||""),
        row.q&&"Biến thể: "+row.q,row.j&&"JLPT cũ: cấp "+row.j
      ].filter(Boolean).join(" · "),{class:"nx-muted"}));
      const actions=[];
      if(row.local||code!=="ko")actions.push(button("Nghe",()=>ctx.say(row.g),signal));
      if(vi)actions.push(button("Lưu sổ tay",()=>ctx.addNote({term:row.g,reading:row.reading||row.r||row.kun||row.on||"",vi:row.local?row.vi:row.v||row.d,note:row.local?"":"Nguồn từ điển có thể chỉ ghi nghĩa tiếng Anh."}),signal));
      if(!row.local&&code!=="ko")actions.push(button("Luyện viết",()=>go("writing",{glyph:row.g}),signal));
      if(!row.local&&[...row.g].length===1){
        const links=node("span",null,{"data-meta":""});
        for(const [slug,label] of [["kanji","Kanji"],["hsk","Hán tự"],["topik","Hanja"]]){
          if(slug===ctx.route)continue;
          links.append(node("a",label,{href:`/nuot-ngoai-ngu/${slug}.html?tab=dictionary&q=${encodeURIComponent(row.g)}`}));
        }
        part.append(links);
      }
      part.append(bar(...actions));return part;
    });
    result.replaceChildren(...articles);
    if(!articles.length)result.append(node("p","Không tìm thấy mục phù hợp."));
  }
  query.value=new URL(location.href).searchParams.get("q")||"";
  const update=()=>{clearTimeout(timer);timer=setTimeout(()=>{page=0;render();},120);};
  signal.addEventListener("abort",()=>clearTimeout(timer),{once:true});
  query.addEventListener("input",update,{signal});for(const s of [scope,pos,radical])s.addEventListener("change",update,{signal});
  panel.replaceChildren(title,bar(query,scope,pos,...(code==="ko"?[]:[radical])),source,result,bar(prev,status,next));
  try{
    const [dict,rad]=await Promise.all([load.get(code+"-dict",signal),code==="ko"?[]:load.get("radicals",signal)]);
    if(signal.aborted)return;
    radicals=rad;
    radicals.forEach((r,i)=>radical.add(new Option(`${i+1} · ${r.g} ${r.v||r.d}`,i+1)));
    entries=[...local,...dict.items];
    index=entries.map(row=>searchText([row.g,row.r,row.reading,row.rom,row.v,row.d,row.vi,row.on,row.kun,row.q,code==="ja"?romaji((row.on||"")+" "+(row.kun||"")):"",row.b?radicals[row.b-1]?.v:""].join(" ")));
    source.textContent=`Học liệu của bài đang chọn và ${dict.items.length.toLocaleString("vi-VN")} mục từ ${dict.source}.`;
    render();
  }catch(error){
    if(signal.aborted)return;
    entries=local;index=local.map(w=>searchText([w.term,w.vi,w.reading].join(" ")));notice(error.message);render();
  }
}

export function notebook(ctx){
  const {panel,signal,notice}=ctx;
  const reviewRoot=section(),lists=section();
  const show=()=>{
    const current=ctx.getState(),inBook=current.notebook,defined=new Set(inBook.map(w=>w.folder).filter(Boolean));
    const folder=select([["","Mọi bộ từ"],...[...defined].sort().map(f=>[f,f])],"","Bộ từ");
    const filtered=()=>inBook.filter(w=>!folder.value||w.folder===folder.value);
    let page=0;
    const draw=()=>{
      const matching=filtered();
      const pages=Math.max(1,Math.ceil(matching.length/30));
      page=Math.min(Math.max(page,0),pages-1);
      lists.replaceChildren(...matching.slice(page*30,(page+1)*30).map(w=>{
        const row=node("article");row.append(node("h3",w.term,{lang:ctx.course.lang}),node("p",[w.reading,w.vi,w.folder,w.note].filter(Boolean).join(" · ")),
          bar(button("Sửa",()=>fill(w),signal),button("Xóa",async()=>{
            if(!confirm("Xóa thẻ này khỏi sổ tay?"))return;
            await ctx.change(state=>{state.notebook=state.notebook.filter(item=>wordKey(item)!==wordKey(w));});show();
          },signal)));return row;
      }));
      if(!matching.length)lists.append(node("p","Chưa có thẻ trong bộ từ này."));
      if(pages>1)lists.append(bar(button("Trang trước",()=>{page--;draw();},signal,{disabled:page===0}),
        node("span",`Trang ${page+1}/${pages}`),button("Trang sau",()=>{page++;draw();},signal,{disabled:page===pages-1})));
    };
    const form=node("form",null,{class:"nx-fields"});
    let editing=null;
    function fill(w){
      editing=wordKey(w);
      for(const k of ["term","vi","reading","folder","note"])form.elements[k].value=w[k];
      form.elements.term.focus();
    }
    const fields=["term","vi","reading","folder","note"];
    for(const [i,key] of fields.entries()){
      const input=node(i===4?"textarea":"input",null,{name:key,maxlength:i===4?1500:250,required:i<2});
      form.append(field(["Từ / cụm từ","Nghĩa","Phiên âm","Bộ từ","Ghi chú"][i],input));
    }
    form.append(node("button","Lưu thẻ",{type:"submit"}));
    form.addEventListener("submit",async e=>{
      e.preventDefault();
      try{
        const value=validateWord(Object.fromEntries(new FormData(form)));
        await ctx.change(state=>{
          state.notebook=state.notebook.filter(w=>wordKey(w)!==editing&&wordKey(w)!==wordKey(value));
          if(state.notebook.length>=2500)throw new Error("Sổ tay đã đủ 2.500 thẻ.");
          state.notebook.push(value);
        });show();
      }catch(error){notice(error.message);}
    },{signal});
    const file=node("input",null,{type:"file",accept:".csv,.txt,.json"});
    file.addEventListener("change",async()=>{
      const selected=file.files[0];if(!selected)return;
      try{
        if(selected.size>1024*1024)throw new Error("Tệp nhập tối đa 1 MiB.");
        const items=parseWords(await selected.text(),selected.name.split(".").at(-1).toLowerCase());
        await ctx.change(state=>{
          const entries=new Map(state.notebook.map(w=>[wordKey(w),w]));
          for(const w of items)if(!entries.has(wordKey(w)))entries.set(wordKey(w),w);
          if(entries.size>2500)throw new Error("Sổ tay đã đủ 2.500 thẻ.");
          state.notebook=[...entries.values()];
        });show();notice("Đã nhập và bỏ qua thẻ trùng.");
      }catch(error){notice(error.message);}
    },{signal});
    function review(){cards(ctx,[...ctx.lesson.words,...filtered().map(w=>({...w,id:"personal:"+wordKey(w)}))],reviewRoot);}
    folder.addEventListener("change",()=>{page=0;draw();review();},{signal});
    panel.replaceChildren(node("h3","Sổ tay và lịch ôn"),reviewRoot,section(bar(field("Bộ từ",folder),
      ...["csv","txt","json"].map(ext=>button("Xuất "+ext.toUpperCase(),()=>saveFile(encodeWords(filtered(),ext),"so-tay."+ext,"text/plain"),signal))),
      field("Nhập CSV, TXT hoặc JSON",file),node("p","TXT dùng dấu tab: từ, nghĩa, phiên âm, bộ từ, ghi chú.",{class:"nx-muted"}),lists,form));
    draw();review();
  };
  show();
}
