import {minAssignment,orderedScore,recognize} from "./strokes.mjs";
import {displayDate,fold,searchText,reviewList,shuffled,parseWords,wordKey,validateWord,encodeWords} from "./engine.mjs";
import {action,addXP,bar,button,field,icon,node,section,select,saveFile,stopSpeak} from "./ui.js";
import {romaji} from "./foundation.js";

const gameMounts=new WeakMap();
function mountGame(ctx,root){
  gameMounts.get(root)?.abort();
  const abort=new AbortController();
  gameMounts.set(root,abort);
  ctx.signal.addEventListener("abort",()=>abort.abort(),{once:true,signal:abort.signal});
  return abort.signal;
}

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
  const out=section(),available=new Set(lesson.words.map(w=>w.id));
  const pick=()=>lesson.words.filter(w=>available.has(w.id));
  const quantity=node("span",null,{class:"nx-muted","aria-live":"polite"});
  const labels=()=>{quantity.textContent=`Đã chọn ${available.size}/${lesson.words.length} từ`;};
  const checks=[];
  const toggleAll=button("Bỏ chọn tất cả",()=>{
    const all=available.size===lesson.words.length;
    for(const [word,input] of checks){input.checked=!all;if(all)available.delete(word.id);else available.add(word.id);}
    toggleAll.textContent=all?"Chọn tất cả":"Bỏ chọn tất cả";labels();
  },signal);
  const items=node("div",null,{class:"nx-words"});
  for(const word of lesson.words){
    const article=node("article",null,{class:"nx-word"}),left=node("div",null,{class:"nx-word-text"});
    left.append(node("strong",word.term,{class:"nx-term",lang:ctx.course.lang}));
    if(word.reading)left.append(node("p",word.reading,{class:"nx-reading"}));
    const meaning=node("p",word.vi,{class:"nx-meaning"});
    if(word.pos)meaning.append(node("span"," · "+word.pos,{class:"nx-pos"}));
    left.append(meaning);
    if(word.collocation)left.append(node("p","Collocation: "+word.collocation,{class:"nx-muted"}));
    const heading=node("div",null,{class:"nx-row"});
    const checked=node("input",null,{type:"checkbox",checked:true,"aria-label":"Chọn "+word.term});
    checks.push([word,checked]);
    checked.addEventListener("change",()=>{
      if(checked.checked)available.add(word.id);else available.delete(word.id);
      toggleAll.textContent=available.size===lesson.words.length?"Bỏ chọn tất cả":"Chọn tất cả";labels();
    },{signal});
    heading.append(left,checked);
    const example=node("div",null,{class:"nx-example"});
    if(word.example)example.append(node("p",word.example,{lang:ctx.course.lang}));
    if(word.exampleVi)example.append(node("p",word.exampleVi,{class:"nx-muted"}));
    article.append(heading,example,
      bar(action("audio","Nghe",()=>say(word.term),signal),action("bookmark","Lưu sổ tay",()=>ctx.addNote(word),signal),
        action("star","Khó",async e=>{
          const control=e.currentTarget;
          await ctx.hard(word);
          if(!signal.aborted){control.setAttribute("aria-pressed","true");control.querySelector("span").textContent="Từ khó";}
        },signal,{"aria-pressed":Boolean(ctx.getState().difficult[word.id])})));
    items.append(article);
  }
  labels();
  panel.replaceChildren(node("h3","Từ vựng"),
    bar(action("cards","Flashcard",()=>{mountGame(ctx,out);out.replaceChildren();cards(ctx,pick());},signal,{class:"nx-primary"}),
      action("pen","Luyện tập",()=>quiz(ctx,pick(),out),signal),
      action("grid","Ghép cặp",()=>pairGame(ctx,pick(),out),signal),
      action("play","Tốc độ 60s",()=>speedRun(ctx,pick(),out),signal),
      action("star","Đấu trí Bot",()=>battleMode(ctx,pick(),out),signal),
      action("shuffle","Rơi chữ",()=>hanziDance(ctx,pick(),out),signal)),
    out,bar(quantity,toggleAll),items);
}

export function grammar(ctx){
  const {panel,lesson}=ctx;
  panel.replaceChildren(node("h3","Ngữ pháp · "+lesson.title),section(...lesson.grammar.map(row=>{
    const article=node("article");
    article.append(node("h3",row.pattern,{lang:ctx.course.lang}),node("p",row.usage),...(row.commonError?[node("p",row.commonError,{class:"nx-muted"})]:[]),node("p",row.example,{lang:ctx.course.lang}),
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

function cards(ctx,words){
  const {signal,say,notice}=ctx;
  if(!words.length){notice("Chọn ít nhất một thẻ để bắt đầu.");return;}
  const cardAbort=new AbortController(),own=cardAbort.signal;
  const dialog=node("dialog",null,{class:"nx-dialog","aria-labelledby":"nx-flash-title"});
  const close=()=>{if(dialog.open)dialog.close();};
  const dismiss=()=>{stopSpeak();cardAbort.abort();dialog.remove();};
  signal.addEventListener("abort",()=>{close();dismiss();},{once:true,signal:own});
  dialog.addEventListener("close",dismiss,{once:true});
  dialog.addEventListener("click",e=>{
    if(e.target!==dialog)return;
    const box=dialog.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)close();
  },{signal:own});

  const origin=select([["forward","Ngôn ngữ gốc → tiếng Việt"],["back","Tiếng Việt → ngôn ngữ gốc"]],"forward","Chiều học");
  const type=select([["free","Ôn tự do"],["new","Thẻ mới"],["due","Đến hạn"]],"free","Kiểu ôn");
  const read=node("input",null,{type:"checkbox",checked:true}),auto=node("input",null,{type:"checkbox"});
  let index=Math.min(ctx.getState().resume[ctx.lesson.id]||0,words.length-1),flipped=false,pool=[...words],playing=[...pool],ratingPending=false;
  const count=node("p",null,{class:"nx-flash-flip",role:"status"}),feedback=node("p",null,{role:"status",class:"nx-muted"});
  const flip=()=>{flipped=!flipped;draw();};
  const face=button("",flip,own,{class:"nx-cardface","aria-label":"Lật thẻ","data-flash-face":""});
  async function mark(choice){
    const word=playing[index];if(!word||ratingPending)return;
    ratingPending=true;
    for(const control of rates.children)control.disabled=true;
    try{
      await ctx.rate(word,choice);
      if(own.aborted)return;
      if(type.value==="free")advance(1);
      else{playing.splice(index,1);index=Math.min(index,Math.max(0,playing.length-1));flipped=false;draw();}
      feedback.textContent="";
    }catch(error){if(!own.aborted)feedback.textContent=error.message;}
    finally{ratingPending=false;for(const control of rates.children)control.disabled=false;}
  }
  const ratings=[["again","Ôn lại"],["hard","Khó"],["good","Nhớ"],["easy","Dễ"]];
  const rates=node("div",null,{class:"nx-flash-ratings"});
  rates.append(...ratings.map(([choice,label],i)=>button(label,()=>mark(choice),own,{title:String(i+1),"data-rating":choice})));
  const advance=direction=>{
    if(!playing.length)return;
    index=(index+direction+playing.length)%playing.length;flipped=false;draw();
    if(type.value==="free")ctx.resume(index);
    if(auto.checked)say(playing[index].term);
  };
  function draw(){
    const word=playing[index];
    if(!word){count.textContent=type.value==="due"?"Đã ôn hết thẻ đến hạn.":"Đã học hết thẻ mới.";face.hidden=rates.hidden=true;return;}
    const isOriginal=(origin.value==="forward")!==flipped;
    face.hidden=rates.hidden=false;
    face.lang=isOriginal?ctx.course.lang:"vi";
    face.replaceChildren(node("span",isOriginal?word.term:word.vi));
    if(isOriginal&&read.checked&&word.reading)face.append(node("small",word.reading));
    count.textContent=`${index+1} / ${playing.length} · ${flipped?"Mặt sau":"Mặt trước"}`;
    face.setAttribute("aria-pressed",String(flipped));
  }
  function reset(){
    const ids=new Set(reviewList(pool.map(w=>w.id),ctx.getState().review,type.value));
    playing=pool.filter(w=>ids.has(w.id));index=0;flipped=false;draw();
  }
  type.addEventListener("change",reset,{signal:own});
  origin.addEventListener("change",()=>{flipped=false;draw();},{signal:own});
  read.addEventListener("change",draw,{signal:own});
  const settings=node("details",null,{class:"nx-flash-settings"});
  settings.append(node("summary","Cài đặt flashcard"),bar(origin,type,field("Phiên âm",read),field("Tự phát âm",auto),
    action("shuffle","Xáo trộn",()=>{pool=shuffled(pool);reset();},own)));
  const header=node("header",null,{class:"nx-dialog-head"});
  header.append(node("h3","Flashcard · "+ctx.lesson.title,{id:"nx-flash-title"}),
    action("close","Đóng",close,own));
  const controls=node("div",null,{class:"nx-flash-controls"});
  const listen=()=>{
    if(playing[index])feedback.textContent=say(playing[index].term)?"":"Hãy kiểm tra giọng đọc cục bộ trên thiết bị.";
  };
  controls.append(action("back","Thẻ trước",()=>advance(-1),own),action("audio","Nghe",listen,own),action("arrow","Thẻ sau",()=>advance(1),own));
  dialog.append(header,section(settings,count,face,controls,rates,feedback,
    node("p","Space lật thẻ · ← → chuyển thẻ · H nghe · 1–4 đánh giá · Esc đóng",{class:"nx-flash-flip"})));
  dialog.addEventListener("keydown",e=>{
    if(e.target.matches("select,input,summary")||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();advance(e.key==="ArrowRight"?1:-1);}
    else if(e.key===" "&&(e.target===face||e.target===dialog)){e.preventDefault();flip();}
    else if(e.key.toLowerCase()==="h"){e.preventDefault();listen();}
    else if(/^[1-4]$/.test(e.key)){e.preventDefault();mark(ratings[Number(e.key)-1][0]);}
  },{signal:own});
  ctx.panel.append(dialog);dialog.showModal();draw();face.focus({preventScroll:true});
}

function quiz(ctx,words,root){
  const signal=mountGame(ctx,root);
  if(!words.length){root.replaceChildren(node("p","Chọn ít nhất một từ."));return;}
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
  const list=shuffled(words).slice(0,6),signal=mountGame(ctx,root);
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

function speedRun(ctx,words,root){
  const own=mountGame(ctx,root);
  const {code}=ctx;
  const distinct=[...new Map(words.map(w=>[fold(w.vi),w])).values()];
  if(distinct.length<2){root.replaceChildren(node("p","Chọn ít nhất hai từ khác nghĩa để chơi tốc độ."));return;}
  const bestKey=`2tf529:speed:${code}`;
  let best=0;
  try{best=Number(localStorage.getItem(bestKey)||0)||0;}catch(_){}
  let score=0,combo=0,timeLeft=60,timerId=0,running=true,locked=false;
  const hud=node("div",null,{class:"nx-speed-hud"});
  const timerEl=node("b","60s"),scoreEl=node("b","0"),comboEl=node("b","x1"),bestEl=node("b",String(best));
  const stat=(label,el)=>{const d=node("div");d.append(el,node("span",label));return d;};
  hud.append(stat("Còn lại",timerEl),stat("Điểm",scoreEl),stat("Combo",comboEl),stat("Kỷ lục",bestEl));
  const arena=section(),feedback=node("p",null,{role:"status"});

  const finish=()=>{
    if(!running)return;
    running=false;clearInterval(timerId);timerId=0;
    if(score>best){best=score;try{localStorage.setItem(bestKey,String(best));}catch(_){}}
    bestEl.textContent=String(best);
    if(score>0)addXP(code,Math.min(25,5+Math.floor(score/20)),{session:true,key:"speed"});
    if(own.aborted)return;
    arena.replaceChildren(
      node("h3",`Hết giờ! Bạn đạt ${score} điểm`),
      node("p",`Kỷ lục trên thiết bị: ${best} điểm`),
      button("Chơi lại",()=>speedRun(ctx,words,root),own)
    );
  };

  const next=()=>{
    if(!running||own.aborted)return;
    locked=false;
    const word=distinct[Math.floor(Math.random()*distinct.length)];
    const distractors=[...new Set(shuffled(distinct.filter(w=>fold(w.vi)!==fold(word.vi))).map(w=>w.vi))].slice(0,3);
    const options=shuffled([word.vi,...distractors]);
    const prompt=node("h3",word.term,{class:"nx-term",lang:ctx.course.lang});
    const reading=word.reading?node("p",word.reading,{class:"nx-muted"}):node("span");
    const grid=node("div",null,{class:"nx-speed-options"});
    for(const opt of options){
      grid.append(button(opt,()=>{
        if(!running||locked)return;
        locked=true;
        if(opt===word.vi){
          combo++;const pts=10*Math.min(combo,5);score+=pts;
          feedback.textContent=`+${pts} điểm (chuỗi ${combo})`;
          ctx.skill("vocab");
        }else{
          combo=0;feedback.textContent=`Sai · ${word.term} = ${word.vi}`;
          ctx.hard(word);
        }
        scoreEl.textContent=String(score);comboEl.textContent="x"+Math.max(1,Math.min(combo,5));
        next();
      },own));
    }
    arena.replaceChildren(prompt,reading,grid,feedback);
  };

  timerId=setInterval(()=>{
    if(own.aborted){running=false;clearInterval(timerId);timerId=0;return;}
    timeLeft--;timerEl.textContent=Math.max(0,timeLeft)+"s";
    if(timeLeft<=0)finish();
  },1000);
  own.addEventListener("abort",()=>{running=false;clearInterval(timerId);timerId=0;},{once:true});
  root.replaceChildren(section(node("h3","Luyện tốc độ · 60 giây"),hud,arena,button("Dừng sớm",finish,own)));
  next();
}

// ===== Feature 1: Đấu trí offline VS Bot (20 câu) =====
function battleMode(ctx,words,root){
  const own=mountGame(ctx,root);
  const distinct=[...new Map(words.map(w=>[fold(w.vi),w])).values()];
  if(distinct.length<2){root.replaceChildren(node("p","Chọn ít nhất hai từ khác nghĩa để đấu trí."));return;}
  let playerHP=100,botHP=100,round=0,combo=0,done=false,locked=false,qStart=0,timerId=0;
  const maxRounds=20;
  const hud=node("div",null,{class:"nx-battle-hud"});
  const pBar=node("span"),bBar=node("span"),pTxt=node("b","Bạn: 100"),bTxt=node("b","Bot: 100"),rTxt=node("span","Câu 1/20");
  const pWrap=node("div",null,{class:"nx-hp"}),bWrap=node("div",null,{class:"nx-hp is-bot"});
  pWrap.append(pBar);bWrap.append(bBar);
  const left=node("div"),right=node("div");left.append(pTxt,pWrap);right.append(bTxt,bWrap);
  hud.append(left,rTxt,right);
  const arena=section(),status=node("p",null,{role:"status"});

  const paint=()=>{
    pBar.style.width=Math.max(0,playerHP)+"%";bBar.style.width=Math.max(0,botHP)+"%";
    pTxt.textContent=`Bạn: ${Math.max(0,playerHP)} HP`;bTxt.textContent=`Bot: ${Math.max(0,botHP)} HP`;
    rTxt.textContent=`Câu ${Math.min(round+1,maxRounds)}/${maxRounds}`;
  };
  const end=(won)=>{
    if(done)return;done=true;clearInterval(timerId);timerId=0;
    const xp=won?40:15;addXP(ctx.code,xp,{session:true,win:won,key:"battle"});
    arena.replaceChildren(
      node("h3",won?"Chiến thắng! +40 XP":"Kết thúc trận! +15 XP"),
      node("p",`HP của bạn: ${Math.max(0,playerHP)} · Bot: ${Math.max(0,botHP)}`),
      button("Đấu lại",()=>battleMode(ctx,words,root),own)
    );
  };
  const next=()=>{
    if(done||own.aborted)return;
    if(botHP<=0)return end(true);
    if(playerHP<=0||round>=maxRounds)return end(botHP<playerHP);
    locked=false;paint();clearInterval(timerId);qStart=performance.now();
    const word=distinct[round%distinct.length];
    const opts=shuffled([word.vi,...new Set(shuffled(distinct.filter(w=>fold(w.vi)!==fold(word.vi))).map(w=>w.vi))].slice(0,4));
    const grid=node("div",null,{class:"nx-speed-options"});
    let timeLeft=10;const cd=node("span","10s",{class:"nx-muted"});
    timerId=setInterval(()=>{
      if(done||own.aborted){clearInterval(timerId);timerId=0;return;}
      timeLeft--;cd.textContent=timeLeft+"s";
      if(timeLeft<=0){clearInterval(timerId);timerId=0;playerHP-=15;combo=0;status.textContent="Hết giờ! Bot gây 15 sát thương.";round++;paint();next();}
    },1000);
    for(const opt of opts){
      grid.append(button(opt,()=>{
        if(done||locked)return;
        locked=true;clearInterval(timerId);timerId=0;
        if(opt===word.vi){
          combo++;const secs=(performance.now()-qStart)/1000;
          const dmg=Math.min(28,Math.round((secs<3?18:secs<6?14:10)+(combo-1)*2));
          botHP-=dmg;status.textContent=`Trúng! Gây ${dmg} sát thương (combo x${combo})`;ctx.skill("vocab");
        }else{
          combo=0;playerHP-=15;status.textContent=`Sai (${word.term} = ${word.vi})! Bạn mất 15 HP.`;ctx.hard(word);
        }
        round++;paint();next();
      },own));
    }
    arena.replaceChildren(bar(node("h3",word.term,{class:"nx-term",lang:ctx.course.lang}),cd),grid,status);
  };
  own.addEventListener("abort",()=>{done=true;clearInterval(timerId);timerId=0;},{once:true});
  root.replaceChildren(section(node("h3","Đấu trí VS Bot (20 câu)"),hud,arena));
  next();
}

// ===== Feature 7: Hanzi Dance / Game rơi chữ =====
function hanziDance(ctx,words,root){
  const own=mountGame(ctx,root);
  const distinct=[...new Map(words.map(w=>[fold(w.vi),w])).values()];
  if(distinct.length<2){root.replaceChildren(node("p","Chọn ít nhất hai từ khác nghĩa để chơi Rơi chữ."));return;}
  const bestKey=`2tf529:dance:${ctx.code}`;
  let best=0;try{best=Number(localStorage.getItem(bestKey)||0)||0;}catch{}
  let lives=3,score=0,pos=0,speed=0.7,current=null,raf=0,last=0,done=false,locked=false;
  const hud=node("div",null,{class:"nx-speed-hud"});
  const lEl=node("b","❤️❤️❤️"),sEl=node("b","0"),bEl=node("b",String(best)),spEl=node("b","1.0×");
  const box=(l,el)=>{const d=node("div");d.append(el,node("span",l));return d;};
  hud.append(box("Mạng",lEl),box("Điểm",sEl),box("Tốc độ",spEl),box("Kỷ lục",bEl));
  const lane=node("div",null,{class:"nx-dance-lane"});
  const card=node("div",null,{class:"nx-dance-card",lang:ctx.course.lang});
  lane.append(card);
  const optsEl=node("div",null,{class:"nx-speed-options"});
  const msg=node("p",null,{role:"status"});

  const finish=()=>{
    if(done)return;done=true;cancelAnimationFrame(raf);raf=0;
    if(score>best){best=score;try{localStorage.setItem(bestKey,String(best));}catch{}}
    bEl.textContent=String(best);
    if(score>0)addXP(ctx.code,Math.min(35,10+Math.floor(score/2)),{session:true,key:"dance"});
    optsEl.replaceChildren(button("Chơi lại",()=>hanziDance(ctx,words,root),own));
    msg.textContent=`Kết thúc! Điểm: ${score} · Kỷ lục: ${best}`;
  };
  const spawn=()=>{
    if(done||own.aborted)return;
    locked=false;
    current=distinct[Math.floor(Math.random()*distinct.length)];
    pos=0;card.textContent=current.term;card.style.top="0px";
    const opts=shuffled([current.vi,...new Set(shuffled(distinct.filter(w=>fold(w.vi)!==fold(current.vi))).map(w=>w.vi))].slice(0,4));
    optsEl.replaceChildren(...opts.map(opt=>button(opt,()=>{
      if(done||locked)return;
      locked=true;
      if(opt===current.vi){score+=10;speed=Math.min(2.6,speed+0.08);sEl.textContent=String(score);spEl.textContent=speed.toFixed(1)+"×";msg.textContent="Chuẩn! +10";ctx.skill("vocab");spawn();}
      else{lives--;lEl.textContent="❤️".repeat(Math.max(0,lives))||"0";msg.textContent=`Sai! ${current.term} = ${current.vi}`;ctx.hard(current);if(lives<=0)finish();else spawn();}
    },own)));
  };
  const tick=(ts)=>{
    if(done||own.aborted)return;
    const dt=last?(ts-last)/1000:0.016;last=ts;
    pos+=dt*38*speed;
    const maxY=Math.max(120,lane.clientHeight-46);
    card.style.top=Math.min(pos,maxY)+"px";
    if(pos>=maxY){
      lives--;lEl.textContent="❤️".repeat(Math.max(0,lives))||"0";
      msg.textContent=`Chạm đáy! ${current.term} = ${current.vi}`;
      if(lives<=0)return finish();
      spawn();
    }
    raf=requestAnimationFrame(tick);
  };
  own.addEventListener("abort",()=>{done=true;cancelAnimationFrame(raf);raf=0;},{once:true});
  root.replaceChildren(section(node("h3","Hanzi Dance · Rơi chữ phản xạ"),hud,lane,optsEl,msg,button("Dừng",finish,own)));
  spawn();raf=requestAnimationFrame(tick);
}
 
export async function dictionary(ctx){
  const {panel,code,load,signal,notice,lesson,go}=ctx;
  const heading=node("h3","Từ điển · "+ctx.course.language);
  const query=node("input",null,{type:"search",placeholder:code==="ja"?"Chữ, kana, romaji hoặc nghĩa…":code==="zh"?"Giản thể, phồn thể hoặc pinyin…":"Hanja, âm Hàn hoặc Hán Việt…","aria-label":"Tra từ"});
  const scope=select([["all","Tất cả"],["lesson","Từ trong bài"],["characters",code==="ko"?"Hanja":"Chữ viết"]],"all","Phạm vi tra");
  const pos=select([[ "","Mọi từ loại"],...[...new Set(lesson.words.map(w=>w.pos))].map(x=>[x,x])],"","Từ loại");
  const radical=select([["","Mọi bộ thủ"]],"","Bộ thủ");
  const source=node("p",null,{class:"nx-muted"});
  const result=node("div",null,{class:"nx-dict-list"}),status=node("output","Đang tải từ điển…",{role:"status"});
  const prev=action("back","Trang trước",()=>{page--;render();},signal,{disabled:true});
  const next=action("arrow","Trang sau",()=>{page++;render();},signal,{disabled:true});
  const detail=node("section",null,{class:"nx-dict-detail","aria-label":"Chi tiết mục từ"});
  const list=node("div",null,{class:"nx-dictionary-results"});
  const pager=node("div",null,{class:"nx-pager"});pager.append(prev,status,next);
  list.append(result,pager);
  const body=node("div",null,{class:"nx-dictionary-body"});body.append(list,detail);
  const filters=node("div",null,{class:"nx-dictionary-filter nx-bar"});filters.append(query,scope,pos,...(code==="ko"?[]:[radical]));
  const params=new URL(location.href).searchParams;
  let page=0,timer,entries=[],index=[],radicals=[],active=null,returnFocus=null;
  const local=lesson.words.map(word=>({...word,g:word.term,local:true}));
  const gloss=row=>row.local?row.vi:row.v||row.d||"";
  const reading=row=>row.local?row.reading:code==="ja"?[row.on,row.kun].filter(Boolean).join(" / "):row.r||row.rom||"";

  function setEntry(row){
    const url=new URL(location.href);
    if(row){url.searchParams.set("entry",row.g);url.searchParams.set("q",query.value);}
    else url.searchParams.delete("entry");
    history.replaceState(null,"",url);
  }
  function empty(){
    active=null;
    body.removeAttribute("data-detail-open");
    detail.replaceChildren(node("h4","Chi tiết mục từ"),node("p","Chọn một kết quả để xem âm đọc, nghĩa và chữ liên quan.",{class:"nx-muted"}));
  }
  function open(row,sourceButton=null,focus=true){
    active=row;
    if(sourceButton)returnFocus=sourceButton;
    setEntry(row);
    body.setAttribute("data-detail-open","");
    for(const el of result.querySelectorAll("button"))el.setAttribute("aria-pressed",String(el===sourceButton));
    const title=node("h4",row.g,{class:"nx-dict-glyph",lang:ctx.course.lang,tabindex:"-1"});
    const back=action("back","Về kết quả",()=>{
      setEntry(null);empty();
      for(const el of result.querySelectorAll("button"))el.removeAttribute("aria-pressed");
      (returnFocus?.isConnected?returnFocus:query).focus();
    },signal,{class:"nx-detail-back"});
    const fields=node("dl",null,{class:"nx-dict-fields"}),add=(label,value)=>{
      if(!value)return;
      const line=node("div");line.append(node("dt",label),node("dd",value));fields.append(line);
    };
    if(row.local){add("Phiên âm",row.reading);add("Nghĩa",row.vi);add("Từ loại",row.pos);add("Ví dụ",row.example);add("Dịch ví dụ",row.exampleVi);}
    else{
      if(code==="ja"){add("Âm On",row.on);add("Âm Kun",row.kun);}
      else{add(code==="zh"?"Pinyin":"Âm Hàn",row.r);add("Chữ Latin",row.rom);}
      add("Hán Việt",row.v);add("Nghĩa tiếng Anh",row.d);
      const glyphRadical=radicals[row.b-1];
      if(glyphRadical)add("Bộ thủ",[glyphRadical.g,glyphRadical.v||glyphRadical.d].filter(Boolean).join(" · "));
      add("Số nét",Array.isArray(row.s)?row.s.join(" / "):row.s&&String(row.s));
      add("Biến thể",row.q);add("JLPT cũ",row.j&&"Cấp "+row.j);
    }
    if(!fields.children.length)add("Dữ liệu","Nguồn chưa ghi âm đọc hoặc nghĩa cho chữ này.");
    const actions=[];
    if(row.local||code!=="ko")actions.push(action("audio","Nghe",()=>ctx.say(row.g),signal));
    if(gloss(row))actions.push(action("bookmark","Lưu sổ tay",()=>ctx.addNote({
      term:row.g,reading:row.reading||row.r||row.kun||row.on||"",vi:gloss(row),
      note:row.local?"":"Tra cứu từ điển"
    }),signal));
    if(code!=="ko"&&[...row.g].length===1)actions.push(action("pen","Luyện viết",()=>go("writing",{glyph:row.g}),signal));
    detail.replaceChildren(back,title,fields,bar(...actions));
    const words=local.filter(v=>v!==row&&v.g!==row.g&&v.g.includes(row.g)).slice(0,5);
    const variants=[...String(row.q||"")].map(g=>entries.find(e=>!e.local&&e.g===g)).filter(Boolean);
    const related=words.length?words:variants.length?variants:row.b?entries.filter(e=>!e.local&&e.b===row.b&&e.g!==row.g).slice(0,5):[];
    if(related.length){
      const group=bar(...related.map(e=>button(e.g,()=>open(e),signal,{lang:ctx.course.lang})));
      group.classList.add("nx-dict-related");
      detail.append(node("h4",words.length?"Từ chứa chữ này":variants.length?"Chữ biến thể":"Chữ cùng bộ thủ"),group);
    }
    if(!row.local&&[...row.g].length===1){
      const links=node("div",null,{class:"nx-bar", "data-meta":""});
      for(const [slug,label] of [["kanji","Kanji"],["hsk","Hán tự"],["topik","Hanja"]]){
        if(slug!==ctx.route)links.append(node("a","Tra "+label,{href:`/nuot-ngoai-ngu/${slug}.html?tab=dictionary&q=${encodeURIComponent(row.g)}&entry=${encodeURIComponent(row.g)}`}));
      }
      detail.append(links);
    }
    if(focus)title.focus({preventScroll:!matchMedia("(max-width: 600px)").matches});
  }
  function render(){
    const q=searchText(query.value),kind=scope.value,rad=Number(radical.value)||0,ids=[];
    for(let i=0;i<index.length;i++){
      const e=entries[i];
      if(index[i].includes(q)&&(kind!=="lesson"||e.local)&&(kind!=="characters"||!e.local)&&(!pos.value||e.pos===pos.value)&&(!rad||e.b===rad))ids.push(i);
    }
    const pages=Math.max(1,Math.ceil(ids.length/24));page=Math.min(Math.max(0,page),pages-1);
    status.textContent=`${ids.length.toLocaleString("vi-VN")} kết quả · Trang ${page+1}/${pages}`;
    prev.disabled=page===0;next.disabled=page>=pages-1;
    const rows=ids.slice(page*24,(page+1)*24).map(i=>{
      const entry=entries[i];
      const item=button("",()=>open(entry,item),signal,{class:"nx-dict-row","aria-label":`Mở ${entry.g}`});
      if(entry===active){item.setAttribute("aria-pressed","true");returnFocus=item;}
      const summary=[reading(entry),gloss(entry)].filter(Boolean).join(" · ");
      item.append(node("strong",entry.g,{lang:ctx.course.lang}),node("span",summary),icon("arrow"));
      return item;
    });
    result.replaceChildren(...rows);
    if(!rows.length)result.append(node("p","Không tìm thấy mục phù hợp.",{style:"padding:.65rem"}));
  }
  query.value=params.get("q")||"";
  const update=()=>{clearTimeout(timer);timer=setTimeout(()=>{page=0;setEntry(null);empty();render();},120);};
  signal.addEventListener("abort",()=>clearTimeout(timer),{once:true});
  query.addEventListener("input",update,{signal});
  for(const s of [scope,pos,radical])s.addEventListener("change",update,{signal});
  if(code==="ja"||code==="zh"){
    const drawBox=node("div",null,{class:"nx-box",hidden:true});
    const pad=node("canvas",null,{width:220,height:220,class:"nx-draw-pad","aria-label":"Vẽ chữ để tra"});
    const pctx=pad.getContext("2d");let strokes=[],drawing=false;
    const paint=()=>{pctx.clearRect(0,0,220,220);pctx.strokeStyle=getComputedStyle(pad).color;pctx.lineWidth=5;pctx.lineCap="round";for(const s of strokes){pctx.beginPath();s.forEach(([x,y],i)=>i?pctx.lineTo(x,y):pctx.moveTo(x,y));pctx.stroke();}};
    const pt=e=>{const r=pad.getBoundingClientRect();return [(e.clientX-r.left)*220/r.width,(e.clientY-r.top)*220/r.height];};
    pad.addEventListener("pointerdown",e=>{drawing=true;strokes.push([pt(e)]);paint();},{signal});
    pad.addEventListener("pointermove",e=>{if(!drawing)return;strokes.at(-1).push(pt(e));paint();},{signal});
    window.addEventListener("pointerup",()=>{drawing=false;},{signal});
    const hits=node("div",null,{class:"nx-bar"});
    drawBox.append(node("p","Vẽ nét chữ trên ô lưới rồi bấm Gợi ý chữ trong bài hoặc sang Luyện viết:",{class:"nx-muted"}),pad,
      bar(button("Xóa nét",()=>{strokes=[];paint();hits.replaceChildren();},signal),
        button("Hoàn tác",()=>{strokes.pop();paint();},signal),
        button("Nhận diện nét",async()=>{
          if(!strokes.length){hits.textContent="Hãy vẽ ít nhất 1 nét trước.";return;}
          const chars=[...new Set(lesson.words.map(w=>w.term).join("").match(/[\u3400-\u9fff]/g)||[])];
          if(!chars.length){hits.textContent="Chưa có Hán tự/Kanji trong bài này để so nét.";return;}
          hits.textContent="Đang so khớp nét…";
          const ns="http://www.w3.org/2000/svg",memo=new Map(),candidates=[];
          try{
            for(const ch of chars){
              const bucket=ch.codePointAt(0)%(code==="zh"?8:5);
              if(!memo.has(bucket))memo.set(bucket,await load.get(code+"-strokes-"+bucket,signal));
              const raw=memo.get(bucket)[ch];
              if(!raw||Math.abs(raw[0].length-strokes.length)>2)continue;
              let samples;
              if(code==="zh")samples=raw[1].map(s=>s.map(([x,y])=>[x,900-y]));
              else{
                const svg=document.createElementNS(ns,"svg");panel.append(svg);
                try{
                  samples=raw[0].map(d=>{
                    const p=document.createElementNS(ns,"path");p.setAttribute("d",d);svg.append(p);
                    const len=p.getTotalLength();
                    return Array.from({length:24},(_,i)=>{const pt2=p.getPointAtLength(len*i/23);return [pt2.x,pt2.y];});
                  });
                }finally{svg.remove();}
              }
              candidates.push({glyph:ch,strokes:samples});
            }
            const ranked=recognize(strokes,candidates).filter(x=>x.loss<.45).slice(0,8);
            hits.replaceChildren(...(ranked.length?ranked.map(r=>button(r.glyph,()=>{query.value=r.glyph;page=0;render();},signal,{lang:ctx.course.lang})):[node("span","Không khớp chữ nào trong bài (lọc lệch ≤ 2 nét). Giới hạn: chỉ nhận diện tập chữ thuộc bài đang mở.",{class:"nx-muted"})]));
          }catch(e){hits.textContent="Chưa tải được dữ liệu nét: "+e.message;}
        },signal)),hits);
    const toggleDraw=button("Vẽ tay tra chữ",()=>{drawBox.hidden=!drawBox.hidden;},signal);
    panel.replaceChildren(heading,bar(toggleDraw),drawBox,filters,body,source);
  }else{
    panel.replaceChildren(heading,filters,body,source);
  }
  empty();
  try{
    const [dict,rad]=await Promise.all([load.get(code+"-dict",signal),code==="ko"?[]:load.get("radicals",signal)]);
    if(signal.aborted)return;
    radicals=rad;
    radicals.forEach((r,i)=>radical.add(new Option(`${i+1} · ${r.g} ${r.v||r.d}`,i+1)));
    entries=[...local,...dict.items];
    source.textContent=`Bài đang chọn và ${dict.items.length.toLocaleString("vi-VN")} mục từ ${dict.source}.`;
  }catch(error){
    if(signal.aborted)return;
    entries=local;notice(error.message);
  }
  index=entries.map(row=>searchText([row.g,row.r,row.reading,row.rom,row.v,row.d,row.vi,row.on,row.kun,row.q,
    code==="ja"?romaji((row.on||"")+" "+(row.kun||"")):"",row.b?radicals[row.b-1]?.v:""].join(" ")));
  const requested=entries.find(row=>row.g===params.get("entry"));
  if(requested)open(requested,null,false);
  render();
}

export function notebook(ctx){
  const {panel,signal,notice}=ctx;
  const lists=section();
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
    function review(){cards(ctx,[...ctx.lesson.words,...filtered().map(w=>({...w,id:"personal:"+wordKey(w)}))]);}
    folder.addEventListener("change",()=>{page=0;draw();},{signal});
    panel.replaceChildren(node("h3","Sổ tay và lịch ôn"),section(bar(action("cards","Ôn flashcard",review,signal,{class:"nx-primary"}),field("Bộ từ",folder),
      ...["csv","txt","json"].map(ext=>button("Xuất "+ext.toUpperCase(),()=>saveFile(encodeWords(filtered(),ext),"so-tay."+ext,"text/plain"),signal))),
      field("Nhập CSV, TXT hoặc JSON",file),node("p","TXT dùng dấu tab: từ, nghĩa, phiên âm, bộ từ, ghi chú.",{class:"nx-muted"}),lists,form));
    draw();
  };
  show();
}
